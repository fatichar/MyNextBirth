import type { ReactNode } from "react";
import type { SceneEnv } from "@/content/game/types";

/** Scene coordinate space. Everything in the game is drawn in this box. */
export const W = 1000;
export const H = 600;

export type EnvSpec = {
  /** Hero can't pass this x (null = free). */
  barrierX: number | null;
  minX: number;
  /** Feet line on land; centre line in water. */
  floorY: number;
  water?: boolean;
  /** Water scenes: the net or tank floor. */
  bottomY?: number;
  /** Where someone the hero loves stands, beyond the barrier. */
  beyondX: number;
  /** Said when the hero runs into the barrier. */
  blocked: string;
  heroX: number;
};

export const ENV: Record<SceneEnv, EnvSpec> = {
  womb: { barrierX: null, minX: 440, floorY: 360, beyondX: 0, blocked: "", heroX: 500 },
  barn: { barrierX: 600, minX: 70, floorY: 470, beyondX: 800, blocked: "The bars don't move.", heroX: 260 },
  hutch: { barrierX: 480, minX: 120, floorY: 470, beyondX: 820, blocked: "Wire.", heroX: 260 },
  parlour: { barrierX: 560, minX: 300, floorY: 470, beyondX: 800, blocked: "Steel on both sides.", heroX: 430 },
  hatchery: { barrierX: 740, minX: 80, floorY: 455, beyondX: 880, blocked: "The belt keeps moving.", heroX: 260 },
  shed: { barrierX: 520, minX: 60, floorY: 480, beyondX: 900, blocked: "Birds, and more birds. I can't get through.", heroX: 230 },
  field: { barrierX: 660, minX: 60, floorY: 470, beyondX: 860, blocked: "The wire hums. I step back.", heroX: 260 },
  truck: { barrierX: 800, minX: 90, floorY: 470, beyondX: 900, blocked: "The slats don't give.", heroX: 330 },
  gate: { barrierX: 520, minX: 90, floorY: 470, beyondX: 700, blocked: "Too high. Too tight.", heroX: 300 },
  tank: { barrierX: 880, minX: 120, floorY: 330, water: true, bottomY: 500, beyondX: 0, blocked: "Glass.", heroX: 300 },
  netpen: { barrierX: 760, minX: 120, floorY: 300, water: true, bottomY: 480, beyondX: 0, blocked: "Net. Everywhere, net.", heroX: 330 },
  meadow: { barrierX: null, minX: 60, floorY: 470, beyondX: 0, blocked: "", heroX: 260 },
  sea: { barrierX: null, minX: 60, floorY: 300, water: true, bottomY: 540, beyondX: 0, blocked: "", heroX: 300 },
  shop: { barrierX: 560, minX: 200, floorY: 470, beyondX: 0, blocked: "Wire.", heroX: 380 },
};

/** Deterministic pseudo-random in [0,1) so art is stable between renders. */
export function rand(i: number, salt = 1): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Pt = { x: number; y: number; scale: number; dim: number };

/** Where the hero's companions stand: behind the hero, inside the same walls. */
export function crowdPositions(env: SceneEnv, count: number): Pt[] {
  const spec = ENV[env];
  const right = (spec.barrierX ?? W - 60) - 40;
  const pts: Pt[] = [];
  if (spec.water) {
    for (let i = 0; i < count; i++) {
      pts.push({
        x: spec.minX + rand(i, 3) * (right - spec.minX),
        y: 150 + rand(i, 5) * ((spec.bottomY ?? 500) - 190),
        scale: 0.45 + rand(i, 7) * 0.4,
        dim: 0.35 + rand(i, 9) * 0.35,
      });
    }
    return pts;
  }
  if (env === "shed") {
    // Rows receding toward the far door: the floor is solid birds.
    const rows = [
      { y: 300, s: 0.28, n: 14 },
      { y: 340, s: 0.38, n: 11 },
      { y: 390, s: 0.52, n: 9 },
      { y: 440, s: 0.7, n: 7 },
      { y: 490, s: 0.9, n: 5 },
    ];
    let i = 0;
    for (const r of rows) {
      for (let k = 0; k < r.n && i < count * 3; k++, i++) {
        const spread = 1000 * (0.25 + r.s * 0.8);
        const x = 500 - spread / 2 + (k + rand(i, 2) * 0.6) * (spread / r.n);
        if (r.y >= 470 && x < spec.barrierX! - 30) continue;
        pts.push({ x, y: r.y, scale: r.s, dim: 0.25 + r.s * 0.35 });
      }
    }
    return pts;
  }
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.75 : i / (count - 1);
    pts.push({
      x: spec.minX + 120 + t * (right - spec.minX - 120) + (rand(i, 4) - 0.5) * 40,
      y: spec.floorY - 18 - rand(i, 6) * 22,
      scale: 0.8 + rand(i, 8) * 0.15,
      dim: 0.4 + rand(i, 2) * 0.2,
    });
  }
  return pts;
}

