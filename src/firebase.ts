import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc, getDocFromServer } from 'firebase/firestore';

// This will be populated once you accept the Firebase terms
let firebaseConfig: any = {};
try {
  // @ts-ignore
  firebaseConfig = await import('./firebase-applet-config.json').then(m => m.default);
} catch (e) {
  console.warn('Firebase config not found. Please complete the Firebase setup in the UI.');
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig?.firestoreDatabaseId);
export const auth = getAuth();
export const googleProvider = new GoogleAuthProvider();

export const signIn = () => signInWithPopup(auth, googleProvider);

export async function testConnection() {
  if (!firebaseConfig?.projectId) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
}
