/** تزئین پس‌زمینه‌ی هیرو: خطوط رگبرگ */
export default function LeafVeins() {
  const ys = [110, 165, 220, 275, 330, 385];
  return (
    <div className="hero-bg" aria-hidden="true">
      <svg viewBox="0 0 400 500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M200 20C340 120 360 330 200 480 40 330 60 120 200 20Z" />
        <path d="M200 20V480" strokeWidth="3" />
        {ys.map((y) => (
          <g key={y}>
            <path d={`M200 ${y}Q262 ${y - 28} ${312 - (y - 110) * 0.12} ${y - 70}`} />
            <path d={`M200 ${y}Q138 ${y - 28} ${88 + (y - 110) * 0.12} ${y - 70}`} />
          </g>
        ))}
      </svg>
    </div>
  );
}
