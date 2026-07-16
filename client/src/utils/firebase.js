import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

import { signInWithPopup } from "firebase/auth";

// web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_APP_FIREBASE_API_KEY,
  authDomain: "learnwithai-4f481.firebaseapp.com",
  projectId: "learnwithai-4f481",
  storageBucket: "learnwithai-4f481.firebasestorage.app",
  messagingSenderId: "560353779047",
  appId: "1:560353779047:web:f46fdfc373b34dd8e8a3c2",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };
