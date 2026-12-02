import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
  linkWithPopup,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type AuthError,
  type User,
} from 'firebase/auth'
import { careerFromRuns, syncCareer } from './career'
import { isCloudBlocked, subscribeCloudBlocked } from './cloudError'
import { loadHall } from './clubStorage'
import { getFirebase, isFirebaseConfigured } from './firebase'
import type { CareerStats, RunRecord } from './types'

type AuthCtx = {
  configured: boolean
  ready: boolean
  user: User | null
  career: CareerStats
  runs: RunRecord[]
  error: string | null
  cloudBlocked: boolean
  signInGuest: () => Promise<void>
  signInGoogle: () => Promise<void>
  signInEmail: (email: string, password: string) => Promise<void>
  registerEmail: (email: string, password: string) => Promise<void>
  resetPassword: (email: string) => Promise<boolean>
  signOutUser: () => Promise<void>
  recordRun: (run: RunRecord) => Promise<void>
  refresh: () => Promise<void>
}

function authMessage(e: unknown) {
  const code = typeof e === 'object' && e && 'code' in e ? String((e as { code: string }).code) : ''
  if (code === 'auth/email-already-in-use') return 'Ese correo ya tiene cuenta. Entra o recupera la contraseña.'
  if (code === 'auth/invalid-email') return 'Correo no válido.'
  if (code === 'auth/weak-password') return 'La contraseña debe tener al menos 6 caracteres.'
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential')
    return 'Correo o contraseña incorrectos.'
  if (code === 'auth/too-many-requests') return 'Demasiados intentos. Espera un momento.'
  if (code === 'auth/popup-blocked' || code === 'auth/popup-closed-by-user') return 'Se cerró la ventana de Google.'
  if (code === 'auth/unauthorized-domain')
    return 'Añade este dominio en Firebase → Authentication → Settings → Authorized domains (localhost y tu URL de Vercel).'
  if (code === 'auth/operation-not-allowed')
    return 'Activa Email/Password, Google y Anonymous en Firebase Authentication.'
  if (code === 'auth/configuration-not-found')
    return 'Firebase Auth no está listo. En la consola: Authentication → Get started, activa Anonymous, Email/Password y Google. Las 6 variables de Vercel tienen que ser del mismo firebaseConfig.'
  if (code.includes('api-key-not-valid'))
    return 'La API key de Firebase no es válida. En Vercel pega el apiKey que empieza por AIza (Project settings → Your apps), sin comillas, y vuelve a desplegar.'
  return e instanceof Error ? e.message : 'No se pudo entrar'
}

export function accountKind(user: User | null) {
  if (!user) return 'none'
  if (user.isAnonymous) return 'guest'
  const id = user.providerData[0]?.providerId
  if (id === 'google.com') return 'google'
  if (id === 'password') return 'email'
  return 'account'
}

export function hasPermanentAccount(user: { isAnonymous: boolean } | null | undefined) {
  return Boolean(user && !user.isAnonymous)
}

export function shouldOfferSignedOutActions(ready: boolean, user: unknown) {
  return ready && user == null
}

