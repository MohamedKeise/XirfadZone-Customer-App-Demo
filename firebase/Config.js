// Import core Firebase modules
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBuPCpomhwgFhyq7BjUC2pZQLpZLkEPGWc",
  authDomain: "xirfadzone-app.firebaseapp.com",
  projectId: "xirfadzone-app",
  storageBucket: "xirfadzone-app.firebasestorage.app",
  messagingSenderId: "347404177895",
  appId: "1:347404177895:web:c4bc63d86b02dde233ed42",
  measurementId: "G-EWF98F9ECF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Utility function to generate sequential booking ID
export const generateBookingId = async () => {
  try {
    const q = query(collection(db, "bookings"), orderBy("bookingId", "desc"), limit(1));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      // No bookings exist, start with 1
      return 1;
    }
    
    const lastBooking = snapshot.docs[0].data();
    const lastBookingId = lastBooking.bookingId || 0;
    
    return lastBookingId + 1;
  } catch (error) {
    console.error("Error generating booking ID:", error);
    // Fallback: return current timestamp as booking ID
    return Date.now();
  }
};

// Export for use in screens
export { auth, db, storage };
