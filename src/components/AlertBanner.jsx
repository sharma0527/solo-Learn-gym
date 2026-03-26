import { useEffect } from 'react';
import { useGame } from '../GameContext';

export default function AlertBanner() {
  const { alert, closeAlert } = useGame();

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(closeAlert, 5000);
      return () => clearTimeout(timer);
    }
  }, [alert, closeAlert]);

  if (!alert) return null;

  return (
    <div className="alert-banner">
      <span className="mi">{alert.icon}</span>
      <div className="alert-banner-text">
        <div className="alert-banner-title">{alert.title}</div>
        <div className="alert-banner-msg">{alert.message}</div>
      </div>
      <button className="alert-banner-close" onClick={closeAlert}>
        <span className="mi" style={{ fontSize: 18 }}>close</span>
      </button>
    </div>
  );
}
