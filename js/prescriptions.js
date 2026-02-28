/**
 * Prescriptions Management Module
 */
import { db } from './firebase.js';
import { collection, addDoc, getDocs, query, where, serverTimestamp, orderBy } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { showToast, showLoader, hideLoader } from './utils.js';

/**
 * Save a new prescription to Firestore
 * @param {Object} data - Prescription details
 */
export async function savePrescription(data) {
    try {
        showLoader();
        const docRef = await addDoc(collection(db, "prescriptions"), {
            ...data,
            createdAt: serverTimestamp()
        });
        showToast("Prescription saved successfully!", "success");
        return docRef.id;
    } catch (error) {
        showToast("Failed to save prescription: " + error.message, "error");
        throw error;
    } finally {
        hideLoader();
    }
}

/**
 * Get all prescriptions for a specific patient
 */
export async function getPatientPrescriptions(patientId) {
    const q = query(
        collection(db, "prescriptions"), 
        where("patientId", "==", patientId),
        orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}