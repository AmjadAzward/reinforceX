import { Simulation } from "./Simulation";
import {
  Diamond,
  KeyRound,
  LockKeyhole,
  Flag,
  TriangleAlert,
} from "lucide-react";
export type State = number | number[];
export function Scene({
  env,
  course,
  obstacle,
  trajectory,
  layout,
  state,
  q,
  heat,
  trail,
  edit,
}: {
  env: string;
  course?: number[];
  obstacle?: number;
  trajectory?: number[][];
  layout: string;
  state?: State;
  trail?: number[];
  heat?: number[][];
  q?: number[][];
  edit?: (s: string) => void;
}) {
  const puzzle = ["Key and door", "Collect gems", "Moving barrier"].includes(
    env,
  );
  if (puzzle) {
    const phase = Math.floor(Number(state ?? 0) / 25);
    state = Number(state ?? 0) % 25;
    q = q?.slice(phase * 25, (phase + 1) * 25);
    const tiles = Array<string>(25).fill(".");
    tiles[0] = "S";
    tiles[24] = "G";
    if (env === "Moving barrier") tiles[10 + phase] = "X";
    if (env === "Key and door") {
      tiles.fill("#", 10, 15);
      tiles[12] = phase ? "." : "D";
      if (!phase) tiles[4] = "K";
    }
    if (env === "Collect gems") {
      if (!(phase & 1)) tiles[4] = "*";
      if (!(phase & 2)) tiles[20] = "*";
    }
    layout = tiles.join("").match(/.{5}/g)!.join("\n");
  } else if (env === "FrozenLake-v1") layout = "S...\n.X.X\n...X\nX..G";
  else if (env === "CliffWalking-v1")
    layout = "............\n............\n............\nSXXXXXXXXXXG";
  else if (env !== "GridWorld") {
    if (env === "DriveLab" && course?.length && !state)
      return (
        <Simulation
          name={env}
          course={course}
          obstacle={obstacle}
          s={[course[0], 0, 0, 0, 0, 0, 0, 0]}
        />
      );
    if (!Array.isArray(state))
      return (
        <h3>
          {env} ·{" "}
          {state === undefined ? "Awaiting observations" : "State " + state}
        </h3>
      );
    if (env === "Acrobot-v1") {
      const [a, b, c, d] = state;
      const x = 200 + b * 90,
        y = 200 + a * 90,
        x2 = x + (b * c + a * d) * 90,
        y2 = y + (a * c - b * d) * 90;
      return (
        <svg viewBox="0 0 400 400" style={{ maxHeight: 400, width: "100%" }}>
          <path d="M0 110 H400" stroke="#14b8a6" strokeDasharray="5 5" />
          <polyline
            fill="none"
            points={`200,200 ${x},${y} ${x2},${y2}`}
            stroke="#a3e635"
            strokeWidth={9}
          />
          <circle cx={x} cy={y} r="10" fill="#14b8a6" />
          <circle cx={x2} cy={y2} r="9" fill="white" />
        </svg>
      );
    }
    if (!env.includes("-v"))
      return (
        <Simulation
          name={env}
          s={state}
          course={course}
          obstacle={obstacle}
          trajectory={trajectory}
        />
      );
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
            data-path={trail?.includes(i)}
            onDragOver={(e) => {
              if (edit) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const tile = e.dataTransfer.getData("text/plain");
              if (
                !edit ||
                !/^[SGX.#]$/.test(tile) ||
                (t === "S" && tile !== "S")
              )
                return;
              const chars = [...tiles];
              if (tile === "S") chars[tiles.indexOf("S")] = ".";
              chars[i] = tile;
              edit(
                chars
                  .join("")
                  .match(new RegExp(".{1," + w + "}", "g"))!
                  .join("\n"),
              );
            }}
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
            ) : t === "D" ? (
              <LockKeyhole />
            ) : t === "K" ? (
              <KeyRound />
            ) : t === "*" ? (
              <Diamond />
            ) : t === "#" ? null : row && row.some(Boolean) ? (
              (env !== "FrozenLake-v1" ? "↑→↓←" : "←↓→↑")[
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