const STEEL = "#8b9bb4";
const DIM = "#3a3354";

function Motes({ n, color, area, still, rise }: { n: number; color: string; area: [number, number, number, number]; still: boolean; rise?: boolean }) {
  const [x0, y0, x1, y1] = area;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + rand(i, 11) * (x1 - x0);
        const cy = y0 + rand(i, 13) * (y1 - y0);
        const r = rise ? 2 + rand(i, 5) * 3 : 1 + rand(i, 5) * 1.6;
        const dur = 6 + rand(i, 17) * 8;
        return (
          <circle key={i} cx={cx} cy={cy} r={r} fill={rise ? "none" : color} stroke={rise ? color : "none"} opacity={0.5}>
            {!still && (
              <animateTransform
                attributeName="transform"
                type="translate"
                values={rise ? `0 0; ${rand(i, 3) * 20 - 10} -260` : `0 0; ${rand(i, 3) * 30 - 15} ${rand(i, 7) * 30 - 15}; 0 0`}
                dur={`${dur}s`}
                begin={`-${rand(i, 19) * dur}s`}
                repeatCount="indefinite"
              />
            )}
            {!still && (
              <animate attributeName="opacity" values="0;0.6;0" dur={`${dur}s`} begin={`-${rand(i, 19) * dur}s`} repeatCount="indefinite" />
            )}
          </circle>
        );
      })}
    </g>
  );
}

function Sky({ id, stops }: { id: string; stops: [string, string, string?] }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stops[0]} />
          <stop offset="0.75" stopColor={stops[1]} />
          {stops[2] && <stop offset="1" stopColor={stops[2]} />}
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
    </>
  );
}

function Stars({ n, still }: { n: number; still: boolean }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={rand(i, 21) * W} cy={rand(i, 23) * 260} r={0.6 + rand(i, 2) * 1.2} fill="#f4f3f7" opacity={0.6}>
          {!still && <animate attributeName="opacity" values="0.2;0.8;0.2" dur={`${3 + rand(i, 4) * 4}s`} repeatCount="indefinite" />}
        </circle>
      ))}
    </g>
  );
}

function Floor({ y = 470, color = DIM }: { y?: number; color?: string }) {
  return <line x1={0} y1={y} x2={W} y2={y} stroke={color} strokeWidth={2} />;
}

function Bars({ x, y0, y1, w = 60, gap = 12, color = STEEL }: { x: number; y0: number; y1: number; w?: number; gap?: number; color?: string }) {
  const n = Math.floor(w / gap);
  return (
    <g stroke={color} strokeWidth={3} strokeLinecap="round">
      <rect x={x} y={y0} width={w} height={y1 - y0} fill="none" />
      {Array.from({ length: n }, (_, i) => (
        <line key={i} x1={x + (i + 1) * gap} y1={y0} x2={x + (i + 1) * gap} y2={y1} strokeWidth={2} />
      ))}
      <line x1={x} y1={(y0 + y1) / 2} x2={x + w} y2={(y0 + y1) / 2} strokeWidth={2} />
    </g>
  );
}

