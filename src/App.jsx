import { GameProvider, useGame } from './GameContext';
import LoginScreen from './screens/LoginScreen';
import StatusScreen from './screens/StatusScreen';
import QuestScreen from './screens/QuestScreen';
import RewardScreen from './screens/RewardScreen';
import NotificationsScreen from './screens/NotificationsScreen';
import Popup from './components/Popup';
import LevelUpPopup from './components/LevelUpPopup';
import AlertBanner from './components/AlertBanner';
import Onboarding from './Onboarding';
import { rtdb as db, auth } from './firebase';
import { ref, get } from 'firebase/database';
import { useEffect, useState } from 'react';
import { createDailyTasks } from './createDailyTasks';

const screens = [<StatusScreen />, <QuestScreen />, <RewardScreen />, <NotificationsScreen />];
const titles = ['STATUS', 'QUESTS', 'REWARDS', 'SYSTEM'];
const navItems = [
  { icon: 'person', label: 'Status' },
  { icon: 'assignment', label: 'Quests' },
  { icon: 'card_giftcard', label: 'Rewards' },
  { icon: 'notifications', label: 'System' },
];

function AlarmOverlay() {
  const { isAlarmTriggered, dismissAlarm } = useGame();
  
  if (!isAlarmTriggered) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      animation: 'pulseRed 1s infinite alternate'
    }}>
      <style>{`
        @keyframes pulseRed {
          0% { box-shadow: inset 0 0 50px rgba(255,0,0,0.2); }
          100% { box-shadow: inset 0 0 150px rgba(255,0,0,0.6); }
        }
      `}</style>
      
      <span className="mi" style={{ fontSize: 80, color: 'var(--neon-red)', marginBottom: 20 }}>alarm_on</span>
      <h1 style={{ color: 'var(--neon-red)', fontFamily: 'var(--font-heading)', fontSize: 40, letterSpacing: 4, margin: 0 }}>SYSTEM ALARM</h1>
      <p style={{ color: 'white', fontSize: 18, marginTop: 10, marginBottom: 40, letterSpacing: 2 }}>WAKE UP AND CONQUER.</p>
      
      <button onClick={dismissAlarm} style={{
        background: 'rgba(255,0,0,0.2)', border: '2px solid var(--neon-red)',
        color: 'var(--neon-red)', padding: '16px 40px', fontSize: 20, 
        fontFamily: 'var(--font-heading)', letterSpacing: 2, borderRadius: 12,
        cursor: 'pointer', boxShadow: '0 0 20px rgba(255,0,0,0.5)',
        textShadow: '0 0 10px rgba(255,0,0,0.8)'
      }}>
        DISMISS ALARM
      </button>
    </div>
  );
}

function AppContent() {
  const { loggedIn, tab, setTab, logout, authLoading } = useGame();
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  useEffect(() => {
      const checkUser = async () => {
          if (loggedIn) {
              try {
                  const dbKey = auth.currentUser ? auth.currentUser.uid : localStorage.getItem("hunterName")?.toLowerCase();
                  if (!dbKey) {
                      setNeedsOnboarding(false);
                      return;
                  }
                  const userRef = ref(db, "players/" + dbKey);
                  const userSnap = await get(userRef);
                  if (!userSnap.exists()) {
                      setNeedsOnboarding(true);
                  }
              } catch (error) {
                  console.error("ERROR checking user:", error);
              } finally {
                  setOnboardingChecked(true);
              }
          } else {
              setNeedsOnboarding(false);
              setOnboardingChecked(true);
          }
      };
      if (loggedIn) {
          checkUser();
      }
  }, [loggedIn]);

  // Show loading screen while Firebase auth initializes
  if (authLoading) {
    return (
      <div className="login-screen">
        <div className="login-logo">
          <div className="login-logo-ring" />
          <div className="login-logo-inner">
            <span className="mi">flash_on</span>
          </div>
        </div>
        <div className="login-title" style={{ fontSize: 18, marginTop: 24 }}>CONNECTING TO SYSTEM...</div>
        <div className="login-spinner" style={{ width: 28, height: 28, marginTop: 20 }} />
      </div>
    );
  }

  if (!loggedIn) return <LoginScreen />;

  if (!onboardingChecked) {
    return <div className="login-screen">Checking profile data...</div>;
  }

  if (needsOnboarding) {
    return <Onboarding onComplete={async () => {
      setNeedsOnboarding(false);
      try {
          const dbKey = auth.currentUser ? auth.currentUser.uid : localStorage.getItem("hunterName")?.toLowerCase();
          const userRef = ref(db, "players/" + dbKey);
          const userSnap = await get(userRef);
          if (userSnap.exists()) {
             await createDailyTasks(userSnap.val());
          }
      } catch (error) {
          console.error("ERROR assigning tasks:", error);
      }
    }} />;
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <h1>{titles[tab]}</h1>
        <button onClick={logout} style={{
          position: 'absolute', right: 14, background: 'none', border: 'none',
          cursor: 'pointer', padding: 4
        }}>
          <span className="mi" style={{ fontSize: 18, color: 'var(--text-muted)' }}>logout</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="app-content" key={tab}>
        {screens[tab]}
      </main>

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        {navItems.map((item, i) => (
          <button key={i} className={`nav-item ${tab === i ? 'active' : ''}`} onClick={() => setTab(i)}>
            <span className="mi">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Overlays */}
      <Popup />
      <LevelUpPopup />
      <AlertBanner />
      <AlarmOverlay />
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}
