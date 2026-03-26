import { useGame } from '../GameContext';

const statConfig = [
  { key: 'str', name: 'STR', icon: 'fitness_center', color: '#FF3B3B' },
  { key: 'vit', name: 'VIT', icon: 'favorite', color: '#FF2D78' },
  { key: 'agi', name: 'AGI', icon: 'directions_run', color: '#00FF88' },
  { key: 'int', name: 'INT', icon: 'psychology', color: '#00D4FF' },
  { key: 'discipline', name: 'PER', icon: 'self_improvement', color: '#8B5CF6' },
];

export default function StatusScreen() {
  const { player, level, xpInLevel, title, rank, completedCount, quests, dietPlan } = useGame();
  const xpPercent = xpInLevel;

  return (
    <div>
      {/* ── Solo Leveling STATUS Frame ── */}
      <div className="status-frame anim-slide-up">
        <div className="status-frame-inner">
          <div className="status-label">STATUS</div>

          {/* Top: Level + Meta */}
          <div className="status-top">
            <div className="status-level-block">
              <div className="status-level-num">{level}</div>
              <div className="status-level-label">LEVEL</div>
            </div>
            <div className="status-meta">
              <div className="status-meta-row" style={{ color: 'var(--neon-blue)', fontWeight: 700 }}>HUNTER: <span style={{ color: 'white' }}>{player.hunterName || 'Unknown'}</span></div>
              <div className="status-meta-row">JOB: <span>{title}</span></div>
              <div className="status-meta-row">RANK: <span>{rank}</span></div>
            </div>
          </div>

          {/* Mini progress bars */}
          <div className="status-bars-row">
            <div className="status-bar-item">
              <span className="mi" style={{ fontSize: 14 }}>add</span>
              <div className="status-mini-bar">
                <div className="status-mini-fill" style={{ width: `${xpPercent}%`, background: 'var(--neon-green)' }} />
              </div>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>HP</span>
            </div>
            <div className="status-bar-item">
              <span className="mi" style={{ fontSize: 14 }}>person</span>
              <div className="status-mini-bar">
                <div className="status-mini-fill" style={{ width: '70%', background: 'var(--neon-blue)' }} />
              </div>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>MP</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', letterSpacing: 1 }}>FATIGUE:</span>
              <span style={{ fontSize: 13, color: 'var(--neon-green)', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>0</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            {statConfig.map((s, i) => (
              <div className="stat-line" key={s.key}>
                <span className="mi" style={{ color: s.color }}>{s.icon}</span>
                <span className="stat-name" style={{ color: s.color }}>{s.name}:</span>
                <span className="stat-num">{player.stats[s.key]}</span>
                <span className="stat-plus" style={{ color: s.color }}>(+{Math.max(0, player.stats[s.key] - 5)})</span>
              </div>
            ))}
            <div className="fatigue-line">
              <span className="mi" style={{ fontSize: 16, color: 'var(--gold)' }}>local_fire_department</span>
              <span className="fatigue-label">Physical Damage Reduction:</span>
              <span className="fatigue-value">{player.streak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── XP Bar ── */}
      <div className="glass-card glow-blue xp-section anim-slide-up anim-delay-2" style={{ marginTop: 12 }}>
        <div className="xp-labels">
          <span className="lv-current">LV. {level}</span>
          <span className="xp-count">{xpInLevel} / 100 XP</span>
          <span className="lv-next">LV. {level + 1}</span>
        </div>
        <div className="xp-bar-track">
          <div className="xp-bar-fill" style={{ width: `${xpPercent}%` }} />
        </div>
      </div>

      {/* ── Physical Stats & Diet Plan ── */}
      <div className="glass-card glow-blue anim-slide-up anim-delay-5" style={{ marginTop: 12, padding:15 }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--neon-blue)', marginBottom: 15, fontSize: 16 }}>PHYSICAL DATA</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
          <div style={{ border: '1px solid rgba(0,212,255,0.2)', padding: 8, borderRadius: 4 }}>
            <span style={{ color: 'var(--text-muted)' }}>AGE:</span> <span style={{ color: 'white' }}>{player.player?.age || player.age || '--'}</span>
          </div>
          <div style={{ border: '1px solid rgba(0,212,255,0.2)', padding: 8, borderRadius: 4 }}>
            <span style={{ color: 'var(--text-muted)' }}>BMI:</span> <span style={{ color: 'var(--neon-green)' }}>{dietPlan?.bmi || '--'}</span>
          </div>
          <div style={{ border: '1px solid rgba(0,212,255,0.2)', padding: 8, borderRadius: 4 }}>
            <span style={{ color: 'var(--text-muted)' }}>HEIGHT:</span> <span style={{ color: 'white' }}>{player.player?.height || player.height || '--'} cm</span>
          </div>
          <div style={{ border: '1px solid rgba(0,212,255,0.2)', padding: 8, borderRadius: 4 }}>
            <span style={{ color: 'var(--text-muted)' }}>WEIGHT:</span> <span style={{ color: 'white' }}>{player.player?.weight || player.weight || '--'} kg</span>
          </div>
        </div>

        {dietPlan && (
          <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 15 }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--gold)', marginBottom: 10, fontSize: 16 }}>SYSTEM RECOMMENDED DIET ({dietPlan.goal})</h3>
            <div style={{ background: 'rgba(255,215,0,0.05)', padding: 12, borderRadius: 8, borderLeft: '3px solid var(--gold)' }}>
              <div style={{ marginBottom: 10, fontSize: 14 }}>
                <span style={{ fontWeight: 700 }}>Daily Calories:</span> <span style={{ color: 'var(--gold)' }}>{dietPlan.calories} kcal</span>
                <br/>
                <span style={{ fontWeight: 700 }}>Daily Protein:</span> <span style={{ color: 'var(--neon-blue)' }}>{dietPlan.protein}g</span>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
                {dietPlan.meals.map((meal, idx) => (
                  <li key={idx} style={{ marginBottom: 6, display: 'flex', gap: 8 }}>
                    <span className="mi" style={{ fontSize: 14, color: 'var(--gold)' }}>restaurant</span>
                    {meal}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
