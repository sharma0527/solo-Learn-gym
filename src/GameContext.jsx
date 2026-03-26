import { createContext, useContext, useReducer, useCallback, useEffect, useState } from 'react';
import { auth, rtdb as db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { ref, get, set, query, orderByChild, equalTo } from 'firebase/database';
import { generateTasks, generateDietPlan } from './generateTasks';

// ── Default Data ──
const defaultQuests = [
  { id: 'pushups', title: 'PUSHUPS', desc: 'Complete 20 pushups', icon: 'fitness_center', target: 20, unit: 'reps', xp: 25, coins: 10, stat: 'str', current: 0, done: false },
  { id: 'squats', title: 'SQUATS', desc: 'Complete 30 squats', icon: 'directions_walk', target: 30, unit: 'reps', xp: 25, coins: 10, stat: 'str', current: 0, done: false },
  { id: 'running', title: 'RUNNING', desc: 'Run 2 kilometers', icon: 'directions_run', target: 2, unit: 'km', xp: 30, coins: 15, stat: 'agi', current: 0, done: false },
  { id: 'study', title: 'STUDY', desc: 'Study for 2 hours', icon: 'menu_book', target: 2, unit: 'hrs', xp: 30, coins: 15, stat: 'int', current: 0, done: false },
  { id: 'water', title: 'HYDRATION', desc: 'Drink 8 glasses of water', icon: 'water_drop', target: 8, unit: 'glasses', xp: 15, coins: 5, stat: 'vit', current: 0, done: false },
  { id: 'sleep', title: 'SLEEP', desc: 'Get 8 hours of sleep', icon: 'bedtime', target: 8, unit: 'hrs', xp: 20, coins: 10, stat: 'vit', current: 0, done: false },
  { id: 'meditation', title: 'MEDITATION', desc: 'Meditate for 15 minutes', icon: 'self_improvement', target: 15, unit: 'min', xp: 20, coins: 10, stat: 'discipline', current: 0, done: false },
];

const defaultRewards = [
  { id: 'title_warrior', name: 'WARRIOR', desc: 'Earned by reaching Level 5', type: 'title', cost: 50, icon: 'shield', lvl: 5, owned: false },
  { id: 'title_knight', name: 'KNIGHT', desc: 'A true knight of discipline', type: 'title', cost: 100, icon: 'security', lvl: 10, owned: false },
  { id: 'title_master', name: 'MASTER', desc: 'Mastery over body and mind', type: 'title', cost: 200, icon: 'workspace_premium', lvl: 20, owned: false },
  { id: 'title_shadow', name: 'SHADOW MONARCH', desc: 'The ultimate title', type: 'title', cost: 500, icon: 'auto_awesome', lvl: 50, owned: false },
  { id: 'sticker_fire', name: '🔥 FLAME', desc: 'For the burning spirit', type: 'sticker', cost: 30, icon: 'local_fire_department', lvl: 0, owned: false },
  { id: 'sticker_lightning', name: '⚡ LIGHTNING', desc: 'Speed and power', type: 'sticker', cost: 30, icon: 'flash_on', lvl: 0, owned: false },
  { id: 'sticker_sword', name: '⚔️ BLADE', desc: 'Sharp as your discipline', type: 'sticker', cost: 45, icon: 'gavel', lvl: 5, owned: false },
  { id: 'sticker_crown', name: '👑 CROWN', desc: 'Rule your quests', type: 'sticker', cost: 75, icon: 'emoji_events', lvl: 15, owned: false },
  { id: 'filter_neon', name: 'NEON GLOW', desc: 'Neon blue filter overlay', type: 'filter', cost: 60, icon: 'filter', lvl: 0, owned: false },
  { id: 'filter_shadow', name: 'SHADOW AURA', desc: 'Dark purple shadow effect', type: 'filter', cost: 80, icon: 'blur_on', lvl: 10, owned: false },
  { id: 'filter_gold', name: 'GOLDEN HOUR', desc: 'Legendary gold overlay', type: 'filter', cost: 120, icon: 'wb_sunny', lvl: 25, owned: false },
];

function getTitle(level) {
  if (level < 5) return "Beginner";
  if (level < 10) return "Rising Hunter";
  if (level < 20) return "Shadow Warrior";
  if (level < 30) return "Elite Hunter";
  return "Monarch";
}
function getRank(level) {
  if (level < 5) return "E-RANK";
  if (level < 10) return "D-RANK";
  if (level < 20) return "C-RANK";
  if (level < 30) return "B-RANK";
  if (level < 50) return "A-RANK";
  return "S-RANK";
}
function ts() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
}

