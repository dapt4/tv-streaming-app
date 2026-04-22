import './Stars.scss';

interface Props {
  value: number;
  size?: number;
}

export default function Stars({ value, size = 14 }: Props) {
  const safe = Number.isFinite(value) ? value : 0;
  const clamped = Math.max(0, Math.min(5, safe));
  return (
    <span className="stars" style={{ fontSize: `${size}px` }}>
      <span className="stars__icon">★</span>
      <span className="stars__value">{clamped.toFixed(1)}</span>
    </span>
  );
}