function Mesh({ x0, y0, x1, y1, step = 18, color = STEEL }: { x0: number; y0: number; x1: number; y1: number; step?: number; color?: string }) {
  const lines: ReactNode[] = [];
  for (let x = x0; x <= x1; x += step) lines.push(<line key={`v${x}`} x1={x} y1={y0} x2={x} y2={y1} />);
  for (let y = y0; y <= y1; y += step) lines.push(<line key={`h${y}`} x1={x0} y1={y} x2={x1} y2={y} />);
  return (
    <g stroke={color} strokeWidth={1.2} opacity={0.7}>
      {lines}
    </g>
  );
}

/** Background art for an environment, drawn behind every sprite. */
export function Backdrop({ env, still }: { env: SceneEnv; still: boolean }) {
  switch (env) {
    case "womb":
      return (
        <g>
          <defs>
            <radialGradient id="womb-g" cx="0.5" cy="0.55" r="0.6">
              <stop offset="0" stopColor="#7a2c2c" />
              <stop offset="0.55" stopColor="#3b1420" />
              <stop offset="1" stopColor="#0c0a14" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="#0c0a14" />
          <ellipse cx={500} cy={330} rx={380} ry={300} fill="url(#womb-g)">
            {!still && (
              <animate attributeName="opacity" values="0.75;1;0.8;0.95;0.75" keyTimes="0;0.12;0.25;0.37;1" dur="1.1s" repeatCount="indefinite" />
            )}
          </ellipse>
          <Motes n={26} color="#f2d8b0" area={[150, 80, 850, 560]} still={still} />
        </g>
      );
    case "barn":
      return (
        <g>
          <Sky id="barn-s" stops={["#120f1d", "#1c1730", "#0c0a14"]} />
          {Array.from({ length: 18 }, (_, i) => (
            <line key={i} x1={i * 60} y1={120} x2={i * 60} y2={470} stroke="#241e38" strokeWidth={2} />
          ))}
          <path d="M0 120 L500 40 L1000 120" fill="none" stroke="#2c2545" strokeWidth={3} />
          <line x1={300} y1={0} x2={300} y2={70} stroke="#3a3354" strokeWidth={2} />
          <path d="M282 70 H318 L312 84 H288 Z" fill="#e9bc7e" opacity={0.9} />
          <polygon points="288,84 312,84 520,470 80,470" fill="#e9bc7e" opacity={0.08}>
            {!still && <animate attributeName="opacity" values="0.08;0.1;0.06;0.09;0.08" dur="3.2s" repeatCount="indefinite" />}
          </polygon>
          <Floor />
          <Motes n={22} color="#e9bc7e" area={[100, 120, 520, 460]} still={still} />
        </g>
      );
    case "hutch":
      return (
        <g>
          <Sky id="hutch-s" stops={["#0b0d1e", "#1a1830", "#14111f"]} />
          <Stars n={50} still={still} />
          <path d="M640 470 V300 L790 230 L940 300 V470" fill="#0f0c18" stroke="#2c2545" strokeWidth={2} />
          <rect x={770} y={330} width={40} height={30} fill="#e9bc7e" opacity={0.5} />
          <path d="M110 470 V340 Q110 270 200 270 H330 Q400 270 400 340 V470" fill="#151226" stroke="#d1cde0" strokeOpacity={0.35} strokeWidth={2.5} />
          <Floor color="#2c2545" />
        </g>
      );
    case "parlour":
      return (
        <g>
          <Sky id="parl-s" stops={["#10131f", "#18202e", "#0c0a14"]} />
          <ellipse cx={500} cy={520} rx={620} ry={90} fill="none" stroke="#2a3444" strokeWidth={3} />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={i * 130 - 20} y1={260} x2={i * 130 + 40} y2={470} stroke={STEEL} strokeOpacity={0.35} strokeWidth={3} />
          ))}
          <line x1={0} y1={250} x2={W} y2={250} stroke={STEEL} strokeOpacity={0.35} strokeWidth={3} />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${120 + i * 160} 0 V170 Q${120 + i * 160} 200 ${140 + i * 160} 210`} fill="none" stroke="#a9c4d8" strokeOpacity={0.4} strokeWidth={2}>
              {!still && <animate attributeName="stroke-opacity" values="0.2;0.6;0.2" dur="1.4s" begin={`${i * 0.2}s`} repeatCount="indefinite" />}
            </path>
          ))}
          <Floor color="#2a3444" />
        </g>
      );
    case "hatchery":
      return (
        <g>
          <Sky id="hat-s" stops={["#1a2230", "#242e3e", "#10131f"]} />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={60 + i * 120} y={60} width={70} height={8} fill="#e8f0ff" opacity={0.85} />
          ))}
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 7 }, (_, c) => (
              <rect key={`${r}-${c}`} x={60 + c * 130} y={120 + r * 46} width={110} height={32} fill="none" stroke="#3a4a60" strokeWidth={1.5} />
            ))
          )}
          <line x1={0} y1={462} x2={W} y2={462} stroke={STEEL} strokeWidth={3} />
          <line x1={0} y1={490} x2={W} y2={490} stroke={STEEL} strokeWidth={3} strokeDasharray="6 18">
            {!still && <animate attributeName="stroke-dashoffset" values="0;-24" dur="0.6s" repeatCount="indefinite" />}
          </line>
        </g>
      );
    case "shed":
      return (
        <g>
          <Sky id="shed-s" stops={["#17142a", "#211c33", "#120f1d"]} />
          {Array.from({ length: 7 }, (_, r) => {
            const off = (r - 3) * 260;
            return Array.from({ length: 12 }, (_, i) => {
              const t = i / 12;
              const x = 500 + off * (1 - t) ** 1.6;
              const y = 40 + 190 * (1 - (1 - t) ** 1.6);
              const s = 1 - t * 0.85;
              return <rect key={`${r}-${i}`} x={x - 14 * s} y={y} width={28 * s} height={4 * s} fill="#fff6dd" opacity={0.65 * s + 0.15} />;
            });
          })}
          <rect x={488} y={226} width={24} height={30} fill="#9bb8a8" opacity={0.6}>
            {!still && <animate attributeName="opacity" values="0.4;0.7;0.4" dur="4s" repeatCount="indefinite" />}
          </rect>
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={500} y1={256} x2={-400 + i * 225} y2={600} stroke="#2c2545" strokeWidth={1.5} />
          ))}
          <Motes n={30} color="#d1cde0" area={[0, 100, 1000, 520]} still={still} />
        </g>
      );
    case "field":
      return (
        <g>
          <Sky id="field-s" stops={["#1b1838", "#5a3a4a", "#8a5a3c"]} />
          <circle cx={820} cy={300} r={60} fill="#df9b4c" opacity={0.25} />
          <path d="M0 400 Q200 340 420 380 T1000 360 V600 H0 Z" fill="#1a1528" />
          <path d="M0 470 Q300 440 600 460 T1000 450 V600 H0 Z" fill="#141022" />
          {Array.from({ length: 40 }, (_, i) => {
            const x = rand(i, 31) * W;
            return (
              <path key={i} d={`M${x} 480 q2 -14 6 -18`} fill="none" stroke="#5a8a72" strokeOpacity={0.5} strokeWidth={1.5}>
                {!still && <animateTransform attributeName="transform" type="rotate" values={`0 ${x} 480;4 ${x} 480;0 ${x} 480`} dur={`${2 + rand(i, 3) * 2}s`} repeatCount="indefinite" />}
              </path>
            );
          })}
          <Floor color="#2c2545" />
        </g>
      );
    case "truck":
      return (
        <g>
          <rect width={W} height={H} fill="#0e0c16" />
          <g>
            {!still && <animateTransform attributeName="transform" type="translate" values="0 0;-400 0" dur="2.4s" repeatCount="indefinite" />}
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i}>
                <line x1={i * 120} y1={330} x2={i * 120 + 60} y2={330} stroke="#e9bc7e" strokeOpacity={0.35} strokeWidth={3} />
                <line x1={i * 120 + 30} y1={210} x2={i * 120 + 30} y2={180} stroke="#5a8a72" strokeOpacity={0.4} strokeWidth={2} />
              </g>
            ))}
          </g>
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={0} y={120 + i * 52} width={W} height={34} fill="#1c1730" />
          ))}
          <line x1={80} y1={110} x2={80} y2={480} stroke={STEEL} strokeWidth={4} />
          <line x1={820} y1={110} x2={820} y2={480} stroke={STEEL} strokeWidth={4} />
          <Floor color={STEEL} />
        </g>
      );
    case "gate":
      return (
        <g>
          <Sky id="gate-s" stops={["#2a2240", "#6a4a52", "#a5683c"]} />
          <circle cx={880} cy={380} r={70} fill="#f2d8b0" opacity={0.25} />
          <rect x={720} y={300} width={180} height={170} fill="#1a1528" />
          <rect x={750} y={270} width={120} height={24} fill="#df9b4c" opacity={0.55} />
          <line x1={540} y1={470} x2={W} y2={470} stroke="#43385b" strokeWidth={2} />
          <Mesh x0={940} y0={330} x1={1000} y1={470} step={14} color="#7f74a3" />
          <rect x={0} y={0} width={540} height={H} fill="#0e0c16" opacity={0.92} />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={0} y={140 + i * 56} width={540} height={8} fill="#2c2545" />
          ))}
          <Floor color={STEEL} />
        </g>
      );
    case "tank":
      return (
        <g>
          <Sky id="tank-s" stops={["#1b3a4a", "#12283a", "#0c1a28"]} />
          <rect x={90} y={120} width={820} height={400} fill="none" stroke="#a9c4d8" strokeOpacity={0.45} strokeWidth={4} />
          <line x1={90} y1={140} x2={910} y2={140} stroke="#e8f0ff" strokeOpacity={0.5} strokeWidth={2} />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={120 + i * 150} y={30} width={90} height={8} fill="#e8f0ff" opacity={0.8} />
          ))}
          <Motes n={30} color="#a9c4d8" area={[110, 200, 890, 520]} still={still} rise />
        </g>
      );
    case "netpen":
    case "sea":
      return (
        <g>
          <Sky id={`${env}-s`} stops={env === "sea" ? ["#1c4a5c", "#0f2e40", "#081a26"] : ["#0f2a3c", "#0a1c2c", "#060f18"]} />
          {Array.from({ length: 5 }, (_, i) => (
            <polygon key={i} points={`${120 + i * 200},0 ${180 + i * 200},0 ${260 + i * 200},${H} ${60 + i * 200},${H}`} fill="#a9c4d8" opacity={0.05}>
              {!still && <animate attributeName="opacity" values="0.03;0.08;0.03" dur={`${5 + i}s`} repeatCount="indefinite" />}
            </polygon>
          ))}
          <Motes n={26} color="#a9c4d8" area={[60, 160, 940, 580]} still={still} rise />
        </g>
      );
    case "shop":
      return (
        <g>
          <Sky id="shop-s" stops={["#5a5560", "#8a7a6a", "#3a3040"]} />
          {/* Buildings across the street */}
          <rect x={0} y={60} width={1000} height={410} fill="#2a2433" />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={40 + i * 90} y={90} width={50} height={60} fill="#e9bc7e" opacity={0.18} />
          ))}
          {/* The shop: awning, sign, dark interior, hooks */}
          <rect x={570} y={150} width={430} height={320} fill="#17131f" />
          <rect x={580} y={70} width={400} height={50} rx={4} fill="#c74a3a" opacity={0.85} />
          <text x={780} y={104} textAnchor="middle" fontSize={30} fontFamily="sans-serif" fontWeight={700} fill="#fdf8f0">
            FRESH CHICKEN
          </text>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${570 + i * 48} 125 h48 v28 q-24 16 -48 0 Z`} fill={i % 2 ? "#e8e6ef" : "#c74a3a"} opacity={0.8} />
          ))}
          <line x1={600} y1={200} x2={980} y2={200} stroke="#8b9bb4" strokeWidth={3} />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M${620 + i * 55} 200 v18 q0 10 -8 10`} fill="none" stroke="#8b9bb4" strokeWidth={2} />
          ))}
          <rect x={590} y={240} width={70} height={14} fill="#e8f0ff" opacity={0.7} />
          {/* Street */}
          <rect x={0} y={470} width={1000} height={130} fill="#1c1824" />
          <line x1={0} y1={470} x2={1000} y2={470} stroke="#43385b" strokeWidth={2} />
          <Motes n={14} color="#f2d8b0" area={[0, 120, 1000, 460]} still={still} />
        </g>
      );
    case "meadow":
      return (
        <g>
          <Sky id="mead-s" stops={["#3a4a7a", "#c98a5a", "#f2c88a"]} />
          <circle cx={760} cy={330} r={80} fill="#fdf8f0" opacity={0.55}>
            {!still && <animate attributeName="r" values="78;84;78" dur="6s" repeatCount="indefinite" />}
          </circle>
          <path d="M0 400 Q250 330 500 380 T1000 350 V600 H0 Z" fill="#2a4438" />
          <path d="M0 470 Q300 430 600 455 T1000 440 V600 H0 Z" fill="#1f3a2e" />
          {Array.from({ length: 30 }, (_, i) => (
            <circle key={i} cx={rand(i, 41) * W} cy={480 + rand(i, 43) * 100} r={2.5} fill={["#f2d8b0", "#f0b7b0", "#fdf8f0"][i % 3]} opacity={0.8} />
          ))}
          <Motes n={20} color="#fdf8f0" area={[0, 200, 1000, 520]} still={still} />
        </g>
      );
  }
}

/** The barrier the hero runs into, drawn in front of the backdrop. */
export function Barrier({ env, flash }: { env: SceneEnv; flash: boolean }) {
  const color = flash ? "#f2d8b0" : STEEL;
  switch (env) {
    case "barn":
      return <Bars x={600} y0={300} y1={470} w={64} color={color} />;
    case "hutch":
      return <Mesh x0={470} y0={330} x1={540} y1={470} step={12} color={color} />;
    case "parlour":
      return (
        <g>
          <Bars x={250} y0={290} y1={470} w={36} color={color} />
          <Bars x={560} y0={290} y1={470} w={36} color={color} />
        </g>
      );
    case "hatchery":
      return <line x1={745} y1={380} x2={745} y2={490} stroke={color} strokeWidth={5} />;
    case "field":
      return (
        <g stroke={color} strokeLinecap="round">
          {[680, 780, 880, 980].map((x) => (
            <line key={x} x1={x} y1={360} x2={x} y2={480} strokeWidth={5} />
          ))}
          {[385, 415, 445].map((y) => (
            <line key={y} x1={660} y1={y} x2={W} y2={y} strokeWidth={1.5} />
          ))}
        </g>
      );
    case "truck":
      return <line x1={820} y1={110} x2={820} y2={480} stroke={color} strokeWidth={6} />;
    case "gate":
      return (
        <g stroke={color} strokeWidth={4}>
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={530 + (i % 2) * 6} y1={110 + i * 60} x2={530 + (i % 2) * 6} y2={160 + i * 60} />
          ))}
          <line x1={540} y1={100} x2={540} y2={470} />
        </g>
      );
    case "tank":
      return <line x1={910} y1={120} x2={910} y2={520} stroke={color} strokeWidth={flash ? 6 : 4} strokeOpacity={0.8} />;
    case "netpen":
      return (
        <g>
          <path d="M760 40 Q820 300 760 560" fill="none" stroke={color} strokeWidth={2} strokeOpacity={0.6} />
          <Mesh x0={770} y0={40} x1={1000} y1={560} step={22} color={color} />
          <Mesh x0={0} y0={490} x1={1000} y1={600} step={22} color={color} />
        </g>
      );
    default:
      return null;
  }
}

/** The shop counter and chopping block, drawn in front of the butcher. */
export function ShopCounter() {
  return (
    <g>
      <rect x={600} y={370} width={390} height={100} fill="#3a3040" stroke="#7f74a3" strokeWidth={2} />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={612 + i * 63} y={384} width={52} height={72} fill="none" stroke="#5a4f6a" strokeWidth={1.5} />
      ))}
      <rect x={600} y={362} width={390} height={10} fill="#8b9bb4" />
      <ellipse cx={880} cy={352} rx={55} ry={14} fill="#6c4a3a" />
      <rect x={825} y={340} width={110} height={22} fill="#6c4a3a" />
      <ellipse cx={880} cy={340} rx={55} ry={12} fill="#8a6248" />
    </g>
  );
}
