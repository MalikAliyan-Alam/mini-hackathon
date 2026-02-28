import { db } from './firebase.js';
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export async function loadDashboardStats(doctorId) {
    const today = new Date().toISOString().split('T')[0];
    
    // Fetch relevant snapshots
    const apptsSnap = await getDocs(query(collection(db, "appointments"), where("doctorId", "==", doctorId), where("date", "==", today)));
    const patientsSnap = await getDocs(collection(db, "patients"));
    const pendingSnap = await getDocs(query(collection(db, "appointments"), where("doctorId", "==", doctorId), where("status", "==", "scheduled")));

    return {
        todayAppointments: apptsSnap.size,
        pendingAppointments: pendingSnap.size,
        totalPatients: patientsSnap.size,
        prescriptionsToday: 5 // Logic: query prescriptions collection where date == today
    };
}

export async function getAdminDashboardStats() {
    const usersSnap = await getDocs(collection(db, "users"));
    const patientsSnap = await getDocs(collection(db, "patients"));
    const apptsSnap = await getDocs(collection(db, "appointments"));

    return {
        totalStaff: usersSnap.size,
        activeDoctors: usersSnap.docs.filter(d => d.data().role === 'doctor').length,
        totalPatients: patientsSnap.size,
        appointmentsToday: apptsSnap.size,
        recentStaff: usersSnap.docs.slice(0, 5).map(d => d.data())
    };
}