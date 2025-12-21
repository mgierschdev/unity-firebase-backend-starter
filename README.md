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

Run tests:

```
npm --prefix functions run test
```

Included tests validate:

• Unauthenticated requests are rejected  
• Request validation (method, headers, body)  
• Score validation (type, range, integer requirement)

---

## 12. Verification

This section describes how to verify the MVP is working correctly.

### Prerequisites

• Java 21 or higher (required for Firebase Emulators)
• Node.js 16 or higher
• Firebase CLI installed globally

### Build and Test

```bash
# Install dependencies
npm --prefix functions install

# Build the functions
npm --prefix functions run build

# Run tests
npm --prefix functions run test
```

**Expected output**: All tests should pass, validating:
- Authentication requirements are enforced
- Invalid requests are rejected with appropriate error codes
- Score validation works correctly (positive integers only, maximum enforced)

### Local Emulator Testing

```bash
# Start emulators (requires Java 21+)
firebase emulators:start --import=./emulator-data
```

The emulators will start on:
- Auth: `http://localhost:9099`
- Firestore: `http://localhost:8080`
- Functions: `http://localhost:5001`
- Emulator UI: `http://localhost:4000`

You can test the submitScore endpoint manually using curl:

```bash
# This should return 401 Unauthorized (no token)
curl -X POST http://localhost:5001/fir-unitygamebussbackend/us-central1/submitScore \
  -H "Content-Type: application/json" \
  -d '{"score": 1234}'
```

---

## 13. Assumptions made for MVP

The following assumptions were made during MVP implementation:

1. **Maximum Score**: Set to 999999 as a reasonable upper bound. Can be configured in `functions/src/index.ts`.

2. **Cooldown**: The README mentioned "optional cooldown between submissions" but this was not implemented as it was marked optional. The MVP allows unlimited submissions from authenticated users.

3. **Seeded Emulator Data**: The existing emulator data is preserved and imported on emulator start, but no additional seed data was created for the MVP.

4. **Error Responses**: All error responses follow a consistent JSON format with `error` and `message` fields for client-side error handling.

5. **CORS**: CORS headers are set to allow all origins (`*`) for development convenience. In production, this should be restricted to specific domains.

6. **Anonymous Auth**: Firebase Auth with anonymous sign-in is supported but not explicitly implemented or tested in the backend (server accepts any valid Firebase ID token).

---

## 14. Sensitive information review

**Status**: ✅ Complete

**Files Reviewed**:
- Source code (`functions/src/`)
- Configuration files (`firebase.json`, `firestore.rules`, `firestore.indexes.json`, `.firebaserc`)
- Environment files (`.env` - none present)
- Package files (`package.json`, `package-lock.json`)
- Test files (`functions/test/`)
- Emulator data (`emulator-data/`)

**Findings**:
- ✅ No API keys or secrets found in source code
- ✅ No credentials in configuration files
- ✅ Project ID in `.firebaserc` is a Firebase project identifier (public, not sensitive)
- ✅ No environment variables with secrets
- ✅ `.gitignore` properly configured to exclude sensitive files (`.env`, Firebase cache)
- ✅ Emulator data contains only test/seed data, no production credentials

**Recommendations**:
- Before production deployment, create a `.env` file for sensitive configuration (do not commit it)
- Store production API keys and service account credentials outside of version control
- Use Firebase project-specific service accounts for production deployments
- Rotate any credentials if you suspect they may have been exposed

---

## 15. Deployment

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

## 16. What this template does not include

• Multiplayer matchmaking  
• Real-time authoritative game servers  
• Advanced anti-cheat systems  
• Payments or receipt validation  

These are intentionally out of scope.

---

## 17. When to use this repository

Use this template if you need:

• Server-validated scores or progression  
• Secure storage for Unity games  
• Fast local iteration with emulators  
• A lightweight Firebase backend  

Do not use it if you need:

• MMO-scale infrastructure  
• Low-latency real-time simulation  

---

## 18. License

MIT. See [LICENSE](LICENSE) file for details.

See also [DISCLOSURE.md](DISCLOSURE.md) for important information about AI-assisted development and security responsibilities.
