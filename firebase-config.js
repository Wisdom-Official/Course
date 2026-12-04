import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDOaYSUoAOR-pETESolwIU0uySlUEVXm7o",
  authDomain: "ourse-1f135.firebaseapp.com",
  projectId: "ourse-1f135",
  storageBucket: "ourse-1f135.firebasestorage.app",
  messagingSenderId: "523709358157",
  appId: "1:523709358157:web:07a7507f8dda1c47287c04"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { app, db };
