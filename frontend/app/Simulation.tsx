const lime = "#a3e635",
  teal = "#14b8a6",
  red = "#fb7185";
export function Simulation({
  name,
  s,
  course,
  obstacle,
  trajectory,
}: {
  name: string;
  s: number[];
  course?: number[];
  obstacle?: number;
  trajectory?: number[][];
}) {
  const [x, y, b, d, u, v, p, q] = s;
  const cells = Array.from({ length: 100 }, (_, i) => i);
  const dot = (x: number, y: number, color = lime, r = 11) => (
    <circle cx={x} cy={y} r={r} fill={color} />
  );
  const bar = (
    x: number,
    y: number,
    width: number,
    height: number,
    fill: string,
  ) => <rect x={x} y={y} width={width} height={height} fill={fill} rx="4" />;
  const paddle = name === "Volley" || name === "Brick field";
  const team = s.length === 2;
  const road = (i: number, dx = 0) => {
    const j = Math.min(4, Math.floor(i / 20));
    return (
      200 +
      14 *
        (dx +
          (course?.length
            ? course[j] + (course[j + 1] - course[j]) * (i / 20 - j)
            : v * Math.sin(i * 0.12 + u)))
    );
  };
  const curve = (dx: number) =>
    cells
      .concat(100)
      .map((i) => road(i, dx) + "," + (380 - i * 3.6))
      .join(" ");
  return (
    <svg
      viewBox="0 0 400 400"
      style={{ maxHeight: 410, width: "100%" }}
      fill="#a4b9ca"
    >
      {team ? (
        <>
          {cells.slice(0, 25).map((i) => (
            <g key={i}>
              {bar(
                (i % 5) * 78 + 6,
                Math.floor(i / 5) * 78 + 6,
                74,
                74,
                i === 12 ? "#895d26" : "#192631",
              )}
            </g>
          ))}
          {[0, 1].map((i) => (
            <polyline
              key={i}
              fill="none"
              stroke={i ? teal : lime}
              opacity={0.5}
              strokeWidth={3}
              points={trajectory
                ?.map(
                  (state) =>
                    (state[i] % 5) * 78 +
                    32 +
                    22 * i +
                    "," +
                    (Math.floor(state[i] / 5) * 78 + 42),
                )
                .join(" ")}
            />
          ))}
          {s.map((n, i) => (
            <g key={i}>
              {dot(
                (n % 5) * 78 + 32 + 22 * i,
                Math.floor(n / 5) * 78 + 42,
                i ? teal : lime,
                10,
              )}
            </g>
          ))}
        </>
      ) : name === "DriveLab" ? (
        <>
          <polyline
            points={curve(0)}
            stroke="#243747"
            strokeWidth={80}
            fill="none"
          />
          {[-3, 0, 3].map((i) => (
            <polyline
              key={i}
              points={curve(i)}
              stroke="#71869b"
              strokeDasharray={i === 0 ? "6 8" : ""}
              strokeWidth={2}
              fill="none"
            />
          ))}
          {[20, 40, 60, 80, 100].map((i) => (
            <g key={i}>{bar(road(i, -3), 378 - i * 3.6, 84, 4, teal)}</g>
          ))}
          {!!obstacle && (
            <ellipse
              cx={road(obstacle)}
              cy={380 - obstacle * 3.6}
              rx={14.7}
              ry={3.78}
              fill={red}
            />
          )}
          {trajectory && (
            <polyline
              points={trajectory
                .map(([x, y]) => 200 + x * 14 + "," + (380 - y * 3.6))
                .join(" ")}
              stroke={teal}
              fill="none"
              strokeWidth="2"
            />
          )}
          {[-0.7, 0, 0.7].map(
            (angle, i) =>
              s[8 + i] > 0 && (
                <line
                  key={i}
                  x1={200 + 14 * x}
                  y1={380 - 3.6 * y}
                  x2={200 + 14 * (x + s[8 + i] * Math.sin(d + angle))}
                  y2={380 - 3.6 * (y + s[8 + i] * Math.cos(d + angle))}
                  stroke="#38bdf8"
                  strokeWidth={2}
                />
              ),
          )}
          <g
            transform={`translate(${200 + 14 * x},${380 - y * 3.6}) rotate(${(d * 180) / Math.PI})`}
          >
            {bar(-6, -12, 12, 24, lime)}
            {bar(-5, -7, 10, 5, "#10202b")}
          </g>
          <text x={8} y={26}>
            {Math.round(y)} / 100
          </text>
          <text x={8} y={48}>
            v {b.toFixed(2)}
          </text>
        </>
      ) : name.endsWith(" arm") ? (
        <>
          <circle cx="200" cy="200" r="169" stroke="#2a3b49" fill="none" />
          {dot(200 + u * 84, 200 + v * 84, teal, 17)}
          <polyline
            stroke="#557390"
            strokeWidth={14}
            fill="none"
            points={`200,200 ${200 + 84 * Math.cos(x)},${200 + 84 * Math.sin(x)} ${200 + b * 84},${200 + d * 84}`}
          />
          {dot(200, 200, "#94a3b8")}
          {dot(200 + 84 * Math.cos(x), 200 + 84 * Math.sin(x), "#38bdf8")}
          {dot(200 + b * 84, 200 + d * 84)}
          {name === "Push arm" && dot(200 + p * 84, 200 + q * 84, red, 13)}
        </>
      ) : ["Queue", "Inventory", "Traffic", "Battery"].includes(name) ? (
        <>
          {[x, y, b, d].map((n, i) => (
            <g key={i}>
              {bar(
                25 + 95 * i,
                315 - (n / d) * 240,
                58,
                (n / d) * 240,
                i === 0 ? lime : teal,
              )}
              <text x={35 + i * 95} y={300 - (n / d) * 240}>
                {n}
              </text>
              <text x={22 + i * 95} y={340}>
                {["Level", "Other", "Demand", "Capacity"][i]}
              </text>
            </g>
          ))}
        </>
      ) : (
        <>
          {cells.map((i) => (
            <g key={i}>
              {bar((i % 10) * 40, Math.floor(i / 10) * 40, 38, 38, "#101e2b")}
            </g>
          ))}
          {name === "Snake" &&
            [6, 8, 10, 12, 14].map((i) =>
              i < 10 || s[i] || s[i + 1] ? (
                <g key={i}>
                  {dot(20 + s[i] * 40, 20 + s[i + 1] * 40, teal, 13)}
                </g>
              ) : null,
            )}
          {name === "Treasure" && bar(160, 80, 38, 198, red)}
          {name === "Glider" ? (
            <>
              {bar(b * 40, 0, 38, d * 40 - 40, red)}
              {bar(b * 40, d * 40 + 80, 38, 320 - d * 40, red)}
            </>
          ) : (
            dot(b * 40 + 20, d * 40 + 20, name === "Dodge" ? red : teal)
          )}
          {name === "Platforms" &&
            [0, 1, 2].map((i) => (
              <g key={i}>
                {bar(i * 160, 394 - i * 80, i === 2 ? 80 : 160, 6, teal)}
              </g>
            ))}
          {name === "Brick field" &&
            [0, 1, 2, 3, 4].map((i) =>
              q & (1 << i) ? (
                <g key={i}>{bar(i * 80, 40, 76, 38, red)}</g>
              ) : null,
            )}
          {name === "Volley" && bar(p * 40 - 40, 0, 120, 10, red)}
          {paddle
            ? bar(x * 40 - 40, 340, 120, 12, lime)
            : dot(x * 40 + 20, y * 40 + 20)}
        </>
      )}
    </svg>
  );
}
