"use client";

/**
 * The animal field: every icon is an animal (or a fixed number of animals)
 * your consumption affects over your remaining lifetime. Reducing a slider
 * sends icons walking out through the gate. Rendered with PixiJS (WebGL
 * sprites, smooth with thousands of icons on cheap phones); falls back to a
 * static SVG grid when WebGL is unavailable.
 */
import { useEffect, useRef, useState } from "react";
import type { Application, Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import { ANIMALS, type AnimalKind } from "@/content/products";
import { formatAnimals, iconCount } from "@/lib/impact";
import { diffIcons, layoutField, type FieldLayout } from "@/lib/field-layout";
import { ANIMAL_TINT, animalSvg } from "./animal-icons";
import { AnimalIcon } from "./AnimalIcon";

export type FieldGroupInput = {
  kind: AnimalKind;
  count: number;
  /** Animals per icon, fixed for the lifetime of the field. */
  scale: number;
};

type Props = {
  groups: FieldGroupInput[];
  reducedMotion?: boolean;
  className?: string;
};

type Mover = {
  sprite: Sprite;
  kind: AnimalKind;
  tx: number;
  ty: number;
  leaving: boolean;
  delay: number;
  leg: 0 | 1;
  bobSeed: number;
};

const WALK_SPEED = 230; // px/s

export function groupLabel(g: FieldGroupInput): string {
  const info = ANIMALS[g.kind];
  const n = formatAnimals(g.count);
  const name = g.count >= 0.95 && g.count < 1.05 ? info.singular : info.plural;
  return g.scale > 1 ? `${n} ${name} · 1 icon = ${g.scale}` : `${n} ${name}`;
}

export function AnimalField({ groups, reducedMotion = false, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const engine = useRef<{
    app: Application;
    pixi: typeof import("pixi.js");
    textures: Map<AnimalKind, Texture>;
    active: Map<AnimalKind, Mover[]>;
    leaving: Mover[];
    labels: Map<AnimalKind, Text>;
    fence: Graphics;
    stage: Container;
    layout: FieldLayout | null;
    width: number;
  } | null>(null);
  const latest = useRef({ groups, reducedMotion });
  latest.current = { groups, reducedMotion };

  // Boot Pixi once.
  useEffect(() => {
    let disposed = false;
    let ro: ResizeObserver | null = null;
    (async () => {
      try {
        const pixi = await import("pixi.js");
        const host = hostRef.current;
        if (!host || disposed) return;
        const app = new pixi.Application();
        await app.init({
          width: host.clientWidth || 320,
          height: 160,
          backgroundAlpha: 0,
          antialias: true,
          resolution: Math.min(window.devicePixelRatio || 1, 2),
          autoDensity: true,
          preference: "webgl",
        });
        if (disposed) {
          app.destroy(true);
          return;
        }
        host.appendChild(app.canvas);
        app.canvas.setAttribute("aria-hidden", "true");
        app.canvas.style.display = "block";

        const textures = new Map<AnimalKind, Texture>();
        for (const kind of Object.keys(ANIMAL_TINT) as AnimalKind[]) {
          const g = new pixi.Graphics().svg(animalSvg(kind, { strokeWidth: 1.8 }));
          textures.set(kind, app.renderer.generateTexture({ target: g, resolution: 3 }));
          g.destroy();
        }
        const stage = new pixi.Container();
        const fence = new pixi.Graphics();
        app.stage.addChild(fence, stage);

        engine.current = {
          app,
          pixi,
          textures,
          active: new Map(),
          leaving: [],
          labels: new Map(),
          fence,
          stage,
          layout: null,
          width: host.clientWidth || 320,
        };

        app.ticker.add((ticker) => tick(ticker.deltaMS / 1000));
        sync(true);

        ro = new ResizeObserver(() => {
          const e = engine.current;
          const w = hostRef.current?.clientWidth ?? 0;
          if (e && w && Math.abs(w - e.width) > 4) {
            e.width = w;
            sync(true);
          }
        });
        ro.observe(host);
      } catch {
        if (!disposed) setFailed(true);
      }
    })();
    return () => {
      disposed = true;
      ro?.disconnect();
      const e = engine.current;
      engine.current = null;
      if (e) {
        e.textures.forEach((t) => t.destroy(true));
        e.app.destroy(true, { children: true });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- boot once
  }, []);

  // Re-sync whenever counts change.
  useEffect(() => {
    sync(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync reads latest via ref
  }, [groups]);

  function sync(relayoutOnly: boolean) {
    const e = engine.current;
    if (!e) return;
    const { groups: gs, reducedMotion: rm } = latest.current;
    const iconsByKind = new Map(gs.map((g) => [g.kind, iconCount(g.count, g.scale)]));
    const layout = layoutField(
      e.width,
      gs.map((g) => ({ kind: g.kind, icons: iconsByKind.get(g.kind) ?? 0 }))
    );
    e.layout = layout;
    e.app.renderer.resize(layout.width, layout.height);
    drawFence(e.fence, layout);

    const scale = layout.iconW / 48;
    const gateMidY = layout.gate.y + layout.gate.height / 2;

    for (const g of gs) {
      const icons = iconsByKind.get(g.kind) ?? 0;
      const slots = layout.groups.find((x) => x.kind === g.kind);
      const list = e.active.get(g.kind) ?? [];
      e.active.set(g.kind, list);

      const { leaving, arriving } = diffIcons(list.length, icons);

      // Icons leave from the end of the group, walking out through the gate.
      const goers = leaving.length ? list.splice(list.length - leaving.length) : [];
      goers.forEach((m, i) => {
        m.leaving = true;
        m.delay = rm ? 0 : Math.min(i * 0.04, 0.9) + Math.random() * 0.15;
        m.tx = layout.gate.x;
        m.ty = gateMidY - layout.iconH / 2 + (Math.random() - 0.5) * layout.gate.height * 0.6;
        if (rm) m.sprite.destroy();
        else e.leaving.push(m);
      });

      // A reduction too small to remove a whole icon still releases one, visibly.
      if (!relayoutOnly && !leaving.length && list.length && !rm) {
        const prev = prevCounts.current.get(g.kind);
        if (prev !== undefined && g.count < prev - 1e-9) {
          const src = list[list.length - 1]!;
          const ghost = newSprite(e, g.kind, scale);
          ghost.x = src.sprite.x;
          ghost.y = src.sprite.y;
          e.leaving.push({
            sprite: ghost,
            kind: g.kind,
            tx: layout.gate.x,
            ty: gateMidY - layout.iconH / 2,
            leaving: true,
            delay: 0,
            leg: 0,
            bobSeed: Math.random() * 10,
          });
        }
      }

      for (let a = 0; a < arriving.length; a++) {
        const sprite = newSprite(e, g.kind, scale);
        sprite.alpha = rm ? 1 : 0;
        list.push({
          sprite,
          kind: g.kind,
          tx: 0,
          ty: 0,
          leaving: false,
          delay: 0,
          leg: 0,
          bobSeed: Math.random() * 10,
        });
      }

      list.forEach((m, i) => {
        const slot = slots?.slots[i];
        if (!slot) return;
        const isNew = m.tx === 0 && m.ty === 0;
        m.tx = slot.x;
        m.ty = slot.y;
        m.sprite.scale.set(scale);
        if (isNew || rm || relayoutOnly) {
          m.sprite.x = slot.x;
          m.sprite.y = rm || relayoutOnly ? slot.y : slot.y - 8;
        }
      });

      // Group label
      let label = e.labels.get(g.kind);
      if (!label) {
        label = new e.pixi.Text({
          text: "",
          style: {
            fill: "#a9a2c4",
            fontSize: 12,
            fontFamily: "system-ui, sans-serif",
          },
        });
        e.labels.set(g.kind, label);
        e.stage.addChild(label);
      }
      label.visible = Boolean(slots);
      if (slots) {
        label.text = groupLabel(g);
        label.x = 12;
        label.y = slots.labelY + 3;
      }
      prevCounts.current.set(g.kind, g.count);
    }
  }

  const prevCounts = useRef(new Map<AnimalKind, number>());

  function newSprite(
    e: NonNullable<typeof engine.current>,
    kind: AnimalKind,
    scale: number
  ): Sprite {
    const s = new e.pixi.Sprite(e.textures.get(kind)!);
    s.scale.set(scale);
    e.stage.addChild(s);
    return s;
  }

  function tick(dt: number) {
    const e = engine.current;
    if (!e || !e.layout) return;
    const L = e.layout;
    const k = Math.min(1, dt * 7);
    e.active.forEach((list) => {
      for (const m of list) {
        m.sprite.x += (m.tx - m.sprite.x) * k;
        m.sprite.y += (m.ty - m.sprite.y) * k;
        if (m.sprite.alpha < 1) m.sprite.alpha = Math.min(1, m.sprite.alpha + dt * 3);
      }
    });
    const exitX = L.width + 30;
    for (let i = e.leaving.length - 1; i >= 0; i--) {
      const m = e.leaving[i]!;
      if (m.delay > 0) {
        m.delay -= dt;
        continue;
      }
      const targetX = m.leg === 0 ? m.tx : exitX;
      const targetY = m.ty;
      const dx = targetX - m.sprite.x;
      const dy = targetY - m.sprite.y;
      const dist = Math.hypot(dx, dy);
      const step = WALK_SPEED * dt;
      if (dist <= step) {
        m.sprite.x = targetX;
        m.sprite.y = targetY;
        if (m.leg === 0) m.leg = 1;
        else {
          m.sprite.destroy();
          e.leaving.splice(i, 1);
          continue;
        }
      } else {
        m.sprite.x += (dx / dist) * step;
        m.sprite.y += (dy / dist) * step;
      }
      // a small trot
      m.bobSeed += dt * 14;
      m.sprite.y += Math.sin(m.bobSeed) * 0.35;
      if (m.leg === 1) {
        m.sprite.alpha = Math.max(0, Math.min(1, (exitX - m.sprite.x) / 60));
      }
    }
  }

  if (failed) return <StaticField groups={groups} className={className} />;

  return (
    <div className={className}>
      <div ref={hostRef} className="w-full" />
      <ul className="sr-only">
        {groups
          .filter((g) => g.count >= 0.01)
          .map((g) => (
            <li key={g.kind}>{groupLabel(g)}</li>
          ))}
      </ul>
    </div>
  );
}

function drawFence(f: Graphics, L: FieldLayout) {
  f.clear();
  const x = L.penRight;
  const top = 4;
  const bottom = L.height - 4;
  // pen boundary
  f.moveTo(x, top).lineTo(x, L.gate.y);
  f.moveTo(x, L.gate.y + L.gate.height).lineTo(x, bottom);
  f.stroke({ width: 2, color: 0x645888, alpha: 0.9 });
  // posts
  for (let y = top; y <= bottom; y += 18) {
    if (y > L.gate.y - 4 && y < L.gate.y + L.gate.height + 4) continue;
    f.moveTo(x - 4, y).lineTo(x + 4, y);
  }
  f.stroke({ width: 1.5, color: 0x645888, alpha: 0.7 });
  // open gate leaf
  f.moveTo(x, L.gate.y).lineTo(x + Math.min(28, (L.width - x) * 0.6), L.gate.y - 10);
  f.stroke({ width: 2, color: 0x9bb8a8, alpha: 0.9 });
  // open ground
  f.rect(x + 2, top, L.width - x - 2, bottom - top);
  f.fill({ color: 0x5a8a72, alpha: 0.12 });
}

/** No-WebGL fallback: the same icons as a static grid. */
function StaticField({ groups, className }: { groups: FieldGroupInput[]; className?: string }) {
  return (
    <div className={className}>
      {groups
        .filter((g) => g.count >= 0.01)
        .map((g) => (
          <div key={g.kind} className="mb-3">
            <p className="text-xs text-void-400">{groupLabel(g)}</p>
            <div className="mt-1 flex flex-wrap gap-0.5" aria-hidden>
              {Array.from({ length: iconCount(g.count, g.scale) }).map((_, i) => (
                <AnimalIcon key={i} kind={g.kind} width={24} />
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
