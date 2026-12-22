interface ProgressBarProps {
  label: string;
  percent: number;
  summary: string;
}

export function ProgressBar({ label, percent, summary }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-stone-800">{label}</span>
        <span className="text-xs text-stone-600">
          {summary} ({clamped}%)
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-stone-200"
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-200 ${
            clamped === 100 ? 'bg-emerald-600' : 'bg-indigo-600'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
