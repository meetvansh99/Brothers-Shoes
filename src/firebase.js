// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth"; // <--- YE LINE ADD KI

const firebaseConfig = {
  // ... (Tera purana config waisa hi rahega) ...
  apiKey: "AIzaSyBjmWYIbjaebnfg6_1WpReQvYb_b52sgAI",
  authDomain: "brothers-shoes-6a6d6.firebaseapp.com",
  projectId: "brothers-shoes-6a6d6",
  storageBucket: "brothers-shoes-6a6d6.firebasestorage.app",
  messagingSenderId: "592298451799",
  appId: "1:592298451799:web:9a591d9647db4da267d412"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app); // <--- YE EXPORT KARNA ZARURI HAI