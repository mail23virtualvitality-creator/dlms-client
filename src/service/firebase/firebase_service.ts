// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCjv22i1LwrrrTdc6DSGeGUO-jBZ34LyQI",
  authDomain: "leavemanagementsystem-b3566.firebaseapp.com",
  projectId: "leavemanagementsystem-b3566",
  storageBucket: "leavemanagementsystem-b3566.firebasestorage.app",
  messagingSenderId: "655089952543",
  appId: "1:655089952543:web:908cc9fd846d20fdf4722a",
  measurementId: "G-YFH1KDYZS6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const firedb = getFirestore(app);