import { useGame } from '../GameContext';

export default function LevelUpPopup() {
  const { levelUp, closeLevelUp } = useGame();
  if (!levelUp) return null;

  // Generate random particles
  const particles = Array.from({ length: 30 }, (_, i) => ({
    left: `${Math.random() * 100}%`,
    height: `${Math.random() * 80 + 20}px`,
    animationDelay: `${Math.random() * 2}s`,
    animationDuration: `${1.5 + Math.random() * 1.5}s`,
    background: i % 3 === 0 ? 'var(--neon-blue)' : i % 3 === 1 ? 'var(--neon-purple)' : 'var(--gold)',
  }));

  return (
    <div className="levelup-overlay" onClick={closeLevelUp}>
      <div className="levelup-bg" />

      {/* Particles */}
      <div className="levelup-particles">
        {particles.map((p, i) => (
          <div key={i} className="levelup-particle" style={p} />
        ))}
      </div>

      {/* Frame */}
      <div className="levelup-frame" onClick={e => e.stopPropagation()}>
        <div className="levelup-inner">
          <div className="levelup-badge">★ LEVEL UP ★</div>
          <div className="levelup-number">{levelUp.level}</div>
          <div className="levelup-label">L E V E L</div>
          <div className="levelup-title">JOB: {levelUp.title}</div>
          <div className="levelup-rank">RANK: {levelUp.rank}</div>
          <button className="levelup-confirm" onClick={closeLevelUp}>CONTINUE</button>
        </div>
      </div>
    </div>
  );
}
