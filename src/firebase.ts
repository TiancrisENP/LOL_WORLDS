import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore/lite'

function env(name: keyof ImportMetaEnv) {
  return String(import.meta.env[name] ?? '')
    .trim()
    .replace(/^["']|["']$/g, '')
}

export function isFirebaseConfigured() {
  const key = env('VITE_FIREBASE_API_KEY')
  const project = env('VITE_FIREBASE_PROJECT_ID')
  return key.startsWith('AIza') && project.length > 0
}

let app: FirebaseApp | null = null
let auth: Auth | null = null
let db: Firestore | null = null

export function getFirebase(): { app: FirebaseApp | null; auth: Auth | null; db: Firestore | null } {
  if (!isFirebaseConfigured()) return { app: null, auth: null, db: null }
  if (!app) {
    app = initializeApp({
      apiKey: env('VITE_FIREBASE_API_KEY'),
      authDomain: env('VITE_FIREBASE_AUTH_DOMAIN'),
      projectId: env('VITE_FIREBASE_PROJECT_ID'),
      storageBucket: env('VITE_FIREBASE_STORAGE_BUCKET'),
      messagingSenderId: env('VITE_FIREBASE_MESSAGING_SENDER_ID'),
      appId: env('VITE_FIREBASE_APP_ID'),
    })
    try {
      auth = initializeAuth(app, {
        persistence: [indexedDBLocalPersistence, browserLocalPersistence],
        popupRedirectResolver: browserPopupRedirectResolver,
      })
    } catch {
      auth = getAuth(app)
    }
    db = getFirestore(app)
  }
  return { app, auth, db }
}
