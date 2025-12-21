# Unity Firebase Backend Starter

## 1. What this repository is

This repository is a Firebase backend starter for Unity projects. It provides a secure, emulator-first setup using Firebase Auth, Cloud Functions, and Firestore, intended to be cloned and extended. It is not a full game backend and does not include gameplay logic or real-time servers.

---

## 2. Why it exists

Unity developers often need a lightweight backend for authentication, validation, and persistence, but setting up Firebase correctly is time-consuming and error-prone.

This repository exists to:

• Provide a ready-to-use Firebase backend for Unity  
• Demonstrate secure server-side validation patterns  
• Prevent direct client writes to sensitive data  
• Enable fast local development using Firebase emulators  

Target users include indie Unity developers, game jam teams, and small projects that need backend validation without running custom servers.

---

## 3. MVP features

• Firebase Auth integration (anonymous sign-in supported)  
• HTTP Cloud Functions with server-side token validation  
• Firestore schema and security rules aligned with backend logic  
• Firebase Emulator Suite for local development  
• Seeded emulator data for fast testing  
• Example backend endpoint: `submitScore`  
• Minimal automated tests against emulators  

---

## 4. Architecture at a glance

Unity Client  
→ Firebase Auth (ID token)  
→ HTTPS Cloud Function  
→ Firestore (server-validated writes only)

Clients never write directly to protected collections.

---

## 5. Repository structure

```
BackendFirebase/
│
├── functions/
│   ├── src/
│   │   └── index.ts
│   ├── test/
│   ├── package.json
│   └── tsconfig.json
│
├── emulator-data/
│
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
└── README.md
```

---

## 6. Prerequisites

• Node.js 16  
• Firebase CLI  
• Unity 2021 or newer  

Install Firebase CLI if needed:

```
npm install -g firebase-tools
```

---

## 7. Quickstart (local development)

Install backend dependencies:

```
npm --prefix functions install
```

Build Cloud Functions:

```
npm --prefix functions run build
```

Start Firebase emulators:

```
npm --prefix functions run serve
```

This starts local emulators for Auth, Firestore, and Cloud Functions.

---

## 8. Example backend API: submitScore

### Endpoint

`POST /submitScore`

### Authentication

• Firebase ID token required  
• Token validated server-side  

### Request body

```json
{
  "score": 1234
}
```

### Validation rules

• User must be authenticated  
• Score must be a positive integer  
• Maximum score enforced server-side  
• Optional cooldown between submissions  

### Firestore writes

```
/users/{uid}
/leaderboard/{uid}
```

All writes are performed exclusively by Cloud Functions.

---

## 9. Firestore security model

• Users can read their own user document  
• Users cannot write leaderboard entries directly  
• Leaderboard data is read-only from the client  
• Server writes bypass client restrictions  

See `firestore.rules` for exact definitions.

---

## 10. Unity client integration (overview)

Typical Unity flow:

• Initialize Firebase  
• Sign in anonymously  
• Fetch Firebase ID token  
• Call HTTPS endpoint with Authorization header  
• Handle JSON response  

Pseudo-flow:

```
FirebaseAuth → GetIdToken
UnityWebRequest → submitScore
Parse response
```

A minimal Unity C# example can be added separately or embedded later.

---

## 11. Testing

Run tests against emulators:

```
npm --prefix functions run test
```

Included tests validate:

• Unauthenticated requests are rejected  
• Authenticated requests write expected Firestore data  

---

## 12. Deployment

Select Firebase project:

```
firebase use <project-id>
```

Deploy backend and rules:

```
firebase deploy
```

Always verify behavior locally using emulators before deploying.

---

## 13. What this template does not include

• Multiplayer matchmaking  
• Real-time authoritative game servers  
• Advanced anti-cheat systems  
• Payments or receipt validation  

These are intentionally out of scope.

---

## 14. When to use this repository

Use this template if you need:

• Server-validated scores or progression  
• Secure storage for Unity games  
• Fast local iteration with emulators  
• A lightweight Firebase backend  

Do not use it if you need:

• MMO-scale infrastructure  
• Low-latency real-time simulation  

---

## 15. License

MIT. Fork it, adapt it, and ship.
