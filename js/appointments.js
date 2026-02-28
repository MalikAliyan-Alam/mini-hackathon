import { db } from './firebase.js';
import { 
    collection, addDoc, getDocs, doc, 
    updateDoc, deleteDoc, query, where, orderBy, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const APPT_COL = "appointments";

export async function createAppointment(data) {
    return await addDoc(collection(db, APPT_COL), {
        ...data,
        createdAt: serverTimestamp()
    });
}

export async function getAppointmentsByDate(dateStr) {
    const q = query(collection(db, APPT_COL), where("date", "==", dateStr), orderBy("time"));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ appointmentId: doc.id, ...doc.data() }));
}

export async function getTodayAppointments(doctorId = null) {
    const today = new Date().toISOString().split('T')[0];
    let q = query(collection(db, APPT_COL), where("date", "==", today));
    
    if (doctorId) {
        q = query(collection(db, APPT_COL), where("date", "==", today), where("doctorId", "==", doctorId));
    }
    
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ appointmentId: doc.id, ...doc.data() }));
}

export async function updateAppointmentStatus(id, status) {
    const docRef = doc(db, APPT_COL, id);
    return await updateDoc(docRef, { status });
}

export async function deleteAppointment(id) {
    return await deleteDoc(doc(db, APPT_COL, id));
}