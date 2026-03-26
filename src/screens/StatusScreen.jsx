import { useGame } from '../GameContext';

const statConfig = [
  { key: 'str', name: 'STR', icon: 'fitness_center', color: '#FF3B3B' },
  { key: 'vit', name: 'VIT', icon: 'favorite', color: '#FF2D78' },
  { key: 'agi', name: 'AGI', icon: 'directions_run', color: '#00FF88' },
  { key: 'int', name: 'INT', icon: 'psychology', color: '#00D4FF' },
  { key: 'discipline', name: 'PER', icon: 'self_improvement', color: '#8B5CF6' },
];

export default function StatusScreen() {
  const { player, level, xpInLevel, title, rank, completedCount, quests } = useGame();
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

      {/* ── Info Cards ── */}
      <div className="info-row anim-slide-up anim-delay-4" style={{ marginTop: 12 }}>
        <div className="glass-card glow-gold info-card">
          <span className="mi" style={{ color: 'var(--gold)' }}>monetization_on</span>
          <span className="info-value" style={{ color: 'var(--gold)' }}>{player.coins}</span>
          <span className="info-label">COINS</span>
        </div>
        <div className="glass-card glow-orange info-card">
          <span className="mi" style={{ color: 'var(--neon-orange)' }}>local_fire_department</span>
          <span className="info-value" style={{ color: 'var(--neon-orange)' }}>{player.streak}</span>
          <span className="info-label">STREAK</span>
        </div>
        <div className="glass-card info-card" style={{ borderColor: 'rgba(0,255,136,0.25)', boxShadow: '0 0 10px rgba(0,255,136,0.08)' }}>
          <span className="mi" style={{ color: 'var(--neon-green)' }}>check_circle</span>
          <span className="info-value" style={{ color: 'var(--neon-green)' }}>{completedCount}/{quests.length}</span>
          <span className="info-label">QUESTS</span>
        </div>
      </div>
    </div>
  );
}
