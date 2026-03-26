import { rtdb as db, auth } from "./firebase";
import { ref, set, update, increment } from "firebase/database";
import { generateTasks } from "./generateTasks";

export async function createDailyTasks(userData) {
  const user = auth.currentUser;
  if (!user) return;

  const tasks = generateTasks(userData);

  await set(ref(db, "daily_tasks/" + user.uid), {
    date: new Date().toDateString(),
    tasks
  });
}

// Penalty System
export function checkPenalty(tasks) {
  // Simple frontend check for incomplete (where we just check some conditions)
  // Assuming 'completed' should reach 'target', although here checking if completed < 1 is from prompt
  const incomplete = tasks.some(t => {
      // Prompt explicitly said:
      return t.completed < 1;
  });

  if (incomplete) {
    alert("⚠️ PENALTY: You failed today's quest!");
  }
}

// Real Notification
export function scheduleNotification() {
    setTimeout(() => {
      alert("Complete your tasks or penalty will be applied!");
    }, 5000);
}

// XP System

export async function addXP() {
  const user = auth.currentUser;
  if (!user) return;

  await update(ref(db, "players/" + user.uid), {
    xp: increment(50)
  });
}
