# Mayhem DLE

Fan campaign de Worlds. Arma un roster imposible, sobrevive el parche y gana la copa.

```powershell
npm install
npm run dev
```

Abre http://localhost:5173/

Sin Firebase el juego corre igual: las stats se quedan en este navegador.

## Cuentas gratis (Google, correo o invitado)

Plan **Spark** de Firebase. No se paga.

1. Crea un proyecto en [console.firebase.google.com](https://console.firebase.google.com)
2. Authentication → Sign-in method → **Google**, **Email/Password** y **Anonymous**
3. Firestore Database → Create (producción) y pega las reglas de `firestore.rules`
4. Project settings → Your apps → Web → copia la config
5. `copy .env.example .env` y pega las keys `VITE_FIREBASE_*`
6. Authentication → Settings → Authorized domains: `localhost` y, al publicar, tu URL de Vercel

Reinicia `npm run dev`. En el Hub: invitado, correo (entrar / crear cuenta / recuperar) o Google. Vincular no pierde la racha del invitado.

## Vercel

1. Importa el repo en [vercel.com](https://vercel.com). Framework: Vite. Build: `npm run build`. Output: `dist`.
2. Settings → Environment Variables: las mismas `VITE_FIREBASE_*` que en `.env` (Production, Preview y Development).
3. Deploy. Copia la URL (`algo.vercel.app`).
4. Firebase → Authentication → Authorized domains → añade esa URL (sin `https://`).
5. Si usas Google: Google Cloud → Credentials → tu OAuth client → Authorized JavaScript origins: `https://algo.vercel.app`.

Redeploy si cambias las env vars.

Proyecto fan, independiente de Riot Games.
