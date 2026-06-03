# CampusHub – Feature Spec: Student Registers for Event

**Implementation & Testing Assignment (Submission Deadline: 6 June 2026)**

---

## Feature Spec: Register for Event

**Status:** Accepted
**Author:** Malik Muhammad Uzair Zareef, Muhammad, Sadeed Ur Rehman Bodla
**Date:** 1 June 2026
**Version:** 1.1

---

## 1. Feature Description

A logged-in university student can register for an available event. The system records the registration, decrements the event's available spots by 1, generates a unique QR code for that student-event pair, and sends an email confirmation with a calendar invite (.ics). A student may register for the same event only once. A student cannot register for an event that has reached full capacity.

---

## 2. Architectural Location

**Architectural style:** Layered (3-tier) + REST API

| Layer | Component | Role in this feature |
|---|---|---|
| Presentation (Frontend) | EventFeedView (React) | Displays event cards with Register button |
| Presentation (Frontend) | MyEventsView (React) | Shows registered events with QR codes |
| Business Logic (Backend API) | RegistrationService | Validates student eligibility, enforces capacity and duplicate checks, orchestrates registration transaction |
| Business Logic (Backend API) | QRCodeService | Generates unique QR code for each registration |
| Business Logic (Backend API) | NotificationService | Sends email confirmation with calendar invite |
| Data (Backend API) | EventRepository | Reads event capacity; decrements availableSpots inside transaction |
| Data (Backend API) | RegistrationRepository | Writes new registration record with QR code data |
| Data (Backend API) | StudentRepository | Reads student information for email |

---

## 3. Acceptance Criteria

> Format: When [condition], the system shall [behaviour]

1. When a logged-in student clicks the Register button on an event card with availableSpots > 0, the system shall create a registration record with the current timestamp and decrement the event's availableSpots by 1, inside a single atomic database transaction.

2. When a registration record is successfully committed, the system shall generate a unique QR code for that student-event pair and store both the raw QR data string and the base64 PNG image URL in the registration record. If QR code generation fails, the entire transaction shall roll back and no registration record shall be created.

3. When a registration record is successfully committed, the system shall asynchronously send an email to the student's university email address containing: event title, date, time, location, the QR code image, and an attached .ics calendar invite file. Email failure shall not block or roll back the registration.

4. When a student who has already registered for the same event attempts to register again, the system shall reject the request with HTTP 409 and display the message: "You are already registered for this event."

5. When a student attempts to register for an event with availableSpots = 0, the system shall reject the request with HTTP 400 and display the message: "This event is full. No more registrations accepted."

6. When a student successfully registers, the system shall immediately update the Register button on the event feed to display "Registered ✓" in a disabled state, without requiring a full page reload.

7. When a student views their "My Events" page, the system shall display all their registered events with the QR code image clearly visible and labeled: "Show this QR code at check-in."

8. When a request reaches POST /api/events/:id/register without a valid JWT token in the Authorization header, the system shall reject the request with HTTP 401 and redirect the frontend to the login page without creating any registration record.

---

## 4. Out of Scope

- QR code scanning and attendance marking (separate feature: spec-mark-attendance.md)
- Waitlist functionality when event is full
- Cancelling a registration
- Event reminders via push notification
- Adding event directly to Google Calendar (calendar invite via email .ics only)
- Mobile app version (web only for this feature)

---

## 5. Dependencies

| Dependency | Why needed |
|---|---|
| User Login/Authentication feature | Student must be authenticated; JWT token must be present in Authorization header |
| Event entity with `capacity` and `availableSpots` fields | Must support capacity tracking |
| Student entity with `universityEmail` field | Needed to send confirmation email |
| Registration entity | Must exist to record registration, student, event, timestamp, QR code |
| Email service (Nodemailer + ethereal.email for testing) | Sends confirmation emails |
| QR code generation library (`qrcode` npm package) | Generates QR codes as base64 PNG |

---

## 6. Data Involved

**Registration record created on successful registration:**