// Send browser notification
function sendBrowserNotification(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/favicon.svg', badge: '/favicon.svg' });
  }
}

// Play alert sound
function playAlertSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  } catch (e) { /* silent fail */ }
}

const initialState = {
  player: { name: 'PLAYER', hunterName: 'Unknown', xp: 0, coins: 50, streak: 0, stats: { str: 5, int: 5, agi: 5, vit: 5, discipline: 5 }, age: "", height: "", weight: "", gender: "Male" },
  quests: JSON.parse(JSON.stringify(defaultQuests)),
  rewards: JSON.parse(JSON.stringify(defaultRewards)),
  messages: [
    { text: '📋 7 daily quests assigned. Complete them to earn XP.', type: 'info', icon: 'assignment', time: ts() },
    { text: '⚔️ SYSTEM ACTIVATED. Welcome, Player. Your daily quests await.', type: 'info', icon: 'terminal', time: ts() },
  ],
  tab: 0,
  popup: null,
  levelUp: null,
  alert: null,
  loggedIn: false,
  userName: '',
  firebaseUser: null, // Note: no longer used for Auth, keeping to avoid breaking saved data shape
  alarmTime: '', // Format: 'HH:MM'
  isAlarmTriggered: false,
  lastResetDate: new Date().toDateString(),
  dietPlan: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_FIREBASE_USER':
      return { ...state, firebaseUser: action.user };

    case 'LOGIN':
      return { 
        ...state, 
        loggedIn: true, 
        userName: action.name || 'Player', 
        player: { 
          ...state.player, 
          name: (action.name || 'Player').toUpperCase(),
          hunterName: action.hunterName || state.player.hunterName 
        } 
      };

    case 'LOAD_PLAYER_DATA': {
      // Check if it's a new day to automatically reset quests
      const today = new Date().toDateString();
      const needsReset = (action.data.lastResetDate || state.lastResetDate) !== today;
      
      const loadedQuests = needsReset ? generateTasks(action.data.player || state.player) : (action.data.quests || state.quests);
      const dietPlan = action.data.player ? generateDietPlan(action.data.player) : state.dietPlan;
      
      const msgs = [
        { text: '☁️ CLOUD DATA LOADED — Your progress has been synced.', type: 'info', icon: 'cloud_done', time: ts() },
        ...state.messages,
      ];
      if (needsReset) {
        msgs.unshift({ text: '🔄 NEW DAY DETECTED. Quests have been reset.', type: 'info', icon: 'refresh', time: ts() });
      }

      return {
        ...state,
        loggedIn: true,
        userName: action.data.userName || state.userName,
        player: { 
          ...action.data.player, 
          hunterName: action.data.player?.hunterName || action.data.userName || state.userName || 'Unknown' 
        },
        quests: loadedQuests,
        dietPlan: dietPlan,
        rewards: action.data.rewards || state.rewards,
        alarmTime: action.data.alarmTime || state.alarmTime,
        lastResetDate: today,
        messages: msgs,
        popup: needsReset ? { title: 'QUESTS RESET', message: 'A new day has dawned.\nQuests have been reset!', icon: 'refresh', color: 'var(--neon-blue)' } : null,
      };
    }

    case 'LOGOUT':
      localStorage.removeItem("hunterName");
      localStorage.removeItem("userData");
      return { ...initialState };

    case 'SET_TAB':
      return { ...state, tab: action.tab };

    case 'SET_ALARM':
      return { 
        ...state, 
        alarmTime: action.time,
        messages: [{ text: `⏰ SYSTEM ALARM SET for ${action.time}`, type: 'warning', icon: 'alarm', time: ts() }, ...state.messages],
        alert: { title: 'ALARM SET', message: `Wake-up alarm configured for ${action.time}`, icon: 'alarm' },
      };

    case 'TRIGGER_ALARM':
      if (state.isAlarmTriggered || !state.alarmTime) return state;
      sendBrowserNotification('⏰ ARISE, HUNTER!', 'Your System Alarm is ringing!');
      return { ...state, isAlarmTriggered: true, alarmTime: '' }; // Clear alarm after triggering

    case 'DISMISS_ALARM':
      return { 
        ...state, 
        isAlarmTriggered: false,
        messages: [{ text: `⏰ ALARM DISMISSED. Time to grind.`, type: 'info', icon: 'alarm_off', time: ts() }, ...state.messages]
      };

    case 'INCREMENT_QUEST': {
      const quests = state.quests.map(q => q.id === action.id ? { ...q } : q);
      const q = quests.find(x => x.id === action.id);
      if (!q || q.done) return state;
      q.current = Math.min(q.current + action.amount, q.target);
      if (q.current >= q.target && !q.done) {
        q.done = true; q.current = q.target;
        let newXp = state.player.xp + q.xp;
        let newCoins = state.player.coins + q.coins;
        const stats = { ...state.player.stats };
        if (stats[q.stat] !== undefined) stats[q.stat] += 1;
        const oldLevel = Math.floor(state.player.xp / 100);
        const newLevel = Math.floor(newXp / 100);
        const msgs = [
          { text: `✅ QUEST COMPLETE: "${q.title}" — +${q.xp} XP, +${q.coins} Coins`, type: 'reward', icon: 'check_circle', time: ts() },
          ...state.messages,
        ];
        let levelUp = null;
        if (newLevel > oldLevel) {
          msgs.unshift({ text: `🎉 LEVEL UP! You are now Level ${newLevel} — Rank: ${getRank(newLevel)}`, type: 'levelup', icon: 'arrow_upward', time: ts() });
          levelUp = { level: newLevel, rank: getRank(newLevel), title: getTitle(newLevel) };
          sendBrowserNotification('⚔️ LEVEL UP!', `You reached Level ${newLevel} — ${getRank(newLevel)}`);
          playAlertSound();
        }
        sendBrowserNotification('✅ Quest Complete', `"${q.title}" +${q.xp} XP`);
        const allDone = quests.every(x => x.done);
        if (allDone) {
          newXp += 50; newCoins += 25; stats.discipline += 1;
          msgs.unshift({ text: `🏆 ALL DAILY QUESTS COMPLETED! Bonus +50 XP, +25 Coins. Streak: ${state.player.streak + 1} days!`, type: 'reward', icon: 'emoji_events', time: ts() });
          sendBrowserNotification('🏆 ALL QUESTS COMPLETE!', `Streak: ${state.player.streak + 1} days!`);
        }
        return {
          ...state, quests,
          player: { ...state.player, xp: newXp, coins: newCoins, stats, streak: allDone ? state.player.streak + 1 : state.player.streak },
          messages: msgs,
          levelUp: levelUp,
          popup: levelUp ? null : { title: 'QUEST COMPLETE', message: `"${q.title}"\n+${q.xp} XP  •  +${q.coins} Coins`, icon: 'check_circle', color: 'var(--neon-green)' },
          dietPlan: state.dietPlan
        };
      }
      return { ...state, quests };
    }

    case 'RESET_QUESTS':
      return {
        ...state,
        quests: JSON.parse(JSON.stringify(defaultQuests)),
        lastResetDate: new Date().toDateString(),
        messages: [{ text: '🔄 Daily quests have been reset. A new day, a new challenge!', type: 'info', icon: 'refresh', time: ts() }, ...state.messages],
        popup: { title: 'QUESTS RESET', message: 'Daily quests have been reset.\nTime to grind!', icon: 'refresh', color: 'var(--neon-blue)' },
      };

    case 'PURCHASE_REWARD': {
      const rewards = state.rewards.map(r => r.id === action.id ? { ...r } : r);
      const r = rewards.find(x => x.id === action.id);
      const level = Math.floor(state.player.xp / 100);
      if (!r || r.owned) return state;
      if (state.player.coins < r.cost)
        return { ...state, popup: { title: 'SYSTEM WARNING', message: `Need ${r.cost} coins.\nYou have: ${state.player.coins}`, icon: 'warning_amber', color: 'var(--neon-orange)' } };
      if (level < r.lvl)
        return { ...state, popup: { title: 'SYSTEM WARNING', message: `Level ${r.lvl} required.\nCurrent level: ${level}`, icon: 'lock', color: 'var(--neon-orange)' } };
      r.owned = true;
      return {
        ...state, rewards,
        player: { ...state.player, coins: state.player.coins - r.cost },
        messages: [{ text: `🎁 REWARD UNLOCKED: "${r.name}" — ${r.desc}`, type: 'reward', icon: 'card_giftcard', time: ts() }, ...state.messages],
        popup: { title: 'REWARD UNLOCKED', message: `"${r.name}" has been added\nto your collection.`, icon: 'card_giftcard', color: 'var(--neon-purple)' },
      };
    }

    case 'SEND_WARNING':
      playAlertSound();
      sendBrowserNotification('⚠️ System Warning', 'Incomplete quests detected!');
      return {
        ...state,
        messages: [{ text: '⚠️ WARNING: Incomplete quests detected. Failure to complete may result in stat penalties.', type: 'penalty', icon: 'warning', time: ts() }, ...state.messages],
        alert: { title: 'SYSTEM ALERT', message: 'Complete your quests before penalties apply!', icon: 'warning' },
      };

    case 'SEND_REMINDER':
      playAlertSound();
      sendBrowserNotification('📢 Quest Reminder', 'Complete your daily quests!');
      return {
        ...state,
        messages: [{ text: '📢 REMINDER: Complete your daily quests to earn XP and grow stronger.', type: 'info', icon: 'notifications_active', time: ts() }, ...state.messages],
        alert: { title: 'QUEST REMINDER', message: 'Complete your daily quests to earn XP!', icon: 'notifications_active' },
      };

    case 'AI_CALL':
      playAlertSound();
      sendBrowserNotification('📞 AI System Call', 'Wake up! Time to grind!');
      return {
        ...state,
        messages: [{ text: '📞 AI SYSTEM CALL: "Arise, Player! Your quests await. Do not let your potential go to waste."', type: 'warning', icon: 'phone_in_talk', time: ts() }, ...state.messages],
        alert: { title: '📞 AI SYSTEM CALL', message: '"Arise, Player! Your quests await.\nDo not let your potential go to waste."', icon: 'phone_in_talk' },
      };

    case 'CLOSE_POPUP': return { ...state, popup: null };
    case 'CLOSE_LEVELUP': return { ...state, levelUp: null };
    case 'CLOSE_ALERT': return { ...state, alert: null };
    case 'SHOW_POPUP': return { ...state, popup: action.popup };
    default: return state;
  }
}

