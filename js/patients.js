import { db } from './firebase.js';
import { 
    collection, addDoc, getDoc, getDocs, doc, 
    updateDoc, query, where, orderBy, limit, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { showToast } from './utils.js';

const PATIENTS_COL = "patients";

/**
 * Register a new patient
 */
export async function registerPatient(data) {
    try {
        const docRef = await addDoc(collection(db, PATIENTS_COL), {
            ...data,
            registeredAt: serverTimestamp(),
            isActive: true
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding patient:", error);
        throw error;
    }
}

/**
 * Search patients by name or phone (Client-side filtering for responsiveness)
 */
export async function searchPatients(searchQuery = "") {
    try {
        const q = query(collection(db, PATIENTS_COL), orderBy("name"));
        const snapshot = await getDocs(q);
        const patients = snapshot.docs.map(doc => ({ patientId: doc.id, ...doc.data() }));
        
        if (!searchQuery) return patients;
        
        const lowerQuery = searchQuery.toLowerCase();
        return patients.filter(p => 
            p.name.toLowerCase().includes(lowerQuery) || 
            p.phone.includes(searchQuery)
        );
    } catch (error) {
        showToast("Search failed", "error");
        return [];
    }
}

/**
 * Get single patient details
 */
export async function getPatientById(id) {
    const docRef = doc(db, PATIENTS_COL, id);
    const snap = await getDoc(docRef);
    return snap.exists() ? { patientId: snap.id, ...snap.data() } : null;
}

/**
 * Get 5 most recently registered patients
 */
export async function getRecentPatients(count = 5) {
    const q = query(collection(db, PATIENTS_COL), orderBy("registeredAt", "desc"), limit(count));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ patientId: doc.id, ...doc.data() }));
}

/**
 * Save Cloudinary URL to patient record
 */
export async function uploadPatientDocument(patientId, fileUrl, docType) {
    const docRef = doc(db, PATIENTS_COL, patientId);
    const snap = await getDoc(docRef);
    const existingDocs = snap.data().documents || [];
    
    await updateDoc(docRef, {
        documents: [...existingDocs, {
            url: fileUrl,
            type: docType,
            uploadedAt: new Date().toISOString()
        }]
    });
}