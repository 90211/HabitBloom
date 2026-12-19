import { useId } from "react";
function Flower({
  x,
  y,
  r,
  color = "ivory",
}: {
  x: number;
  y: number;
  r: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 20})`}>
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse
          key={i}
          rx="5.5"
          ry="10"
          cy="-11"
          fill={color}
          transform={"rotate(" + i * 40 + ")"}
        />
      ))}
      <circle r="8" fill="#ffba49" />
      <circle r="5" cx="-1" cy="-1" fill="#ffdc73" />
    </g>
  );
}
export function Plant({
  step = 5,
  kind = "Daisy",
}: {
  step?: number;
  kind?: string;
}) {
  const tree = kind === "Cherry tree";
  return (
    <svg viewBox="0 0 200 230" aria-hidden="true">
      <ellipse cx="100" cy="215" rx="80" ry="10" fill="#284d3926" />
      <path d="M37 140L51 200Q54 217 100 217T149 200L163 140" fill="#dc7754" />
      <path d="M40 140L54 198Q60 210 96 210T137 197L149 140" fill="#ffac7c" />
      <rect x="29" y="122" width="142" height="32" rx="12" fill="#e68760" />
      <rect x="29" y="122" width="130" height="28" rx="11" fill="#ffb487" />
      <ellipse cx="100" cy="126" rx="66" ry="11" fill="#ffd0a1" />
      <ellipse cx="100" cy="127" rx="58" ry="8" fill="#77462f" />
      {step === 0 ? (
        <ellipse cx="100" cy="123" rx="11" ry="9" fill="#dfa35c" />
      ) : (
        <g className="sway" style={{ transformOrigin: "100px 129px" }}>
          <g
            transform={`translate(100 129) scale(${0.23 + step * 0.154}) translate(-100 -129)`}
          >
            <path
              d="M100 129Q92 80 105 40"
              fill="none"
              stroke={tree ? "#925239" : "#286440"}
              strokeWidth={tree ? 12 : 7}
            />
            {tree && step >= 4 ? (
              <>
                <path
                  fill="#f397a6"
                  d="M54 103C1 90 18 35 49 40Q60 4 100 19Q141 1 153 43C195 55 170 108 145 99Q95 119 54 103"
                />
                {step === 5 &&
                  [40, 65, 104, 139, 154, 82].map((x, i) => (
                    <Flower
                      key={x}
                      x={x}
                      y={50 + ((i * 17) % 43)}
                      r={11}
                      color="#ffe2e3"
                    />
                  ))}
              </>
            ) : (
              <>
                {[0, 1, 2, 3].slice(0, step > 2 ? 4 : 2).map((i) => (
                  <g
                    key={i}
                    transform={`translate(99 ${116 - i * 14}) scale(${i % 2 ? 1 : -1} 1) rotate(${i > 1 ? -22 : 0})`}
                  >
                    <path
                      d="M0 0 Q4 -54 78 -47 Q67 12 0 0"
                      fill={["#48894b", "#65a74c", "#80b34d", "#8abc55"][i]}
                    />
                    <path
                      d="M0 0Q17 -20 53 -32"
                      stroke="#306941"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
                {step === 4 && (
                  <ellipse cx="105" cy="36" rx="14" ry="20" fill="#ffb4ac" />
                )}
                {step === 5 &&
                  (kind === "Tulip" ? (
                    <path
                      d="M71 10L92 25L105 4L120 24L139 10Q145 67 104 65Q68 63 71 10"
                      fill="#fa8295"
                    />
                  ) : (
                    <Flower
                      x={105}
                      y={37}
                      r={34}
                      color={kind === "Sunflower" ? "#ffca36" : "#fffdf2"}
                    />
                  ))}
              </>
            )}
          </g>
        </g>
      )}
      {[77, 123].map((x) => (
        <g key={x}>
          <circle cx={x} cy="174" r="5" fill="#492e2a" />
          <ellipse
            cx={x < 100 ? 65 : 135}
            cy="183"
            rx="8"
            ry="4"
            fill="#f08370"
          />
        </g>
      ))}
      <path
        d="M93 179Q100 189 107 179"
        stroke="#492e2a"
        fill="none"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}
export function Scene({
  theme = "Meadow",
  decor = true,
  level = 0,
  plants,
}: {
  theme?: string;
  decor?: boolean;
  level?: number;
  plants?: { step: number; kind?: string }[];
}) {
  const id = useId();
  return (
    <svg
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 680 460"
      aria-hidden="true"
      className="scene"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop
            stopColor={
              theme === "Meadow"
                ? "#bae2da"
                : theme === "Sunset"
                  ? "#ffac9d"
                  : "#6f76b0"
            }
          />
          <stop offset=".68" stopColor="#fff6cd" />
        </linearGradient>
      </defs>
      <rect width="680" height="460" fill={"url(#" + id + ")"} />
      <circle cx="514" cy="107" r="83" fill="#fff9d846" />
      <circle cx="514" cy="107" r="59" fill="#fff6bc" />
      {[
        [-25, 127],
        [110, 75],
        [540, 173],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={`translate(${x} ${y})`}
          fill="#fffef3cc"
          d="M0 0q5-21 34-19a34 34 0 0 1 64 2q30-4 38 17Z"
        />
      ))}
      <path fill="#98c6a0" d="M0 263Q125 127 324 252T680 160V460H0" />
      <path fill="#74af83" d="M0 281Q114 184 303 285Q532 138 680 225V460H0" />
      {[32, 89, 581, 643].map((x, i) => (
        <g key={x} transform={`translate(${x} ${285 + (i % 2) * 19})`}>
          <ellipse
            cy="-67"
            rx="38"
            ry={67 + i * 3}
            fill={i % 2 ? "#5d9866" : "#477e58"}
          />
          <path
            d="M0 0v-95m0 58l-23-22m23 5l18-19"
            fill="none"
            stroke="#366749"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path fill="#acce77" d="M0 275Q154 220 368 300T680 254V460H0" />
      <path fill="#c9df88" d="M0 324Q300 210 680 314V460H0" />
      <ellipse cx="347" cy="370" rx="252" ry="39" fill="#99be62" />
      {(
        plants ?? [
          { step: 5, kind: "Daisy" },
          { step: 3, kind: "Daisy" },
          { step: 5, kind: "Tulip" },
        ]
      )
        .slice(0, 3)
        .map((p, i) => (
          <svg
            key={i}
            x={[197, 83, 476][i]}
            y={[43, 224, 191][i]}
            width={[286, 131, 153][i]}
            height={[342, 155, 184][i]}
          >
            <Plant {...p} />
          </svg>
        ))}
      {plants?.length === 0 && (
        <svg x="197" y="43" width="286" height="342">
          <Plant step={0} />
        </svg>
      )}
      {decor && (!plants || level >= 2) && (
        <g className="fly">
          <g transform="translate(182 164) rotate(-22)">
            <path d="M-4 1C-44-33-9-39 0-9C18-43 36-14 9 0" fill="#fff" />
            <ellipse rx="18" ry="13" fill="#ffbf47" />
            <path d="M-8 -11v22M1 -13v26" stroke="#574436" strokeWidth="5" />
            <circle cx="11" cy="-2" r="2.5" />
          </g>
          <path
            d="M156 178q-67 50-49 9t20 3q-18 40-67 14"
            strokeDasharray="4 6"
            stroke="#628460"
            fill="none"
            strokeWidth="2"
          />
        </g>
      )}
      {[0, 680].map((x) => (
        <g key={x} transform={`translate(${x} 460) scale(${x ? -1 : 1} 1)`}>
          {Array.from({ length: 15 }, (_, i) => (
            <ellipse
              key={i}
              cx={i * 17}
              cy={-20}
              rx={27}
              ry={136 - i * 8}
              transform={`rotate(${i % 2 ? 30 : -15} ${i * 17} -20)`}
              fill={["#528b49", "#73a656", "#386f50"][i % 3]}
            />
          ))}
        </g>
      ))}
      {decor &&
        Array.from({ length: 31 }, (_, i) => (
          <Flower
            key={i}
            x={(i * 179) % 680}
            y={397 + ((i * 51) % 66) - (i % 4 === 0 ? 60 : 0)}
            r={6 + (i % 5) * 2}
            color={["#fffdf1", "#ffb3a5", "#ffe182"][i % 3]}
          />
        ))}
    </svg>
  );
}
