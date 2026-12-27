import { useMemo } from 'react';
import {
  CohortMode,
  RETENTION_SERIES,
} from '../data/investorData';

interface RetentionChartProps {
  mode: CohortMode;
  onModeChange: (mode: CohortMode) => void;
}

const MODES: CohortMode[] = ['solo', 'cohort', 'hybrid'];

export function RetentionChart({ mode, onModeChange }: RetentionChartProps) {
  const series = RETENTION_SERIES[mode];

  const chart = useMemo(() => {
    const width = 620;
    const height = 270;
    const padLeft = 42;
    const padRight = 22;
    const padTop = 20;
    const padBottom = 34;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const xFor = (day: number) => padLeft + ((day - 1) / 89) * innerW;
    const yFor = (val: number) => padTop + (1 - val / 100) * innerH;

    const birasCoords = series.points.map((p) => ({
      ...p,
      x: xFor(p.day),
      y: yFor(p.biras),
    }));
    const indCoords = series.points.map((p) => ({
      ...p,
      x: xFor(p.day),
      y: yFor(p.industry),
    }));

    const linePath = (pts: { x: number; y: number }[]) =>
      pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');

    const areaPath = `${linePath(birasCoords)} L ${birasCoords[birasCoords.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${birasCoords[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`;

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      innerW,
      innerH,
      birasCoords,
      indCoords,
      birasPath: linePath(birasCoords),
      industryPath: linePath(indCoords),
      areaPath,
      yTicks: [100, 75, 50, 25, 0],
      yFor,
      xFor,
    };
  }, [series]);

  const lastBiras = chart.birasCoords[chart.birasCoords.length - 1];
  const lastInd = chart.indCoords[chart.indCoords.length - 1];

  return (
    <div className="retention-card-inner">
      <div className="retention-head">
        <div>
          <p className="tile-kicker">Retention Thesis · Target Cohort Curve</p>
          <h3 className="bento-title">90-Day Active Retention</h3>
        </div>

        <div
          className="seg-group"
          role="tablist"
          aria-label="Retention cohort model"
        >
          {MODES.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              className={`seg-tab${mode === id ? ' is-active' : ''}`}
              onClick={() => onModeChange(id)}
            >
              {RETENTION_SERIES[id].label}
            </button>
          ))}
        </div>
      </div>

      <p className="retention-summary">{series.summary}</p>

      <div className="retention-chart-wrap">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          className="retention-svg"
          role="img"
          aria-label={`90-day retention chart showing Fit by Biras ${series.label} at ${series.day90}% versus industry baseline at 18%`}
        >
          <defs>
            <linearGradient id="birasAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {chart.yTicks.map((tick) => {
            const y = chart.yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={chart.padLeft}
                  y1={y}
                  x2={chart.width - chart.padRight}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                />
                <text
                  x={chart.padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="chart-axis-text"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {series.points.map((pt) => (
            <text
              key={pt.day}
              x={chart.xFor(pt.day)}
              y={chart.height - 10}
              textAnchor="middle"
              className="chart-axis-text"
            >
              D{pt.day}
            </text>
          ))}

          <path d={chart.areaPath} fill="url(#birasAreaGrad)" />

          <path
            d={chart.industryPath}
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="1.75"
            strokeDasharray="5 5"
          />

          <path
            d={chart.birasPath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {chart.birasCoords.map((pt) => (
            <circle
              key={`b-${pt.day}`}
              cx={pt.x}
              cy={pt.y}
              r={pt.day === 90 ? 5 : 3.2}
              fill="var(--accent)"
              stroke="var(--surface)"
              strokeWidth="1.5"
            />
          ))}

          <text
            x={lastBiras.x - 8}
            y={lastBiras.y - 12}
            textAnchor="end"
            className="chart-callout-accent"
          >
            {series.day90}% target
          </text>
          <text
            x={lastInd.x - 8}
            y={lastInd.y - 10}
            textAnchor="end"
            className="chart-callout-muted"
          >
            18% industry avg
          </text>
        </svg>
      </div>

      <div className="retention-footer-meta">
        <div className="ret-stat">
          <span className="ret-stat-value">{series.day90}%</span>
          <span className="ret-stat-label">Day-90 target retention</span>
        </div>
        <div className="ret-stat">
          <span className="ret-stat-value">{series.streakAvg}</span>
          <span className="ret-stat-label">Avg. active streak</span>
        </div>
        <div className="ret-stat">
          <span className="ret-stat-value">
            {(series.day90 / 18).toFixed(1)}×
          </span>
          <span className="ret-stat-label">Vs. category baseline</span>
        </div>
      </div>
    </div>
  );
}
