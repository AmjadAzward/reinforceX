import { Simulation } from "./Simulation";
import { Flag, TriangleAlert } from "lucide-react";
export type State = number | number[];
export function Scene({
  env,
  layout,
  state,
  q,
  heat,
  edit,
}: {
  env: string;
  layout: string;
  state?: State;
  heat?: number[][];
  q?: number[][];
  edit?: (s: string) => void;
}) {
  if (env === "FrozenLake-v1") layout = "S...\n.X.X\n...X\nX..G";
  else if (env !== "GridWorld") {
    if (!Array.isArray(state))
      return (
        <h3>
          {env} ·{" "}
          {state === undefined ? "Awaiting observations" : "State " + state}
        </h3>
      );
    if (!env.includes("-v")) return <Simulation name={env} s={state} />;
    const cart = env.startsWith("Cart"),
      pend = env.startsWith("Pend");
    const x = pend
      ? 250
      : cart
        ? 250 + state[0] * 85
        : 30 + (state[0] + 1.2) * 240;
    const y = pend ? 155 : cart ? 220 : 170 - Math.sin(3 * state[0]) * 64;
    const angle = pend ? Math.atan2(state[1], state[0]) : state[2];
    return (
      <svg viewBox="0 0 500 310" width="100%">
        {!pend && (
          <polyline
            points={Array.from(
              { length: 501 },
              (_, i) =>
                i +
                "," +
                (cart ? 236 : 186 - Math.sin(3 * ((i - 30) / 240 - 1.2)) * 64),
            ).join(" ")}
            fill="none"
            stroke="#638191"
            strokeWidth="3"
          />
        )}
        {!pend && (
          <rect
            x={x - 24}
            y={y - 14}
            width="48"
            height="28"
            rx="6"
            fill="#14b8a6"
          />
        )}
        {(pend || cart) && (
          <line
            x1={x}
            y1={y}
            x2={x + 125 * Math.sin(angle)}
            y2={y - 125 * Math.cos(angle)}
            stroke="#a3e635"
            strokeWidth="10"
            strokeLinecap="round"
          />
        )}
        <circle cx={x} cy={y} r="7" fill="white" />
      </svg>
    );
  }
  const counts = heat?.map((row) => row.reduce((x, y) => x + y, 0)) || [];
  const maximum = Math.max(1, ...counts);
  const tiles = layout.replaceAll("\n", ""),
    w = layout.split("\n")[0].length;
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: "repeat(" + w + ",1fr)",
        width: "min(95%, " + (370 * w * w) / tiles.length + "px)",
      }}
    >
      {Array.from(tiles, (t, i) => {
        const row = q?.[i],
          agent = i === (state ?? tiles.indexOf("S"));
        return (
          <button
            key={i}
            aria-label={"Cell " + i + " " + t}
            style={
              heat && t === "."
                ? {
                    background:
                      "rgba(20,184,166," + Math.sqrt(counts[i] / maximum) + ")",
                  }
                : undefined
            }
            disabled={!edit}
            title={
              (heat ? "Visits " + counts[i] + " · " : "") +
              "State " +
              i +
              " " +
              (row?.map((x) => x.toFixed(2)).join(" ") || "")
            }
            className={
              t === "#" ? "wall" : t === "G" ? "goal" : t === "X" ? "trap" : ""
            }
            onClick={() =>
              edit?.(
                Array.from(tiles, (v, j) =>
                  j === i ? { ".": "#", "#": "X", X: "." }[v] || v : v,
                )
                  .join("")
                  .match(new RegExp(".{1," + w + "}", "g"))!
                  .join("\n"),
              )
            }
          >
            {agent ? (
              <b />
            ) : t === "G" ? (
              <Flag />
            ) : t === "X" ? (
              <TriangleAlert />
            ) : t === "#" ? null : row && row.some(Boolean) ? (
              (env === "GridWorld" ? "↑→↓←" : "←↓→↑")[
                row.indexOf(Math.max(...row))
              ]
            ) : t === "S" ? (
              "S"
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
