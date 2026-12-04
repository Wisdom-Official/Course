import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const STARTER_VIDEO_URL = "https://wisdom-official.github.io/course/courseorg/optional/cls001/first.mp4";

export function showToast(message, duration = 3500) {
  let toast = document.getElementById("global-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "global-toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}

export function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function formatMalayalamDate(ts) {
  if (!ts) return "ലഭ്യമല്ല";
  try {
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    return date.toLocaleString("ml-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "ലഭ്യമല്ല";
  }
}

/**
 * Find an enrollment record by Email or Phone
 */
export async function findEnrollmentByIdentifier(identifier) {
  const clean = String(identifier || "").trim();
  if (!clean) return null;

  const enrollmentsRef = collection(db, "enrollments");
  const isEmail = clean.includes("@");

  if (isEmail) {
    const q = query(enrollmentsRef, where("emailLower", "==", normalizeEmail(clean)));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const d = snap.docs[0];
      return { id: d.id, ...d.data() };
    }
  } else {
    const normPhone = normalizePhone(clean);
    if (normPhone.length >= 7) {
      const q = query(enrollmentsRef, where("phoneNormalized", "==", normPhone));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const d = snap.docs[0];
        return { id: d.id, ...d.data() };
      }
    }
    const qRaw = query(enrollmentsRef, where("phone", "==", clean));
    const snapRaw = await getDocs(qRaw);
    if (!snapRaw.empty) {
      const d = snapRaw.docs[0];
      return { id: d.id, ...d.data() };
    }
  }

  return null;
}

/**
 * Fetch lightweight lesson metadata ONLY (no videoUrl loaded into players yet)
 */
export async function fetchLessonsMetadata() {
  const lessonsRef = collection(db, "lessons");
  const q = query(lessonsRef, orderBy("order", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      order: Number(data.order) || 1,
      title: data.title || "പേരിടാത്ത ലെസൺ",
      duration: data.duration || "15 മിനിറ്റ്",
      hasQuiz: Boolean(data.hasQuiz)
    };
  });
}

/**
 * Fetch full single lesson details on demand (lazy load videoUrl & description)
 */
export async function fetchLessonDetailById(lessonId) {
  const ref = doc(db, "lessons", lessonId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Lazy-load quiz for a specific lesson ONLY after lesson completion
 */
export async function fetchQuizForLesson(lessonId) {
  const directRef = doc(db, "quizzes", `quiz_${lessonId}`);
  const directSnap = await getDoc(directRef);
  if (directSnap.exists()) {
    return { id: directSnap.id, ...directSnap.data() };
  }

  const q = query(collection(db, "quizzes"), where("lessonId", "==", lessonId));
  const snap = await getDocs(q);
  if (!snap.empty) {
    const d = snap.docs[0];
    return { id: d.id, ...d.data() };
  }
  return null;
}

/**
 * Compress image files using HTML5 Canvas to stay well below Firestore's 1MB limit
 */
export function compressImageToDataURL(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(compressedDataUrl);
      };
      img.onerror = () => reject(new Error("ചിത്രം പ്രോസസ്സ് ചെയ്യാൻ സാധിച്ചില്ല."));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error("ഫയൽ വായിക്കാൻ സാധിച്ചില്ല."));
    reader.readAsDataURL(file);
  });
}

/**
 * Read non-image document (e.g. PDF) safely with size verification (< 700 KB)
 */
export function readDocumentFileSafe(file, maxBytes = 700 * 1024) {
  return new Promise((resolve, reject) => {
    if (file.size > maxBytes) {
      reject(new Error("ഫയൽ വലുപ്പം 700 KB-യിൽ താഴെയായിരിക്കണം."));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error("ഡോക്യുമെന്റ് വായിക്കാൻ സാധിച്ചില്ല."));
    reader.readAsDataURL(file);
  });
}

export {
  db,
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
};
