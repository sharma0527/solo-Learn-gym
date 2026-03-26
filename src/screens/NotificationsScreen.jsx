import { useState } from 'react';
import { useGame } from '../GameContext';

const typeColors = {
  reward: 'var(--neon-green)',
  levelup: 'var(--gold)',
  warning: 'var(--neon-orange)',
  penalty: 'var(--neon-red)',
  info: 'var(--neon-blue)',
};

export default function NotificationsScreen() {
  const { messages, sendWarning, sendReminder, aiCall, setAlarm, alarmTime } = useGame();
  const [timeInput, setTimeInput] = useState(alarmTime || '');

  return (
    <div>
      {/* Header */}
      <div className="glass-card glow-blue anim-slide-up">
        <div className="notif-header">
          <div className="notif-header-icon">
            <span className="mi" style={{ color: 'var(--neon-blue)' }}>terminal</span>
          </div>
          <div className="notif-header-info">
            <h3>SYSTEM LOG</h3>
            <p>{messages.length} messages</p>
          </div>
        </div>
        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 8, borderTop: '1px solid rgba(100,116,139,0.15)' }}>
          <button className="notif-btn" style={{ borderColor: 'rgba(255,138,0,0.5)', color: 'var(--neon-orange)' }} onClick={sendWarning}>
            ⚠️ WARNING
          </button>
          <button className="notif-btn" style={{ borderColor: 'rgba(0,212,255,0.5)', color: 'var(--neon-blue)' }} onClick={sendReminder}>
            🔔 REMINDER
          </button>
          <button className="notif-btn" style={{ borderColor: 'rgba(139,92,246,0.5)', color: 'var(--neon-purple)' }} onClick={aiCall}>
            📞 AI CALL
          </button>
        </div>
        
        {/* System Alarm Setter */}
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(100,116,139,0.15)' }}>
          <div style={{ fontSize: 11, color: 'var(--neon-blue)', letterSpacing: 1, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="mi" style={{ fontSize: 14 }}>alarm</span> SYSTEM WAKE-UP ALARM
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input 
              type="time" 
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              style={{
                background: 'rgba(15,23,42,0.8)', color: 'white', 
                border: '1px solid rgba(0,212,255,0.3)', borderRadius: 8,
                padding: '8px 12px', outline: 'none', fontFamily: 'var(--font-heading)',
                flex: 1
              }}
            />
            <button 
              onClick={() => {
                if (timeInput) setAlarm(timeInput);
              }}
              style={{
                background: 'rgba(0,212,255,0.1)', color: 'var(--neon-blue)',
                border: '1px solid var(--neon-blue)', borderRadius: 8,
                padding: '0 16px', fontWeight: 'bold', cursor: 'pointer',
                fontFamily: 'var(--font-heading)', letterSpacing: 1, fontSize: 12
              }}
            >
              SET
            </button>
          </div>
          {alarmTime && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
              Active alarm set for: <span style={{ color: 'var(--neon-blue)' }}>{alarmTime}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Solo Leveling Notification Frame for latest message ── */}
      {messages.length > 0 && (
        <div className="status-frame anim-slide-up anim-delay-1" style={{ marginTop: 10 }}>
          <div className="status-frame-inner" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span className="mi" style={{ fontSize: 18, color: 'var(--neon-blue)' }}>info</span>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: 2, color: 'var(--text-muted)' }}>NOTIFICATION</span>
            </div>
            <div style={{ fontSize: 14, color: typeColors[messages[0].type] || 'var(--neon-blue)', lineHeight: 1.5 }}>
              {messages[0].text}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      {messages.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: 50, color: 'var(--text-muted)' }}>
          <span className="mi" style={{ fontSize: 42 }}>notifications_off</span>
          <p style={{ marginTop: 10, fontSize: 14 }}>No system messages</p>
        </div>
      ) : (
        messages.slice(1).map((msg, i) => {
          const c = typeColors[msg.type] || typeColors.info;
          return (
            <div className="glass-card msg-card anim-slide-up" style={{ animationDelay: `${(i + 2) * 0.04}s`, opacity: 0 }} key={i}>
              <div className="msg-accent" style={{ background: c, boxShadow: `0 0 5px ${c}66` }} />
              <span className="mi" style={{ color: c, fontSize: 16 }}>{msg.icon}</span>
              <div className="msg-content">
                <div className="msg-text" style={{ color: msg.type === 'info' ? 'var(--text-primary)' : c }}>{msg.text}</div>
                <div className="msg-time">{msg.time}</div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
