export default function Progress({ value, size, done }) {
  return (
    <div className="progress">
      <div className="progress-bar" />
    </div>
  );
}

export function Preview() {
  return <Progress value={40} />;
}