const GameContext = createContext(null);

// ── Save player data to Realtime Database ──
async function saveToFirebase(uid, state) {
  if (!uid) return;
  try {
    const userRef = ref(db, 'players/' + uid);
    await set(userRef, {
      userName: state.userName,
      player: state.player,
      quests: state.quests,
      rewards: state.rewards,
      alarmTime: state.alarmTime || '',
      lastResetDate: state.lastResetDate || new Date().toDateString(),
      lastUpdated: new Date().toISOString(),
    });
    console.log('☁️ Data saved to Firebase (Realtime DB)');
  } catch (err) {
    console.error('❌ Firebase save error:', err);
  }
}

// ── Load player data from Realtime Database ──
async function loadFromFirebase(uid) {
  if (!uid) return null;
  try {
    const userRef = ref(db, 'players/' + uid);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      console.log('☁️ Data loaded from Firebase (Realtime DB)');
      return snapshot.val();
    }
    return null;
  } catch (err) {
    console.error('❌ Firebase load error:', err);
    return null;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [authLoading, setAuthLoading] = useState(true);
  const level = Math.floor(state.player.xp / 100);
  const xpInLevel = state.player.xp % 100;
  const title = getTitle(level);
  const rank = getRank(level);
  const completedCount = state.quests.filter(q => q.done).length;

  // ── Listen to Firebase Auth state (For Google Sign-In) ──
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        dispatch({ type: 'SET_FIREBASE_USER', user });
        const savedData = await loadFromFirebase(user.uid);
        if (savedData) {
          dispatch({ type: 'LOAD_PLAYER_DATA', data: savedData });
          localStorage.setItem("userData", JSON.stringify(savedData));
          if (savedData.player?.hunterName) localStorage.setItem("hunterName", savedData.player.hunterName);
        } else {
          // New Google User: Set loggedIn but use a placeholder to skip auto-save until onboarding
          dispatch({ 
            type: 'LOGIN', 
            name: user.displayName || user.email?.split('@')[0] || 'Player',
            hunterName: 'NEW_PLAYER_PENDING' 
          });
        }
      } else {
        // Check for local storage Hunter session if no Google user
        const localHunter = localStorage.getItem("hunterName");
        const localData = localStorage.getItem("userData");
        if (localHunter && localData && !state.loggedIn) {
            dispatch({ type: 'LOAD_PLAYER_DATA', data: JSON.parse(localData) });
        }
        dispatch({ type: 'SET_FIREBASE_USER', user: null });
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []); // Only run on mount to avoid loops when auth changes state

  // ── Auto-save to Realtime Database when game state changes ──
  useEffect(() => {
    if (state.loggedIn && state.userName) {
      // 🛡️ Guard: Don't auto-save if it's a new user who hasn't completed onboarding yet
      if (state.player.hunterName === 'NEW_PLAYER_PENDING' || state.player.hunterName === 'Unknown') return;

      const timeout = setTimeout(() => {
        // Save using Firebase UID (if Google) or just the profile name string (if Name login)
        const dbKey = state.firebaseUser ? state.firebaseUser.uid : state.userName.toLowerCase();
        saveToFirebase(dbKey, state);
      }, 2000); // ⏱️ Increased debounce to 2s for safety
      return () => clearTimeout(timeout);
    }
  }, [state.player, state.quests, state.rewards, state.alarmTime, state.lastResetDate, state.loggedIn, state.userName, state.firebaseUser]);

  // ── Background Interval (Alarm Trigger & Daily Reset) ──
  useEffect(() => {
    if (!state.loggedIn) return;

    const interval = setInterval(() => {
      const d = new Date();
      
      // 1. Check Daily Reset
      const today = d.toDateString();
      if (today !== state.lastResetDate) {
        dispatch({ type: 'RESET_QUESTS' });
      }

      // 2. Check Alarm
      if (state.alarmTime && !state.isAlarmTriggered) {
        const currentHHMM = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
        if (currentHHMM === state.alarmTime) {
          dispatch({ type: 'TRIGGER_ALARM' });
        }
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [state.loggedIn, state.alarmTime, state.isAlarmTriggered, state.lastResetDate]);

  const actions = {
    login: useCallback(async (hunterName, isSignUp = false) => {
      const hName = hunterName.trim();
      if (!hName) throw new Error('Hunter Name cannot be empty.');
      
      const playersRef = ref(db, 'players');
      const hunterQuery = query(playersRef, orderByChild('hunterName'), equalTo(hName));
      let snapshot = await get(hunterQuery);
      
      if (!snapshot.exists()) {
          const userQuery = query(playersRef, orderByChild('userName'), equalTo(hName));
          snapshot = await get(userQuery);
      }
      
      if (isSignUp) {
          if (snapshot.exists()) throw new Error(`Hunter "${hName}" already exists!`);
          dispatch({ type: 'LOGIN', hunterName: hName, name: hName });
          localStorage.setItem("hunterName", hName);
          return;
      }

      if (!snapshot.exists()) {
        throw new Error(`Hunter "${hName}" not found. Please Sign Up or Create Profile!`);
      }

      const results = snapshot.val();
      const firstUid = Object.keys(results)[0];
      const savedData = results[firstUid];
      
      // Ensure hunterName is populated from userName if missing
      if (savedData.player && !savedData.player.hunterName) {
          savedData.player.hunterName = savedData.userName || hName;
      }
      
      dispatch({ type: 'LOAD_PLAYER_DATA', data: savedData });
      localStorage.setItem("hunterName", hName);
      localStorage.setItem("userData", JSON.stringify(savedData));
    }, []),
    logout: useCallback(async () => {
      try {
        if (auth.currentUser) await signOut(auth);
      } catch (e) {
        console.error('Logout error:', e);
      }
      dispatch({ type: 'LOGOUT' });
    }, []),
    setTab: useCallback((tab) => dispatch({ type: 'SET_TAB', tab }), []),
    incrementQuest: useCallback((id, amount = 1) => dispatch({ type: 'INCREMENT_QUEST', id, amount }), []),
    resetQuests: useCallback(() => dispatch({ type: 'RESET_QUESTS' }), []),
    purchaseReward: useCallback((id) => dispatch({ type: 'PURCHASE_REWARD', id }), []),
    sendWarning: useCallback(() => dispatch({ type: 'SEND_WARNING' }), []),
    sendReminder: useCallback(() => dispatch({ type: 'SEND_REMINDER' }), []),
    aiCall: useCallback(() => dispatch({ type: 'AI_CALL' }), []),
    setAlarm: useCallback((time) => dispatch({ type: 'SET_ALARM', time }), []),
    dismissAlarm: useCallback(() => dispatch({ type: 'DISMISS_ALARM' }), []),
    closePopup: useCallback(() => dispatch({ type: 'CLOSE_POPUP' }), []),
    closeLevelUp: useCallback(() => dispatch({ type: 'CLOSE_LEVELUP' }), []),
    closeAlert: useCallback(() => dispatch({ type: 'CLOSE_ALERT' }), []),
    showPopup: useCallback((popup) => dispatch({ type: 'SHOW_POPUP', popup }), []),
  };

  return (
    <GameContext.Provider value={{ ...state, level, xpInLevel, title, rank, completedCount, authLoading, ...actions }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  return useContext(GameContext);
}

// Request notification permission on import
if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
  Notification.requestPermission();
}
