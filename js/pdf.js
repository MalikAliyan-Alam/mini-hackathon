/**
 * PDF Generation Module
 * Requires: jsPDF and jsPDF-AutoTable
 */

/**
 * Generates and downloads a Prescription PDF
 * @param {Object} prescription - Prescription data from Firestore
 * @param {Object} patient - Patient data
 * @param {Object} clinic - Clinic branding data
 */
export function generatePrescriptionPDF(prescription, patient, clinic = { name: "MediCare Clinic", address: "Lahore, Pakistan", phone: "+92 300 0000000" }) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // 1. Header (Clinic Branding)
    doc.setFontSize(22);
    doc.setTextColor(0, 123, 255); // Primary Blue
    doc.text(clinic.name.toUpperCase(), 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`${clinic.address} | Phone: ${clinic.phone}`, 14, 26);
    doc.line(14, 30, 196, 30); // Horizontal line

    // 2. Patient & Prescription Info
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("PRESCRIPTION", 14, 40);
    
    doc.setFontSize(10);
    doc.text(`Patient: ${patient.name}`, 14, 48);
    doc.text(`Age/Gender: ${patient.age} / ${patient.gender}`, 14, 54);
    doc.text(`Date: ${new Date(prescription.createdAt?.seconds * 1000).toLocaleDateString()}`, 150, 48);
    doc.text(`MR#: ${patient.id.substring(0, 8)}`, 150, 54);

    // 3. Diagnosis
    doc.setFillColor(248, 249, 250);
    doc.rect(14, 60, 182, 10, 'F');
    doc.setFont(undefined, 'bold');
    doc.text(`Diagnosis: ${prescription.diagnosis}`, 18, 66);
    doc.setFont(undefined, 'normal');

    // 4. Rx Symbol & Medicine Table
    doc.setFontSize(18);
    doc.text("Rx", 14, 80);

    const tableData = prescription.medicines.map(m => [
        m.name,
        m.dosage,
        m.frequency,
        m.duration,
        m.instructions
    ]);

    doc.autoTable({
        startY: 85,
        head: [['Medicine', 'Dosage', 'Frequency', 'Duration', 'Instructions']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillStyle: [0, 86, 179] } // Dark blue
    });

    // 5. Advice & Follow-up
    const finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text("Advice / Instructions:", 14, finalY);
    doc.setFont(undefined, 'normal');
    doc.text(prescription.advice || "No specific advice provided.", 14, finalY + 6, { maxWidth: 180 });

    if(prescription.followUpDate) {
        doc.text(`Follow-up Date: ${prescription.followUpDate}`, 14, finalY + 20);
    }

    // 6. Signature Area
    const pageHeight = doc.internal.pageSize.height;
    doc.line(140, pageHeight - 30, 190, pageHeight - 30);
    doc.setFont(undefined, 'bold');
    doc.text(prescription.doctorName, 140, pageHeight - 24);
    doc.setFont(undefined, 'normal');
    doc.text("Authorized Signature", 140, pageHeight - 19);

    // Save PDF
    doc.save(`Prescription_${patient.name}_${Date.now()}.pdf`);
}