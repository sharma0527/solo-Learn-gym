import { useState } from 'react';
import { useGame } from '../GameContext';

const tabs = ['TITLES', 'STICKERS', 'FILTERS'];
const typeMap = ['title', 'sticker', 'filter'];

export default function RewardScreen() {
  const { player, level, rewards, purchaseReward, showPopup } = useGame();
  const [activeTab, setActiveTab] = useState(0);
  const filtered = rewards.filter(r => r.type === typeMap[activeTab]);

  const handleClick = (r) => {
    if (r.owned) {
      showPopup({ title: 'ALREADY OWNED', message: `"${r.name}" is already\nin your collection.`, icon: 'check_circle', color: 'var(--neon-green)' });
    } else if (level < r.lvl) {
      showPopup({ title: 'SYSTEM WARNING', message: `Level ${r.lvl} required.\nCurrent level: ${level}`, icon: 'lock', color: 'var(--neon-orange)' });
    } else if (player.coins < r.cost) {
      showPopup({ title: 'SYSTEM WARNING', message: `Need ${r.cost} coins.\nYou have: ${player.coins}`, icon: 'warning_amber', color: 'var(--neon-orange)' });
    } else {
      purchaseReward(r.id);
    }
  };

  return (
    <div>
      {/* Coins Display */}
      <div className="glass-card glow-gold anim-slide-up">
        <div className="coins-display">
          <span className="mi">monetization_on</span>
          <span className="coins-value">{player.coins}</span>
          <span className="coins-label">COINS</span>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="tab-bar anim-slide-up anim-delay-1" style={{ marginTop: 12 }}>
        {tabs.map((t, i) => (
          <button key={t} className={`tab-item ${activeTab === i ? 'active' : ''}`} onClick={() => setActiveTab(i)}>
            {t}
          </button>
        ))}
      </div>

      {/* Rewards Grid */}
      <div className="rewards-grid">
        {filtered.map((r, i) => {
          const canAfford = player.coins >= r.cost;
          const meetsLvl = level >= r.lvl;
          const color = r.owned ? 'var(--neon-green)' : (canAfford && meetsLvl) ? 'var(--neon-purple)' : 'var(--text-muted)';
          return (
            <div className={`glass-card reward-card anim-slide-up ${r.owned ? 'glow-green' : ''}`}
              style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }} key={r.id} onClick={() => handleClick(r)}>
              <div className="reward-icon-wrap" style={{ background: `${color}22`, boxShadow: r.owned ? `0 0 12px ${color}44` : 'none' }}>
                <span className="mi" style={{ color }}>{r.owned ? 'check_circle' : r.icon}</span>
              </div>
              <div className="reward-name" style={{ color }}>{r.name}</div>
              <div className="reward-desc">{r.desc}</div>
              {r.owned ? (
                <span className="reward-owned">OWNED</span>
              ) : (
                <div className="reward-price">
                  <span className="mi" style={{ fontSize: 14, color: canAfford ? 'var(--gold)' : 'var(--text-muted)' }}>monetization_on</span>
                  <span style={{ color: canAfford ? 'var(--gold)' : 'var(--text-muted)' }}>{r.cost}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
