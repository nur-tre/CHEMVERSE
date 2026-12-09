const FLAKES = Array.from({ length: 160 }, (_, i) => ({
  id: i,
  left: (i * 37 + (i % 7) * 11) % 100,
  size: i % 11 === 0 ? 10 + (i % 4) : 2 + (i % 7),
  duration: 8 + (i % 12) * 1.4,
  delay: -(i * 1.1),
  gold: i % 5 === 0,
  blur: i % 11 === 0,
}));

export default function Snowfall() {
  return <div className="snow-global" aria-hidden="true">
    {FLAKES.map((f) => <i key={f.id} style={{
      left: `${f.left}%`,
      width: f.size,
      height: f.size,
      background: f.gold ? 'rgba(201,162,39,.8)' : 'rgba(255,255,255,.9)',
      boxShadow: f.gold ? '0 0 12px rgba(201,162,39,.7)' : '0 0 10px rgba(255,255,255,.65)',
      filter: f.blur ? 'blur(1.5px)' : 'none',
      opacity: f.blur ? .55 : 1,
      animationDuration: `${f.duration}s`,
      animationDelay: `${f.delay}s`,
    }} />)}
  </div>;
}
