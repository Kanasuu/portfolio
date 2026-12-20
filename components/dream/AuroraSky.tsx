
// Fixed pseudo-random star fields so server and client render the same markup.
function starField(count: number, seed: number) {
  let s = seed;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({
    left: rand() * 100,
    top: rand() * 100,
    delay: rand() * 6,
    duration: 3 + rand() * 4,
    dim: 0.35 + rand() * 0.5,
  }));
}
const dust = starField(65, 11);
const stars = starField(20, 29);
const bright = starField(9, 53);

export default function AuroraSky() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden neon-sky">
      <div className="circuit-grid absolute inset-0" />
      <div className="horizon-grid absolute inset-x-0 bottom-0 h-[26%]" />

      {dust.map((d, i) => (
        <span key={`d${i}`} className="absolute size-px rounded-full bg-white" style={{ left: `${d.left}%`, top: `${d.top}%`, opacity: d.dim * 0.7 }} />
      ))}
      {stars.map((d, i) => (
        <span
          key={`s${i}`}
          className="absolute size-[2px] rounded-full bg-white motion-safe:animate-twinkle"
          style={{ left: `${d.left}%`, top: `${d.top}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.duration}s` }}
        />
      ))}
      {bright.map((d, i) => (
        <span
          key={`b${i}`}
          className="absolute size-[3px] rounded-full bg-white shadow-[0_0_8px_2px_rgb(255_255_255/0.6),0_0_18px_4px_rgb(167_139_250/0.35)] motion-safe:animate-twinkle"
          style={{ left: `${d.left}%`, top: `${d.top}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.duration + 2}s` }}
        />
      ))}

      {/* An occasional shooting star. */}
      <span className="absolute left-[70%] top-[12%] h-px w-28 -rotate-[28deg] bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0 motion-safe:animate-[shoot_14s_ease-in_infinite_4s]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgb(5_4_15/0.7)_100%)]" />
    </div>
  );
}
