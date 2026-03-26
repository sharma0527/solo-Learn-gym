import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
  signInWithPopup
} from "firebase/auth";
import { getDatabase } from "firebase/database";
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

const firebaseConfig = {
  apiKey: "AIzaSyDZ3c9igX867lBreGZKHfILTUEMQS0r_V4",
  authDomain: "solo-learn-2cecc.firebaseapp.com",
  projectId: "solo-learn-2cecc",
  storageBucket: "solo-learn-2cecc.firebasestorage.app",
  messagingSenderId: "287982361978",
  appId: "1:287982361978:web:solo-learn-web-app",
  databaseURL: "https://solo-learn-2cecc-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
export const rtdb = getDatabase(app);
export const auth = getAuth(app);

// Persist login (IMPORTANT)
setPersistence(auth, browserLocalPersistence)
  .then(() => console.log('✅ Auth persistence set to LOCAL'))
  .catch(err => console.error('❌ Persistence error:', err));

const isNative = Capacitor.isNativePlatform();

// ✅ UNIVERSAL GOOGLE LOGIN FUNCTION
// 💡 TIP: Get your Web Client ID from Firebase Console > Authentication > Sign-in Method > Google
const WEB_CLIENT_ID = "287982361978-7055855449751887135.apps.googleusercontent.com"; 

export async function googleLogin() {
  try {
    if (isNative) {
      // 📱 ANDROID (CAPACITOR)
      const options = {};
      if (WEB_CLIENT_ID && WEB_CLIENT_ID !== "PASTE_YOUR_WEB_CLIENT_ID_HERE") {
        options.webClientId = WEB_CLIENT_ID;
      }

      const result = await FirebaseAuthentication.signInWithGoogle(options);
      return {
        uid: result.user.uid,
        email: result.user.email,
        name: result.user.displayName,
        photo: result.user.photoUrl
      };
    } else {
      // 🌐 WEB (BROWSER)
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return {
        uid: result.user.uid,
        email: result.user.email,
        name: result.user.displayName,
        photo: result.user.photoURL
      };
    }
  } catch (error) {
    console.error("AUTH ERROR:", error);
    throw error;
  }
}

export default app;
