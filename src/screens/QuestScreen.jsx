import { useGame } from '../GameContext';

export default function QuestScreen() {
  const { quests, completedCount, incrementQuest, resetQuests } = useGame();
  const total = quests.length;
  const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const circumference = 2 * Math.PI * 18;
  const strokeOffset = circumference - (pct / 100) * circumference;

  return (
    <div>
      {/* Header */}
      <div className="glass-card glow-purple anim-slide-up">
        <div className="quest-header">
          <div className="quest-header-icon">
            <span className="mi" style={{ color: 'var(--neon-purple)' }}>assignment</span>
          </div>
          <div className="quest-header-info">
            <h3>DAILY QUESTS</h3>
            <p>{completedCount} / {total} completed</p>
          </div>
          <div className="quest-progress-circle">
            <svg viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="18" fill="none" stroke="var(--bg-card-light)" strokeWidth="3" />
              <circle cx="20" cy="20" r="18" fill="none" stroke="var(--neon-purple)" strokeWidth="3"
                strokeDasharray={circumference} strokeDashoffset={strokeOffset}
                strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
            </svg>
            <span className="progress-text">{pct}%</span>
          </div>
        </div>
      </div>

      {/* Quest Cards */}
      {quests.map((q, i) => {
        const progress = q.target > 0 ? (q.current / q.target) * 100 : 0;
        const barColor = q.done ? 'var(--neon-green)' : 'var(--neon-blue)';
        const iconBg = q.done ? 'rgba(0,255,136,0.15)' : 'rgba(0,212,255,0.15)';
        return (
          <div className={`glass-card quest-card anim-slide-up ${q.done ? 'glow-green' : ''}`}
            style={{ marginTop: 12, animationDelay: `${(i + 1) * 0.08}s`, opacity: 0 }} key={q.id}>
            <div className="quest-card-top">
              <div className="quest-icon" style={{ background: iconBg, boxShadow: q.done ? '0 0 10px rgba(0,255,136,0.3)' : 'none' }}>
                <span className="mi" style={{ color: barColor }}>{q.done ? 'check_circle' : q.icon}</span>
              </div>
              <div className="quest-info">
                <h4 style={{ color: q.done ? 'var(--neon-green)' : 'var(--text-primary)', textDecoration: q.done ? 'line-through' : 'none' }}>{q.title}</h4>
                <p style={{ color: q.done ? 'var(--neon-green)' : 'var(--text-secondary)' }}>{q.current}/{q.target} {q.unit}</p>
              </div>
              <span className="quest-xp-badge">+{q.xp} XP</span>
            </div>
            <div className="quest-bar">
              <div className="quest-bar-fill" style={{ width: `${progress}%`, background: barColor }} />
            </div>
            {!q.done ? (
              <div className="quest-actions">
                <button className="quest-btn quest-btn-inc" onClick={() => incrementQuest(q.id, 1)}>+1</button>
                <button className="quest-btn quest-btn-inc" onClick={() => incrementQuest(q.id, 5)}>+5</button>
                <button className="quest-btn quest-btn-done" onClick={() => incrementQuest(q.id, q.target)}>DONE</button>
              </div>
            ) : (
              <div className="quest-completed">
                <span className="mi" style={{ fontSize: 16 }}>check_circle</span>
                <span>COMPLETED</span>
              </div>
            )}
          </div>
        );
      })}

      {/* Reset */}
      <button className="reset-btn" onClick={resetQuests}>
        <span className="mi" style={{ fontSize: 16 }}>refresh</span>
        RESET QUESTS
      </button>
    </div>
  );
}
