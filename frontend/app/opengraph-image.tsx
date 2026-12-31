import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const alt = "ReinforceX · Learn. Adapt. Evolve.";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#080c10",
        color: "#f1f5f9",
        padding: "80px",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 92 }}>
          Reinforce<span style={{ color: "#a3e635" }}>X</span>
        </div>
        <div style={{ fontSize: 38, color: "#94a3b8" }}>
          Learn. Adapt. Evolve.
        </div>
      </div>
      <svg width="380" height="380" viewBox="0 0 64 64">
        <path
          d="M12 14h6c14 0 14 36 29 36h6"
          fill="none"
          stroke="#14b8a6"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M12 50h6c15 0 15-36 29-36h6m-7-7 7 7-7 7"
          fill="none"
          stroke="#a3e635"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>,
    size,
  );
}
