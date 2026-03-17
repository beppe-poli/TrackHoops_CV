# 🏗️ TrackHoops 2.0 - Architecture Map

Questa mappa definisce l'architettura tecnica per l'MVP (Alpha) di TrackHoops 2.0.
> **Philosophy:** Zero-touch tracking, Async Cloud AI, Instagram-first Sharing.

---

## 🛠️ Tech Stack scelti
- **Frontend App:** `React Native` tramite `Expo Prebuild` (Development Client)
  - *Perché non Expo Go?* Perché ci serve gestire nativamente la `Camera`, l'`Audio`, e il `File System` per salvare video di grosse dimensioni. Expo Go andrebbe in crash per la memoria.
  - **Routing:** `Expo Router` (File-based routing come Next.js).
- **Backend & Database:** `Firebase` 
  - `Authentication` (Email/Google)
  - `Firestore` (Database documentale per salvare Utenti e Sessioni)
  - `Cloud Storage` (Per l'upload permamente dei video registrati)
- **Core AI Model (Asincrono):** `Server Custom Python (YOLOv8 + OpenCV)`
  - Applicazione backend in ascolto sui caricamenti Firebase Storage.
  - Scarica il video, esegue Object Detection (palla, canestro) e tracking della traiettoria.
  - Aggiorna i risultati su Firestore, abbattendo i costi API a zero.
- **Sharing Engine:** `react-native-view-shot` + `expo-sharing`
  - Per generare e formattare le metriche AI in un'immagine condivisibile direttamente su Instagram Stories.

---

## 📂 Struttura delle Directory (Proposta)

L'app seguirà uno standard pulito a feature/funzione (Feature-driven architecture):

```text
TrackHoops_2/
├── app/                       # 🛣️ Expo Router Pages
│   ├── (auth)/                # Gruppo Schermate di Login/Registrazione
│   │   ├── login.tsx
│   │   └── sign-up.tsx
│   ├── (tabs)/                # Tab Navigation (Main App)
│   │   ├── index.tsx          # Home: Dashboard / Feed delle vecchie sessioni
│   │   ├── record.tsx         # Camera Screen: Start Recording
│   │   └── profile.tsx        # Profilo e Settings
│   └── session/               # Pagine di Dettaglio outside tabs
│       └── [id].tsx           # Dettaglio Sessione & IG Share Flow
├── components/                # 🧩 Shared UI
│   ├── ui/                    # Bottoni, Input, Modal generic
│   └── features/              # Componenti complessi (es. IGShareCard, CameraPreview)
├── models/                    # 🏗️ TypeScript Types/Interfaces (Definiti in data-models.md)
├── services/                  # 🔌 APIs e Firebase Logic
│   ├── firebase/              # Configurazione Firebase
│   ├── authService.ts         # Login/Logout logic
│   ├── storageService.ts      # Upload video logic
│   └── aiAnalysisService.ts   # Chiamate alle Cloud Functions o Listener di stato
├── hooks/                     # 🪝 Custom React Hooks
│   └── useSession.ts          # Gestione dello stato dell'allenamento
└── utils/                     # 🛠️ Helper functions (formattazione data, etc)
```

---

## 🔄 Il Flow "Killer Feature" (Zero-Frizione)

1. **Registrazione (App/Camera):** 
   L'utente entra nel tab `record`, posiziona il telefono, preme "Start" e si allena. La fotocamera registra offline.
2. **Salvataggio & Upload:**
   Quando preme "Stop", il video viene salvato e mandato a Firebase Storage in background. Viene creato un record `Session` in Firestore con status `analyzing`.
3. **Analisi Asincrona (Cloud):**
   Una Cloud Function si accorge del nuovo video, lo passa a Gemini Vision, richiede le statistiche (tiri, canestri, durata, % dal campo).
4. **Notifica & Visualizzazione:**
   Appena Firestore è aggiornato (`status: completed`), la UI dell'utente si ricarica mostrando la Sessione finita.
5. **IG Flex:**
   L'utente clicca un bellissimo bottone "Share to IG Story". L'app scatta uno screenshot nascosto (view-shot) di un `component` grafico preparato a hoc e apre Instagram usando i Deep Links nativi.
