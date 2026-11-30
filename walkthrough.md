# Security Summary

**Reviewed Files**: 6 (`firestore.rules`, `DRAFT_firestore.rules`, `firestore.rules.test.ts`, `src/lib/firebase.ts`, `src/components/QuantumCareersHub.tsx`, `security_spec.md`)
**Issues Resolved**: 2

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Creator Access Control | `firestore.rules` | 28 | A secondary personal Gmail address was included alongside `sidz.official1@gmail.com` inside `isCreatorAdmin()`, and `isValidNewsletterPost()` did not explicitly lock `authorEmail` to `'sidz.official1@gmail.com'`. | High | Fixed | Restricted `isCreatorAdmin()` strictly to `request.auth.token.email_verified == true && request.auth.token.email == 'sidz.official1@gmail.com'`, required `data.authorEmail == 'sidz.official1@gmail.com'` in `isValidNewsletterPost()`, and deployed rules to Firestore. |
| Client Auth Guard | `src/lib/firebase.ts`, `src/components/QuantumCareersHub.tsx` | 60, 243 | Any signed-in non-creator Google account remained authenticated in the Firebase Auth session if selected in the popup, and the secondary email was treated as a creator account in client UI state. | High | Fixed | Locked `isVerifiedCreatorUser()` exclusively to verified `sidz.official1@gmail.com`, immediately called `signOut(auth)` and raised an explicit access-denied error inside both `signInCreatorWithGoogle()` and `onAuthStateChanged` for any other account, and added `login_hint: 'sidz.official1@gmail.com'`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Single-Creator Authorization | `firestore.rules` | Every privileged read (`newsletter_subscribers` `get`/`list`) and write (`newsletter_posts` `create`/`update`/`delete`, `newsletter_subscribers` `delete`) requires `isCreatorAdmin()`, which validates a server-verified Firebase Auth ID token (`email_verified == true` and `email == 'sidz.official1@gmail.com'`). |
| Strict Field & Schema Validation | `firestore.rules` | `isValidNewsletterPost()` enforces exact key allowlists (`hasAll`/`hasOnly`), length caps, category allowlists, `authorUid == request.auth.uid`, `authorEmail == 'sidz.official1@gmail.com'`, server timestamps (`request.time`), and immutable `createdAt`/`authorUid`/`authorEmail` fields on update. |
| Subscriber PII Isolation | `firestore.rules` | Public visitors can only submit validated documents to `newsletter_subscribers` with `recipientCreator == 'sidz.official1@gmail.com'`; listing, reading, and deleting subscriber records are denied to everyone except verified `sidz.official1@gmail.com`. |
| Client Session Rejection | `src/lib/firebase.ts`, `src/components/QuantumCareersHub.tsx` | Non-creator Google logins (`email != 'sidz.official1@gmail.com'` or `emailVerified !== true`) are automatically signed out immediately upon popup completion or auth state restoration, preventing creator panel access. |
| Dependency Audit | `package.json`, `bun.lock` | `bun audit` found 2 transitive advisories inside `firebase@^13.4.0` (`@firebase/firestore-compat > @grpc/grpc-js@1.9.16`, Node gRPC transport not bundled into the browser Vite build); `firebase` is already on the latest major version (`^13.4.0`). |

## PoC Verification

### Unauthorized Creator Sign-In & Newsletter Publishing Bypass

#### Summary
| Field | Value |
|---|---|
| Issue Type | Over-Permissive Creator Allowlist & Client Session Persistence |
| Impact | High |
| Affected File | `firestore.rules:28`, `src/lib/firebase.ts:60`, `src/components/QuantumCareersHub.tsx:243` |
| Test Scenario | A third party signs in via Google Sign-In using an attacker Gmail (`attacker@gmail.com`) or a previously allowlisted secondary Gmail (`email_verified: true`) and attempts to open the Creator composer or submit a `setDoc` write to `newsletter_posts`. |

#### How It Was Fixed
Removed the secondary email from `firestore.rules` (`isCreatorAdmin()`), `DRAFT_firestore.rules`, and `src/lib/firebase.ts`, enforced `data.authorEmail == 'sidz.official1@gmail.com'` inside `isValidNewsletterPost()`, added immediate `signOut(auth)` rejection for unauthorized accounts in `signInCreatorWithGoogle()` and `onAuthStateChanged`, verified rules with `@firebase/eslint-plugin-security-rules`, and deployed the updated `firestore.rules` to Firestore.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthorized user clicks Creator Sign-In and selects a non-creator Google account (`attacker@gmail.com`) | Google popup returns credentials to `signInCreatorWithGoogle()` (`src/lib/firebase.ts:66`) |
| 2 | `isVerifiedCreatorUser(result.user)` checks `user.emailVerified && user.email.toLowerCase() === 'sidz.official1@gmail.com'` (`src/lib/firebase.ts:60-63`) | Evaluates to `false`; calls `await signOut(auth)` and throws an `Access denied` error (`src/lib/firebase.ts:67-71`) |
| 3 | Any cached non-creator session detected by `onAuthStateChanged` (`src/components/QuantumCareersHub.tsx:243-252`) triggers `signOutCreator()` and sets `user` to `null` | Creator UI remains locked (`isCreator === false`) |
| 4 | Even if an attacker crafts a direct Firestore SDK `setDoc` / `updateDoc` / `deleteDoc` call to `newsletter_posts` using a valid Firebase ID token for any other verified Gmail, Firestore evaluates `isCreatorAdmin()` (`firestore.rules:28-32`) | `request.auth.token.email == 'sidz.official1@gmail.com'` evaluates to `false` → **PERMISSION_DENIED** |
| 5 | If an unverified token spoofs `'sidz.official1@gmail.com'` (`email_verified: false`), Firestore evaluates `isCreatorAdmin()` (`firestore.rules:30`) | `request.auth.token.email_verified == true` evaluates to `false` → **PERMISSION_DENIED** |

#### Conclusion
**Fix Verified** - Neither the client Creator Studio nor the deployed Firestore database rules accept authentication tokens or newsletter writes from any account other than Google-verified `sidz.official1@gmail.com`.