| Field | Value |
|---|---|
| registrationId | auto-generated UUID |
| studentId | extracted from verified JWT token (NOT from request body) |
| eventId | from URL parameter :id |
| registrationDate | current system timestamp (UTC) |
| qrCodeData | UUID string unique to this student-event pair |
| qrCodeImageUrl | base64 encoded PNG of QR code |

**Event capacity update (inside same transaction as registration insert):**

| Field | Before | After |
|---|---|---|
| availableSpots | N | N - 1 |

---

## 7. Authentication & Authorization

- All protected endpoints require an `Authorization: Bearer <token>` header.
- The backend shall verify the JWT token on every request using a middleware function `authenticateToken(req, res, next)`.
- The `studentId` used in registration logic shall always be extracted from `req.user.id` (set by the auth middleware after token verification), never from the request body. This prevents a student from registering on behalf of another student.
- If the token is missing or invalid, respond with HTTP 401 before any business logic runs.

---

## 8. Edge Cases to Handle

| Scenario | System Behaviour |
|---|---|
| Student account exists but email is not verified | Registration is rejected. Display: "Please verify your email address before registering." |
| 5 students click Register simultaneously on an event with availableSpots = 5 | Use a Prisma `$transaction` with a raw SQL `SELECT ... FOR UPDATE` (PostgreSQL) or Prisma's `$transaction` with optimistic concurrency (SQLite). Only 5 registrations succeed; the 6th receives HTTP 400: "This event is full." |
| Email service fails (e.g., ethereal.email unreachable) | Registration record is already committed; log the email error server-side; display to student: "Registration successful but confirmation email could not be sent. Your QR code is available on the My Events page." |
| Student's university email bounces | Log the bounce. Do not block or roll back the registration. |
| QR code generation throws an error | Roll back the entire Prisma transaction. No registration record is saved. Return HTTP 500: "System error. Please try again later." |
| Event does not exist (invalid eventId in URL) | Return HTTP 404: "Event not found." |

---

## 9. Order of Operations Inside `registerStudent()`

The following order must be strictly followed inside a single Prisma `$transaction`:

1. Verify JWT and extract `studentId` (middleware, before the function is called).
2. Fetch event by `eventId` — return 404 if not found.
3. Check `availableSpots > 0` — return 400 if full.
4. Check `isAlreadyRegistered(studentId, eventId)` — return 409 if duplicate.
5. Generate QR code string (`UUID`). Call `QRCodeService.generateQRCode()` to produce base64 PNG — if this throws, abort and return 500.
6. Inside `$transaction`: insert Registration record AND decrement `availableSpots` atomically.
7. After transaction commits: call `NotificationService.sendConfirmationEmail()` asynchronously (do not await — email failure must not affect the response).
8. Return HTTP 201 with the registration object.

---

## 10. Key Method Signatures

```typescript
// RegistrationService (Backend)
+ registerStudent(studentId: string, eventId: string): Promise<RegistrationResult>
+ isAlreadyRegistered(studentId: string, eventId: string): Promise<boolean>
+ getStudentRegistrations(studentId: string): Promise<Registration[]>

// EventRepository (Backend)
+ findById(eventId: string): Promise<Event | null>
+ decrementAvailableSpots(eventId: string): Promise<Event | null>  // called inside $transaction only

// RegistrationRepository (Backend)
+ save(registration: Registration): Promise<Registration>  // called inside $transaction only
+ findByStudentAndEvent(studentId: string, eventId: string): Promise<Registration | null>
+ findByStudent(studentId: string): Promise<Registration[]>

// QRCodeService (Backend)
+ generateQRCode(data: string): Promise<string>  // returns base64 PNG string

// NotificationService (Backend)
+ sendConfirmationEmail(to: string, event: Event, qrCodeImageUrl: string): Promise<boolean>
+ generateCalendarInvite(event: Event): string  // returns .ics file content as string

// Auth Middleware (Backend)
+ authenticateToken(req, res, next): void  // reads Authorization header, verifies JWT, sets req.user
```

