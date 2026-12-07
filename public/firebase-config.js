// Firebase Web App configuration for Firebase Hosting + Firebase AI Logic (Spark free tier).
export const firebaseConfig = {
  apiKey: "AIzaSyAUoSXFi2BRBQ01neZZzQCERleYJQlT98g",
  authDomain: "mindcare-lasha-9.firebaseapp.com",
  projectId: "mindcare-lasha-9",
  storageBucket: "mindcare-lasha-9.firebasestorage.app",
  messagingSenderId: "781429807794",
  appId: "1:781429807794:web:2a23234491a28a41ddc7ab",
  measurementId: "G-P0MLQWQ5GV"
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    !firebaseConfig.apiKey.startsWith("YOUR_") &&
    !firebaseConfig.projectId.startsWith("YOUR_")
  );
}
