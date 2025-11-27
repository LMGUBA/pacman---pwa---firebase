// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, limit, onSnapshot } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCFQSRuuFrxDPoWyqk-UWyUFM6ZlBHKG8Q",
  authDomain: "guere211291.firebaseapp.com",
  projectId: "guere211291",
  storageBucket: "guere211291.firebasestorage.app",
  messagingSenderId: "44253735822",
  appId: "1:44253735822:web:46898d27056750f2fe52df"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Export Firestore instance and functions
export { db, collection, addDoc, getDocs, query, orderBy, limit, onSnapshot };
