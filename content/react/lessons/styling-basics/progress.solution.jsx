export default function Progress({ value, size = "md", done }) {
  const className = ["progress", `progress-${size}`, done && "progress-done"]
    .filter(Boolean)
    .join(" ");
  return (
    <div
      className={className}
      role="progressbar"
      aria-label="Прогресс"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="progress-bar" style={{ width: `${value}%` }} />
    </div>
  );
}

export function Preview() {
  return <Progress value={40} />;
}
