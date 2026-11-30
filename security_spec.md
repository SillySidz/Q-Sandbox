# Security Specification — Q-Sandbox Newsletter & Creator Career Blog

## 1. Data Invariants
1. **Creator Authority**: Only an authenticated user with `email_verified == true` and `email == 'sidz.official1@gmail.com'` can create, edit, or delete `newsletter_posts`, or read/list/delete `newsletter_subscribers` PII. All other accounts—even verified Google accounts—are strictly denied.
2. **PII Isolation**: Visitor emails stored in `newsletter_subscribers/{subscriberId}` are strictly write-only for public visitors (`allow create`) and never readable or listable by anonymous users or non-creator accounts.
3. **Public Published Feed**: Public visitors can read/list `newsletter_posts/{postId}` only when `resource.data.published == true`, preventing draft leakage or blanket scraping of unpublished content.
4. **Immutable Authorship & Timestamps**: `authorUid`, `authorEmail`, and `createdAt` cannot be modified after creation, and `createdAt` / `updatedAt` must match `request.time`.
5. **Strict Key Allowlists & Size Bounds**: Every document write validates `hasAll` + `hasOnly` key sets, string lengths, regex email/ID formats, and valid category enums to eliminate shadow fields and resource exhaustion.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Blog Publish**: Anonymous user attempts `create` on `/newsletter_posts/post1` -> DENIED (`!isCreatorAdmin()`).
2. **Non-Creator Signed-In Blog Publish**: Authenticated student (`student@gmail.com`, `email_verified: true`) attempts `create` on `/newsletter_posts/post2` -> DENIED (`email != creator`).
3. **Unverified Creator Email Spoofing**: User with `email: "sidz.official1@gmail.com"` and `email_verified: false` attempts `create` on `/newsletter_posts/post3` or `list` on `/newsletter_subscribers` -> DENIED (`email_verified != true`).
4. **Subscriber PII Blanket Read**: Unauthenticated visitor or non-creator signed-in user attempts `get` or `list` on `/newsletter_subscribers` -> DENIED (`!isCreatorAdmin()`).
5. **Shadow Ghost Field Injection on Subscriber**: Visitor submits `{ name: "Aarav", email: "aarav@gmail.com", interestedTrack: "Careers", sourcePage: "/", recipientCreator: "sidz.official1@gmail.com", createdAt: request.time, isAdmin: true }` -> DENIED (`hasOnly` rejects `isAdmin`).
6. **Wrong Recipient Redirection on Subscriber**: Visitor submits subscriber payload with `recipientCreator: "attacker@gmail.com"` -> DENIED (`recipientCreator == 'sidz.official1@gmail.com'`).
7. **ID Poisoning Attack**: Attacker uses 300-char or slash/dot-injected document ID `/newsletter_subscribers/bad$id..hack` -> DENIED (`isValidId()`).
8. **Backdated / Forged Timestamp on Create**: Creator or visitor sends `createdAt: "2020-01-01T00:00:00Z"` instead of server timestamp -> DENIED (`createdAt == request.time`).
9. **Author UID Spoofing on Post**: Verified creator sets `authorUid: "someone-else-uid"` -> DENIED (`authorUid == request.auth.uid`).
10. **Immutable Field Tampering on Post Update**: Verified creator attempts to alter `createdAt` or `authorUid` during `update` -> DENIED (`affectedKeys().hasOnly(...)` & immutability check).
11. **Denial-of-Wallet Oversized String**: Attacker submits 50,000-char `name` or `content` string -> DENIED (`size() <= max`).
12. **Unpublished Draft Scrape by Visitor**: Public visitor attempts `list` on `/newsletter_posts` without filtering `where('published', '==', true)` or reads draft doc -> DENIED (`resource.data.published == true`).
