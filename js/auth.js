import { auth, db } from './firebase.js';
import { 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged ,
    createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { showToast } from './utils.js';


/**
 * Register a new Clinic Admin
 */
export async function registerClinicAdmin(email, password, profileData) {
    try {
        // 1. Create User in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 2. Create User Document in Firestore
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            name: profileData.name,
            clinicName: profileData.clinicName,
            role: 'admin', // First user is always admin
            isActive: true,
            createdAt: serverTimestamp()
        });

        // 3. Set Session Storage
        sessionStorage.setItem('userRole', 'admin');
        sessionStorage.setItem('userName', profileData.name);

        return user;
    } catch (error) {
        let message = "Registration failed.";
        if (error.code === 'auth/email-already-in-use') message = "Email already registered.";
        if (error.code === 'auth/weak-password') message = "Password should be at least 6 characters.";
        throw new Error(message);
    }
}
/**
 * LOGIN: Authenticate with Firebase, fetch user doc, redirect by role
 */
export async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Fetch User Role from Firestore
        const userDoc = await getDoc(doc(db, "users", user.uid));
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            sessionStorage.setItem('userRole', userData.role);
            sessionStorage.setItem('userName', userData.name);
            
            // Redirect based on role
            const redirects = {
                admin: 'admin-dashboard.html',
                doctor: 'doctor-dashboard.html',
                receptionist: 'receptionist-dashboard.html',
                patient: 'patient-dashboard.html'
            };

            showToast(`Welcome back, ${userData.name}!`, 'success');
            window.location.href = redirects[userData.role] || 'index.html';
        } else {
            throw new Error("User record not found in database.");
        }
    } catch (error) {
        throw error;
    }
}

/**
 * ROLE CHECK: Verify role on protected pages
 * @param {Array} allowedRoles - Array of roles allowed to view the page
 */
export async function checkUserRole(allowedRoles = []) {
    return new Promise((resolve) => {
        onAuthStateChanged(auth, async (user) => {
            if (!user) {
                window.location.href = 'index.html';
                return;
            }

            // Get role from session or fetch if missing
            let role = sessionStorage.getItem('userRole');
            if (!role) {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                role = userDoc.data()?.role;
                sessionStorage.setItem('userRole', role);
                sessionStorage.setItem('userName', userDoc.data()?.name);
            }

            if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
                showToast("Unauthorized access.", "error");
                window.location.href = 'index.html';
            } else {
                resolve(user);
            }
        });
    });
}

/**
 * GET CURRENT USER: Returns user details from session/auth
 */
export async function getCurrentUser() {
    return new Promise((resolve) => {
        const user = auth.currentUser;
        if (user) {
            resolve({
                uid: user.uid,
                email: user.email,
                name: sessionStorage.getItem('userName'),
                role: sessionStorage.getItem('userRole')
            });
        } else {
            onAuthStateChanged(auth, (user) => {
                if (user) {
                    resolve({
                        uid: user.uid,
                        email: user.email,
                        name: sessionStorage.getItem('userName'),
                        role: sessionStorage.getItem('userRole')
                    });
                } else {
                    resolve(null);
                }
            });
        }
    });
}

/**
 * LOGOUT: Sign out and clear session
 */
export async function logoutUser() {
    try {
        await signOut(auth);
        sessionStorage.clear();
        window.location.href = 'index.html';
    } catch (error) {
        showToast("Error logging out", "error");
    }
}