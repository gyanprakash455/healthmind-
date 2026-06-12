"use client";

interface Props {
  stress: number;
}

export function StressGauge({ stress }: Props) {
  const angle = (stress / 100) * 180 - 90; // -90 to 90 degrees
  const color =
    stress >= 75 ? "#ef4444" :
    stress >= 50 ? "#f59e0b" :
    "#10b981";

  const statusLabel =
    stress >= 75 ? "High Stress" :
    stress >= 50 ? "Moderate" :
    "Low Stress";

  return (
    <div className="flex flex-col items-center p-6 rounded-2xl border border-[var(--border)] bg-white/80">
      <div className="relative h-20 w-36 overflow-hidden">
        {/* Arc background */}
        <svg viewBox="0 0 120 60" className="w-full h-full">
          {/* Background arc */}
          <path
            d="M 10 55 A 50 50 0 0 1 110 55"
            fill="none"
            stroke="var(--border)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Colored arc */}
          <path
            d="M 10 55 A 50 50 0 0 1 110 55"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(stress / 100) * 157} 157`}
            className="transition-all duration-700"
          />
          {/* Needle */}
          <line
            x1="60" y1="55" x2="60" y2="15"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            transform={`rotate(${angle}, 60, 55)`}
            className="transition-all duration-700"
          />
          <circle cx="60" cy="55" r="4" fill={color} />
        </svg>
      </div>
      <p className="text-2xl font-bold mt-2" style={{ color }}>{stress}</p>
      <p className="text-sm font-semibold text-[var(--foreground)]">Stress Level</p>
      <p className="text-xs text-[var(--muted)]">{statusLabel}</p>
    </div>
  );
}
