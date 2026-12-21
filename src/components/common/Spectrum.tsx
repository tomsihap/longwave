import React from "react";
import { useTranslation } from "react-i18next";
import { GetScore } from "../../state/GetScore";

const MAX = 20;
const CX = 200;
const CY = 208;
const RADIUS = 180;
const STEP = 180 / (MAX + 1);

const WEDGE_COLORS: { [score: number]: string } = {
  2: "#ffc145",
  3: "#ff7a66",
  4: "#3fd0c0",
};

/** Each of the 21 values owns an equal slice of the half circle. */
const angleOf = (value: number) => (value + 0.5) * STEP;

function pointAt(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return [CX - radius * Math.cos(radians), CY - radius * Math.sin(radians)];
}

function wedgePath(value: number) {
  const [x1, y1] = pointAt(value * STEP, RADIUS);
  const [x2, y2] = pointAt((value + 1) * STEP, RADIUS);
  return `M${CX} ${CY}L${x1} ${y1}A${RADIUS} ${RADIUS} 0 0 1 ${x2} ${y2}Z`;
}

export function Spectrum(props: {
  spectrumCard: [string, string];
  handleValue?: number;
  targetValue?: number;
  guessingValue?: number;
  averageValue?: number;
  otherValues?: { id: string; name: string; value: number }[];
  onChange?: (newValue: number) => void;
}) {
  const { t } = useTranslation();
  const { targetValue, onChange } = props;
  const [left, right] = props.spectrumCard;
  const needle = props.handleValue ?? props.guessingValue;

  const change = (value: number) => {
    const next = Math.min(MAX, Math.max(0, value));
    if (next !== needle) {
      onChange?.(next);
    }
  };

  const followPointer = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const scale = 400 / box.width;
    const dx = (event.clientX - box.left) * scale - CX;
    const dy = CY - (event.clientY - box.top) * scale;
    const angle = 180 - (Math.atan2(Math.max(dy, 0), dx) * 180) / Math.PI;
    change(Math.floor(angle / STEP));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const current = needle ?? MAX / 2;
    const next = ({
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      Home: 0,
      End: MAX,
    } as { [key: string]: number })[event.key];
    if (next !== undefined) {
      event.preventDefault();
      change(next);
    }
  };

  const description =
    `${left} – ${right}` +
    (targetValue === undefined ? "" : `, ${t("spectrum.target")}`);

  const interaction: React.SVGProps<SVGSVGElement> = onChange
    ? {
        role: "slider",
        tabIndex: 0,
        "aria-valuemin": 0,
        "aria-valuemax": MAX,
        "aria-valuenow": needle,
        onKeyDown,
        onPointerDown: (event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          followPointer(event);
        },
        onPointerMove: (event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            followPointer(event);
          }
        },
      }
    : { role: "img" };

  const wedges =
    targetValue === undefined
      ? []
      : [-2, -1, 0, 1, 2]
          .map((offset) => targetValue + offset)
          .filter((value) => value >= 0 && value <= MAX);

  // Players on the same value are stacked towards the center.
  const stacks: { [value: number]: number } = {};
  const others = (props.otherValues ?? []).map((other) => {
    const depth = (stacks[other.value] = (stacks[other.value] ?? -1) + 1);
    const [x, y] = pointAt(angleOf(other.value), RADIUS - 50 - depth * 25);
    return { ...other, x, y };
  });

  return (
    <div className="spectrum">
      <svg
        className={onChange ? "dial dial--active" : "dial"}
        viewBox="0 0 400 240"
        aria-label={description}
        {...interaction}
      >
        <path
          d={`M4 ${CY}A196 196 0 0 1 396 ${CY}V222Q396 236 382 236H18Q4 236 4 222Z`}
          fill="#2d2b66"
        />
        <path
          d={`M${CX - RADIUS} ${CY}A${RADIUS} ${RADIUS} 0 0 1 ${
            CX + RADIUS
          } ${CY}Z`}
          fill="#fff4dc"
        />
        {targetValue !== undefined && (
          <g data-target={targetValue}>
            {wedges.map((value) => {
              const score = GetScore(targetValue, value);
              const [x, y] = pointAt(angleOf(value), RADIUS - 19);
              return (
                <g key={value}>
                  <path
                    d={wedgePath(value)}
                    fill={WEDGE_COLORS[score]}
                    stroke="#fff4dc"
                    strokeWidth="1.5"
                  />
                  <text
                    x={x}
                    y={y}
                    transform={`rotate(${angleOf(value) - 90} ${x} ${y})`}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="19"
                    fontWeight="900"
                    fill="#141433"
                  >
                    {score}
                  </text>
                </g>
              );
            })}
          </g>
        )}
        {Array.from({ length: MAX + 1 }, (_, value) => {
          const [x, y] = pointAt(angleOf(value), RADIUS + 8);
          return (
            <circle
              key={value}
              cx={x}
              cy={y}
              r={value % 5 === 0 ? 3 : 1.6}
              fill="#fff4dc"
              opacity={value === needle ? 1 : 0.5}
            />
          );
        })}
        {props.averageValue !== undefined && (
          <line
            data-average={props.averageValue}
            x1={CX}
            y1={CY}
            x2={pointAt(angleOf(props.averageValue), RADIUS - 4)[0]}
            y2={pointAt(angleOf(props.averageValue), RADIUS - 4)[1]}
            stroke="#141433"
            strokeWidth="5"
            strokeDasharray="9 6"
          />
        )}
        {others.map(({ id, name, value, x, y }) => (
          <g key={id} data-other={value}>
            <title>{name}</title>
            <circle
              cx={x}
              cy={y}
              r="12"
              fill="#c8b1f5"
              stroke="#141433"
              strokeWidth="2"
            />
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="13"
              fontWeight="900"
              fill="#141433"
            >
              {Array.from(name)[0]?.toUpperCase()}
            </text>
          </g>
        ))}
        {needle !== undefined && (
          <g
            className="dial-needle"
            data-needle={needle}
            style={{
              transform: `rotate(${angleOf(needle) - 90}deg)`,
              transformOrigin: `${CX}px ${CY}px`,
            }}
          >
            <path
              d={`M${CX - 5} ${CY}L${CX - 2} 32H${CX + 2}L${CX + 5} ${CY}Z`}
              fill="#e5322d"
              stroke="#fff4dc"
              strokeWidth="1"
            />
            {onChange && (
              <circle
                cx={CX}
                cy="21"
                r="15"
                fill="#e5322d"
                stroke="#fff4dc"
                strokeWidth="3"
              />
            )}
          </g>
        )}
        <circle cx={CX} cy={CY} r="27" fill="#e5322d" />
        <circle
          cx={CX}
          cy={CY}
          r="18"
          fill="none"
          stroke="#fff4dc"
          strokeWidth="2"
          opacity="0.6"
        />
      </svg>
      <div className="cards">
        <div className="card">
          <span aria-hidden>←</span>
          <span>{left}</span>
        </div>
        <div className="card card--right">
          <span>{right}</span>
          <span aria-hidden>→</span>
        </div>
      </div>
    </div>
  );
}