export function isExistingAccountAuthError(e: unknown) {
  const code = typeof e === 'object' && e && 'code' in e ? String((e as { code: string }).code) : ''
  return (
    code === 'auth/credential-already-in-use' ||
    code === 'auth/email-already-in-use' ||
    code === 'auth/account-exists-with-different-credential'
  )
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured()
  const [ready, setReady] = useState(!configured)
  const [user, setUser] = useState<User | null>(null)
  const [career, setCareer] = useState<CareerStats>(() => careerFromRuns(loadHall()))
  const [runs, setRuns] = useState<RunRecord[]>(() => loadHall())
  const [error, setError] = useState<string | null>(null)
  const [cloudBlocked, setCloudBlocked] = useState(isCloudBlocked)

  const apply = useCallback(async (nextUser: User | null, extra?: RunRecord) => {
    const { db } = getFirebase()
    const profile = nextUser
      ? {
          displayName: nextUser.displayName,
          photoURL: nextUser.photoURL,
          isAnonymous: nextUser.isAnonymous,
        }
      : undefined
    const synced = await syncCareer(db, nextUser?.uid ?? null, extra, profile)
    setCareer(synced.career)
    setRuns(synced.runs)
    setCloudBlocked(isCloudBlocked())
  }, [])

  useEffect(() => subscribeCloudBlocked(() => setCloudBlocked(true)), [])

  useEffect(() => {
    const { auth } = getFirebase()
    if (!auth) {
      setReady(true)
      return
    }
    const unsub = onAuthStateChanged(auth, (next) => {
      setUser(next)
      void apply(next).finally(() => setReady(true))
    })
    return () => unsub()
  }, [apply])

  const signInGuest = useCallback(async () => {
    setError(null)
    const { auth } = getFirebase()
    if (!auth) return
    try {
      await auth.authStateReady()
      if (auth.currentUser) return
      await signInAnonymously(auth)
    } catch (e) {
      setError(authMessage(e))
    }
  }, [])

  const signInGoogle = useCallback(async () => {
    setError(null)
    const { auth } = getFirebase()
    if (!auth) return
    const provider = new GoogleAuthProvider()
    try {
      await auth.authStateReady()
      if (hasPermanentAccount(auth.currentUser)) return
      if (auth.currentUser?.isAnonymous) {
        try {
          await linkWithPopup(auth.currentUser, provider)
          return
        } catch (e) {
          if (isExistingAccountAuthError(e)) {
            const cred = GoogleAuthProvider.credentialFromError(e as AuthError)
            if (cred) {
              await signInWithCredential(auth, cred)
              return
            }
            await signInWithPopup(auth, provider)
            return
          }
          setError(authMessage(e))
          return
        }
      }
      await signInWithPopup(auth, provider)
    } catch (e) {
      setError(authMessage(e))
    }
  }, [])

  const signInEmail = useCallback(async (email: string, password: string) => {
    setError(null)
    const { auth } = getFirebase()
    if (!auth) return
    const mail = email.trim()
    if (!mail || password.length < 6) {
      setError('Pon un correo y una contraseña de al menos 6 caracteres.')
      return
    }
    try {
      await auth.authStateReady()
      if (auth.currentUser?.isAnonymous) {
        try {
          await linkWithCredential(auth.currentUser, EmailAuthProvider.credential(mail, password))
          return
        } catch (e) {
          if (isExistingAccountAuthError(e)) {
            await signInWithEmailAndPassword(auth, mail, password)
            return
          }
          setError(authMessage(e))
          return
        }
      }
      await signInWithEmailAndPassword(auth, mail, password)
    } catch (e) {
      setError(authMessage(e))
    }
  }, [])

  const registerEmail = useCallback(async (email: string, password: string) => {
    setError(null)
    const { auth } = getFirebase()
    if (!auth) return
    const mail = email.trim()
    if (!mail || password.length < 6) {
      setError('Pon un correo y una contraseña de al menos 6 caracteres.')
      return
    }
    try {
      if (auth.currentUser?.isAnonymous) {
        await linkWithCredential(auth.currentUser, EmailAuthProvider.credential(mail, password))
        return
      }
      await createUserWithEmailAndPassword(auth, mail, password)
    } catch (e) {
      setError(authMessage(e))
    }
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    setError(null)
    const { auth } = getFirebase()
    if (!auth) return false
    const mail = email.trim()
    if (!mail) {
      setError('Escribe el correo para enviarte el enlace.')
      return false
    }
    try {
      await sendPasswordResetEmail(auth, mail)
      return true
    } catch (e) {
      setError(authMessage(e))
      return false
    }
  }, [])

  const signOutUser = useCallback(async () => {
    const { auth } = getFirebase()
    if (!auth) return
    await signOut(auth)
    const local = loadHall()
    setCareer(careerFromRuns(local))
    setRuns(local)
  }, [])

  const recordRun = useCallback(
    async (run: RunRecord) => {
      await apply(user, run)
    },
    [apply, user],
  )

  const refresh = useCallback(async () => {
    await apply(user)
  }, [apply, user])

  const value = useMemo<AuthCtx>(
    () => ({
      configured,
      ready,
      user,
      career,
      runs,
      error,
      cloudBlocked,
      signInGuest,
      signInGoogle,
      signInEmail,
      registerEmail,
      resetPassword,
      signOutUser,
      recordRun,
      refresh,
    }),
    [
      configured,
      ready,
      user,
      career,
      runs,
      error,
      cloudBlocked,
      signInGuest,
      signInGoogle,
      signInEmail,
      registerEmail,
      resetPassword,
      signOutUser,
      recordRun,
      refresh,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}
