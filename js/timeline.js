/**
 * Patient Medical Timeline Module
 * Aggregates appointments, prescriptions, and AI diagnosis logs
 */
import { db } from './firebase.js';
import { collection, query, where, getDocs, orderBy } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { formatDate } from './utils.js';

/**
 * Render a unified medical timeline for a patient
 * @param {string} patientId 
 * @param {string} containerId - DOM ID to render into
 */
export async function renderPatientTimeline(patientId, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    try {
        container.innerHTML = `<div class="text-center py-4"><div class="spinner-border text-primary spinner-border-sm"></div> Loading history...</div>`;

        // 1. Fetch from three collections in parallel
        const [apptsSnap, prescSnap, logsSnap] = await Promise.all([
            getDocs(query(collection(db, "appointments"), where("patientId", "==", patientId))),
            getDocs(query(collection(db, "prescriptions"), where("patientId", "==", patientId))),
            getDocs(query(collection(db, "diagnosisLogs"), where("patientId", "==", patientId)))
        ]);

        // 2. Normalize and merge records
        let timelineItems = [];

        apptsSnap.forEach(doc => {
            const data = doc.data();
            timelineItems.push({
                type: 'appointment',
                date: new Date(data.date),
                title: `Visit with ${data.doctorName}`,
                content: `Type: ${data.type} | Notes: ${data.notes || 'No notes'}`,
                badge: 'bg-primary',
                icon: 'bi-calendar-event'
            });
        });

        prescSnap.forEach(doc => {
            const data = doc.data();
            timelineItems.push({
                type: 'prescription',
                date: data.createdAt?.toDate() || new Date(),
                title: `Prescription issued by ${data.doctorName}`,
                content: `Diagnosis: ${data.diagnosis}. Medicines: ${data.medicines.length} prescribed.`,
                badge: 'bg-success',
                icon: 'bi-capsule'
            });
        });

        logsSnap.forEach(doc => {
            const data = doc.data();
            timelineItems.push({
                type: 'diagnosis',
                date: data.createdAt?.toDate() || new Date(),
                title: `AI Symptom Analysis`,
                content: `Risk Level: ${data.riskLevel} | Primary concern: ${data.possibleConditions[0]?.name}`,
                badge: 'bg-info',
                icon: 'bi-robot'
            });
        });

        // 3. Sort by date descending
        timelineItems.sort((a, b) => b.date - a.date);

        // 4. Render HTML
        if (timelineItems.length === 0) {
            container.innerHTML = `<p class="text-center text-muted py-4">No medical records found for this patient.</p>`;
            return;
        }

        container.innerHTML = `
            <div class="timeline">
                ${timelineItems.map(item => `
                    <div class="timeline-item ${item.type}">
                        <div class="timeline-dot"></div>
                        <div class="timeline-content shadow-sm">
                            <div class="d-flex justify-content-between align-items-start mb-2">
                                <span class="badge ${item.badge} uppercase extra-small">
                                    <i class="bi ${item.icon} me-1"></i> ${item.type}
                                </span>
                                <small class="text-muted fw-bold">${formatDate(item.date)}</small>
                            </div>
                            <h6 class="fw-bold mb-1">${item.title}</h6>
                            <p class="mb-0 text-muted small">${item.content}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

    } catch (error) {
        console.error("Timeline error:", error);
        container.innerHTML = `<div class="alert alert-danger">Error loading medical history.</div>`;
    }
}