import { useState } from "react";
import { rtdb as db, auth } from "./firebase";
import { ref, set } from "firebase/database";

export default function Onboarding({ onComplete }) {
  const [data, setData] = useState({
    name: "",
    hunterName: "",
    gender: "Male",
    height: "",
    weight: "",
    age: ""
  });

  const handleSubmit = async () => {
    const user = auth.currentUser;
    if (!user) {
        alert("Not authenticated!");
        return;
    }

    try {
        const playerData = {
          ...data,
          level: 0,
          xp: 0,
          coins: 50,
          streak: 0,
          stats: { str: 5, int: 5, agi: 5, vit: 5, discipline: 5 }
        };
        await set(ref(db, "players/" + user.uid), {
          userName: data.hunterName,
          hunterName: data.hunterName, // ❗ Must match orderByChild target Exactly
          player: playerData
        });

        // 🔥 Save locally for quick login
        localStorage.setItem("hunterName", data.hunterName);
        localStorage.setItem("userData", JSON.stringify({ userName: data.hunterName, player: playerData }));

        alert("Hunter Registered ✅");
        if (onComplete) onComplete();
    } catch (e) {
        console.error("Error saving profile", e);
        alert("Failed to save profile. See console.");
    }
  };

  return (
    <div className="login-screen" style={{ padding: 20 }}>
      <div className="login-logo" style={{ marginBottom: 20 }}>
        <div className="login-logo-ring" />
        <div className="login-logo-inner">
            <span className="mi">person</span>
        </div>
      </div>
      <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--neon-blue)', marginBottom: 20, textAlign: 'center' }}>SYSTEM ONBOARDING</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 15, width: '100%', maxWidth: 300 }}>
        <input 
            className="input-field" 
            placeholder="Your Real Name" 
            onChange={e => setData({...data, name: e.target.value})} 
            style={{ padding: 10, background: 'rgba(0,0,0,0.5)', border: '1px solid var(--neon-blue)', color: 'white', borderRadius: 4 }}
        />
        <input 
            className="input-field" 
            placeholder="Hunter Name (Display Name)" 
            onChange={e => setData({...data, hunterName: e.target.value})} 
            style={{ padding: 10, background: 'rgba(0,0,0,0.5)', border: '1px solid var(--neon-blue)', color: 'white', borderRadius: 4 }}
        />
        <select 
            className="input-field" 
            onChange={e => setData({...data, gender: e.target.value})}
            style={{ padding: 10, background: 'rgba(0,0,0,0.5)', border: '1px solid var(--neon-blue)', color: 'white', borderRadius: 4 }}
        >
            <option>Male</option>
            <option>Female</option>
        </select>
        <input 
            className="input-field" 
            placeholder="Height (cm)" 
            type="number"
            onChange={e => setData({...data, height: e.target.value})} 
            style={{ padding: 10, background: 'rgba(0,0,0,0.5)', border: '1px solid var(--neon-blue)', color: 'white', borderRadius: 4 }}
        />
        <input 
            className="input-field" 
            placeholder="Weight (kg)" 
            type="number"
            onChange={e => setData({...data, weight: e.target.value})} 
            style={{ padding: 10, background: 'rgba(0,0,0,0.5)', border: '1px solid var(--neon-blue)', color: 'white', borderRadius: 4 }}
        />
        <input 
            className="input-field" 
            placeholder="Age" 
            type="number"
            onChange={e => setData({...data, age: e.target.value})} 
            style={{ padding: 10, background: 'rgba(0,0,0,0.5)', border: '1px solid var(--neon-blue)', color: 'white', borderRadius: 4 }}
        />
        <button 
            className="btn-primary" 
            onClick={handleSubmit}
            style={{ marginTop: 10, padding: 12, background: 'var(--neon-blue)', color: '#000', fontWeight: 'bold', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
            Enter System
        </button>
      </div>
    </div>
  );
}
