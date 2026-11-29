import { ImageResponse } from "next/og";
import { formatAnimals } from "./impact";
import { animalSvg } from "@/components/impact/animal-icons";
import type { AnimalKind } from "@/content/products";

export const SHARE_CARD_SIZE = { width: 1200, height: 630 };

const WALKERS: AnimalKind[] = ["hen", "pig", "dairyCow", "sheep", "broiler", "fish", "calf"];

function icon(kind: AnimalKind, width: number) {
  const src = `data:image/svg+xml;base64,${Buffer.from(animalSvg(kind, { width, strokeWidth: 1.4 })).toString("base64")}`;
  // eslint-disable-next-line @next/next/no-img-element -- satori renders <img>
  return <img src={src} width={width} height={(width * 32) / 48} alt="" />;
}

/** Commitment card (released > 0) or a generic invite card. */
export function renderShareCard(released: number | null) {
  const hasCommitment = released !== null && released > 0;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #1a1528 0%, #0c0a14 70%)",
          color: "#f4f3f7",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 8, color: "#df9b4c" }}>
          MYNEXTBIRTH
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: hasCommitment ? 76 : 68, lineHeight: 1.1, maxWidth: 1000 }}>
            {hasCommitment
              ? `I just opened the gate for ${formatAnimals(released!)} animals.`
              : "Your next life is about to begin."}
          </div>
          <div style={{ display: "flex", fontSize: 36, color: "#a9a2c4" }}>
            {hasCommitment
              ? "The ones my plate would have needed for the rest of my life."
              : "Which Earth would you choose to be born on?"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
          <div style={{ display: "flex", width: 6, height: 90, background: "#645888", borderRadius: 3 }} />
          {WALKERS.map((k, i) => (
            <div key={k} style={{ display: "flex", opacity: 1 - i * 0.1 }}>
              {icon(k, 96)}
            </div>
          ))}
        </div>
      </div>
    ),
    SHARE_CARD_SIZE
  );
}