---

## 11. Frontend API Endpoints Required

| Endpoint | Method | Auth Required | Request | Response |
|---|---|---|---|---|
| `/api/events` | GET | No | (none) | Array of events: id, title, society, date, time, location, availableSpots |
| `/api/events/:id/register` | POST | Yes (JWT) | No body needed — studentId comes from token | `{ success: true, registration: {...} }` or error object |
| `/api/students/me/registrations` | GET | Yes (JWT) | (none) | Array of registrations with event details and qrCodeImageUrl |

> **Note:** The POST body for `/api/events/:id/register` must NOT include `studentId`. The backend extracts it from the verified JWT token via `req.user.id`.

---

## 12. Tech Stack for Implementation

| Layer | Technology | Reason |
|---|---|---|
| Frontend | React + Vite | Fast development, easy to test |
| UI Components | Tailwind CSS | Rapid styling |
| Backend | Node.js + Express | Simple REST API |
| Database | SQLite (development) / PostgreSQL (production) | Lightweight for demo |
| ORM | Prisma | Type-safe DB access; supports `$transaction` |
| Email | Nodemailer + ethereal.email | Free SMTP testing server |
| QR Code | `qrcode` npm package | Generates base64 PNG QR codes |
| Authentication | JWT (`jsonwebtoken`) + bcrypt | Token-based auth |

---

## 13. Prisma Schema (Minimum Required)

```prisma
model Student {
  id              String         @id @default(uuid())
  name            String
  universityEmail String         @unique
  passwordHash    String
  emailVerified   Boolean        @default(false)
  registrations   Registration[]
}

model Event {
  id              String         @id @default(uuid())
  title           String
  society         String
  date            DateTime
  location        String
  capacity        Int
  availableSpots  Int
  registrations   Registration[]
}

model Registration {
  id              String   @id @default(uuid())
  studentId       String
  eventId         String
  registrationDate DateTime @default(now())
  qrCodeData      String
  qrCodeImageUrl  String
  student         Student  @relation(fields: [studentId], references: [id])
  event           Event    @relation(fields: [eventId], references: [id])

  @@unique([studentId, eventId])  // database-level duplicate prevention
}
```

---

## 14. Notes for AI Agent (Windsurf)

When generating implementation from this spec:

1. Create Prisma schema exactly as in Section 13. Run `npx prisma migrate dev`.
2. Implement `authenticateToken` middleware first. All protected routes must use it.
3. Extract `studentId` from `req.user.id` in the register endpoint — never from `req.body`.
4. Implement `registerStudent()` following the exact order of operations in Section 9.
5. Wrap the Registration insert and `availableSpots` decrement in a single Prisma `$transaction`.
6. Call `sendConfirmationEmail()` after the transaction with `Promise.resolve().then(...)` — do not await it in the request handler.
7. Use ethereal.email: call `nodemailer.createTestAccount()` on server startup and log the preview URL for each email sent.
8. Implement React components: `EventFeed` (event cards + Register button) and `MyEvents` (registered events + QR code display).
9. After successful registration, update button state in React local state immediately — do not reload the page.
10. Seed the database with at least 3 sample events and 2 sample students for demo purposes.

---

## 15. Success Criteria for Demo (Viva — 4 June 2026)

| Criterion | How to demonstrate |
|---|---|
| Student registers for event | Click Register on event with available spots → button changes to "Registered ✓" (disabled) |
| QR code generated and visible | Navigate to My Events → QR code image displayed with label "Show this QR code at check-in" |
| Email confirmation sent | Check ethereal.email preview URL logged in server console → email shows event details + calendar invite |
| Duplicate registration prevented | Click Register again on same event → error: "You are already registered for this event." |
| Full capacity prevented | Register until availableSpots = 0, then try again → error: "This event is full." |
| Guest redirected | Try to access register endpoint without JWT → redirected to login page |
| QR rollback (if testable) | Simulate QR failure → no registration record created in DB |

---

**End of Feature Spec — Version 1.1**
