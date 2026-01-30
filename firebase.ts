
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, onSnapshot, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyASaxpJ3wLPHXhtWES6sDp_SmJ6I0xpGlI",
  authDomain: "mamstered.firebaseapp.com",
  projectId: "mamstered",
  storageBucket: "mamstered.firebasestorage.app",
  messagingSenderId: "149381281690",
  appId: "1:149381281690:web:533708ee3665420c986c23"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export { 
  doc, setDoc, getDoc, collection, addDoc, query, where, onSnapshot, orderBy
};
