import { useGame } from '../GameContext';

export default function Popup() {
  const { popup, closePopup } = useGame();
  if (!popup) return null;

  return (
    <div className="popup-overlay" onClick={closePopup}>
      <div className="popup-box" onClick={e => e.stopPropagation()}
        style={{ border: `2px solid ${popup.color}`, boxShadow: `0 0 25px ${popup.color}33, 0 0 50px ${popup.color}18` }}>
        {/* Close / Cancel button */}
        <button className="popup-close" onClick={closePopup}>
          <span className="mi">close</span>
        </button>

        <div className="popup-icon" style={{ background: `${popup.color}1a`, boxShadow: `0 0 15px ${popup.color}33` }}>
          <span className="mi" style={{ color: popup.color }}>{popup.icon}</span>
        </div>
        <h2 className="popup-title" style={{ color: popup.color }}>{popup.title}</h2>
        <p className="popup-message">{popup.message}</p>

        <div className="popup-actions">
          <button className="popup-cancel"
            style={{ color: 'var(--text-muted)', border: '1px solid rgba(100,116,139,0.3)' }}
            onClick={closePopup}>
            CANCEL
          </button>
          <button className="popup-confirm"
            style={{ background: `linear-gradient(135deg, ${popup.color}, ${popup.color}99)`, boxShadow: `0 0 10px ${popup.color}44` }}
            onClick={closePopup}>
            CONFIRM
          </button>
        </div>
      </div>
    </div>
  );
}
