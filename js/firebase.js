import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

/**
 * FIREBASE CONFIGURATION
 * TODO: Replace with your actual project credentials from Firebase Console
 */
const firebaseConfig = {
  apiKey: "AIzaSyB1OoXoBqyukw65OLaP78CQxqdTibUX458",
  authDomain: "medical-care-fef68.firebaseapp.com",
  projectId: "medical-care-fef68",
  storageBucket: "medical-care-fef68.firebasestorage.app",
  messagingSenderId: "146863740263",
  appId: "1:146863740263:web:b0b0f4730e242e6dea0bc2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Services
export const auth = getAuth(app);
export const db = getFirestore(app);

/*
 * FIRESTORE SECURITY RULES (deploy via Firebase Console):
 *
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *     match /users/{userId} {
 *       allow read, write: if request.auth.uid == userId
 *                          || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
 *     }
 *     match /patients/{patientId} {
 *       allow read, write: if request.auth != null
 *                          && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'doctor', 'receptionist'];
 *     }
 *     match /appointments/{appointmentId} {
 *       allow read, write: if request.auth != null;
 *     }
 *     match /prescriptions/{prescriptionId} {
 *       allow read: if request.auth != null;
 *       allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'doctor'];
 *     }
 *     match /diagnosisLogs/{logId} {
 *       allow read: if request.auth != null;
 *       allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'doctor';
 *     }
 *   }
 * }
 */