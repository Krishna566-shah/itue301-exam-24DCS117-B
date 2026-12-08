# MediSlot — Clinic Appointment Booking System

Set B practice project for ITUE301. MediSlot lets patients register and book appointments, prevents a doctor/time-slot double booking, and lets doctors advance visit status.

## Technology

- **Frontend:** React 18, Vite, React Router, Context API, `fetch()`
- **Backend:** Node.js, Express, JWT (`jsonwebtoken`), bcrypt, custom middleware
- **Database:** MongoDB with Mongoose; the MongoDB collections are named exactly `User`, `Doctor`, and `Appointment`
- **Performance and background work:** `node-cache` (60-second TTL) and a shared in-process Node.js `EventEmitter`
- **API client:** Thunder Client in VS Code. Import the Postman v2.1 collection in `.vscode/medislot_api_collection.postman_collection.json`.

## Requirements

Install Node.js 20 or newer, npm, and MongoDB Community Server (or use an Atlas connection string). Start the local MongoDB service before starting the API. Thunder Client is available as a VS Code extension; Git is needed for version control.

## Installation and running

1. Copy `backend/.env.example` to `backend/.env`. Set `MONGO_URI`, a long random `JWT_SECRET`, and `PORT`. To seed a doctor login as well as doctor records, set `SEED_DOCTOR_EMAIL`, `SEED_DOCTOR_PASSWORD`, and `SEED_DOCTOR_PHONE`. Keep `.env` private; it is ignored by Git.
2. In a terminal:

   ```powershell
   cd backend
   npm install
   npm run seed
   npm start
   ```

   The API starts at `http://localhost:5000`. `npm run seed` adds three doctors (including one unavailable) and creates the optional doctor account from the `.env` values. It is safe to run again.
3. Open a second terminal:

   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

   Open the Vite URL (normally `http://localhost:5173`). Change `VITE_API_URL` in `frontend/.env` only if the API runs at another URL. The frontend has a fallback to `http://localhost:5000/api/v1`.
4. Create a patient through the Login page. To use the Doctor Panel, seed the optional doctor account, then sign in with the email/password set in `backend/.env`. Patient registration always creates a `patient`, even if a client sends another role.

Production build:

```powershell
cd frontend
npm run build
npm run preview
```

Backend tests:

```powershell
cd backend
npm test
```

## Folder structure

```text
ITUE304/
├── .vscode/                    Thunder Client import files
├── backend/
│   ├── config/db.js             Mongoose connection
│   ├── constants/               Shared appointment time-slot list
│   ├── events/                  Shared appointment EventEmitter
│   ├── listeners/               Asynchronous reminder listener
│   ├── middleware/              Logger, JWT/role guards, validation, errors
│   ├── models/                  User, Doctor, Appointment schemas
│   ├── routes/                  Auth, doctor, appointment REST routes
│   ├── test/                    Appointment request validation tests
│   ├── utils/                   Async route wrapper and doctor cache
│   ├── .env.example
│   ├── seed.js                  Three doctor records and optional doctor login
│   └── server.js
├── frontend/
│   ├── src/components/          NavBar, ProtectedRoute, AppointmentCard
│   ├── src/context/             Shared auth state and API URL
│   ├── src/pages/               Login, booking, appointments, doctor panel
│   ├── src/App.jsx              Client-side routes and lazy route
│   └── .env.example
└── README.md
```

## Routes and API

Every API endpoint is under `/api/v1`. Authentication uses `Authorization: Bearer <JWT>`; tokens expire after one hour. Protected requests first use `auth_guard`; role-specific endpoints also use `authorize`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a patient with a bcrypt-hashed password |
| POST | `/auth/login` | Public | Check credentials and issue a JWT |
| GET | `/doctors` | Public | List doctors; response has `X-Cache: MISS` or `HIT` |
| PATCH | `/doctors/:id` | Doctor | Toggle availability and invalidate cached doctor data |
| POST | `/appointments` | Patient | Validate, price and book an appointment |
| GET | `/appointments/my` | Patient | List the signed-in patient's appointments and populate doctor details |
| PATCH | `/appointments/:id/cancel` | Owner | Cancel an appointment only while it is `booked` |
| PATCH | `/appointments/:id/status` | Doctor | Advance one step: `booked` → `checked-in` → `in-consultation` → `completed` |

Unknown routes and errors return JSON shaped as `{ "success": false, "message": "..." }`. Database validation errors include a message list; duplicate keys return 409 and invalid ObjectIds return 400. Password hashes are never returned.

## MongoDB and booking rules

All three Mongoose schemas use timestamps and schema validation. `User` requires a valid unique lowercase email, a 10-digit phone and a hashed password (`select: false`). `Doctor.consultationFee` is between ₹100 and ₹5000. `Appointment` validates the time-slot, visit-type and status enums and has indexes on `{ doctorId, date, timeSlot }` and `{ patientId, date: -1 }`.

The appointment date is normalized to UTC midnight. Allowed slots are `09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30`. In-person fee equals the doctor's consultation fee; video fee is 80%, rounded to the nearest rupee. The backend ignores any client-supplied fee. A non-cancelled appointment in the same doctor/date/slot returns 409. Cancelling a `booked` appointment releases that slot.

## Testing with Thunder Client

1. Open Thunder Client in VS Code and import `.vscode/medislot_api_collection.postman_collection.json` (Postman collection format). Import `.vscode/medislot_local.postman_environment.json` as the environment.
2. Edit the environment's `booking_date` to a future `YYYY-MM-DD`. Run **List doctors**, copy an available doctor's `_id` into `doctor_id`, and log in/register a patient. Copy the returned JWT into `patient_token`.
3. For doctor-only calls, use the seeded doctor email and `SEED_DOCTOR_PASSWORD` from your local `.env`, then copy its token into `doctor_token`. Do not put that password in this repository.
4. Run **Book appointment** (201), then **Book same slot again** with the same doctor/date/slot (409). Use the created appointment Mongo `_id` for `appointment_id`; `appointmentNo` is the human-readable ID, not the Mongo `_id`.
5. Run **List doctors** once for a MISS and again for a HIT. Toggle availability with the doctor token, then run **List doctors** again; it should be a MISS with the changed availability.
6. To test status, start with a booked appointment and submit one next status at a time. Skips/backward transitions return 400. A patient may cancel only their own booked appointment.

The collection contains requests for health, registration/login, doctor list/cache invalidation, booking/conflict, appointment listing/cancellation/status and a 404 response.

## Richardson Maturity Model

The API reaches **Level 2**: it exposes resource-oriented URLs, uses HTTP methods for actions and returns JSON with meaningful HTTP status codes.  
It does not implement Level 3 hypermedia links/HATEOAS; clients know the routes in advance.

## Performance evidence

### Lazy-loaded Doctor Panel bundle

The baseline measurement was made with `DoctorPanel` imported statically, then compared with the production build after using `React.lazy` and `Suspense`. Sizes are Vite's actual minified JavaScript output (uncompressed); the Doctor Panel module is not part of the initial page request after lazy loading.

| Build | Main entry JS | Main entry gzip | Separate DoctorPanel JS |
|---|---:|---:|---:|
| Before lazy loading | 199.66 kB | 65.02 kB | — |
| After lazy loading | 200.34 kB | 65.44 kB | 0.72 kB (0.38 kB gzip) |

This small route component means the lazy loader adds a little entry overhead, but the Doctor Panel bytes are requested only after opening `/doctor`. Vite's production output names the separate file `doctor_panel-<hash>.js`; the browser dev server also showed the `doctor_panel.jsx` module request only after opening that route.

### Doctor list response time

Measured three sequential local HTTP requests per cache state using Node's `fetch()` and `performance.now()`. Before each MISS, the doctor availability endpoint invalidated the cache. Times are milliseconds from this local machine and are not a cross-machine benchmark.

| Request | Run 1 | Run 2 | Run 3 | Average |
|---|---:|---:|---:|---:|
| MISS (MongoDB read) | 6.25 ms | 7.11 ms | 4.41 ms | 5.92 ms |
| HIT (in-memory cache) | 2.50 ms | 2.26 ms | 1.93 ms | 2.23 ms |

The local cache hits were faster in this run because they avoided a MongoDB read; results depend on machine and database load.

### Reminder event evidence

The live API test returned 201 before the asynchronous two-second reminder completed. Server console evidence (the path is the full request URL):

```text
[POST] [/api/v1/appointments] [201] [23 ms]
[REMINDER] done 2026-12-08T08:17:11.800Z MS17967178297758393 (Dr. Asha Mehta, 2026-12-10 12:00)
```

The response logger runs on `res.finish`; the reminder listener is not awaited by the request handler.

### Scaling analysis

With three backend instances, each `node-cache` is private and can return stale/inconsistent doctors; use shared Redis with coordinated invalidation. An in-process EventEmitter only reaches listeners on the instance that received the booking; use a durable shared queue/broker and idempotent workers.  
Two instances can both pass the check-then-insert slot query at once; protect reservations with an atomic database transaction/unique reservation record (and retry conflicts). Keep API instances stateless: shared cache, durable messaging and the common database—not process memory—hold cross-instance state.

## Evidence and submission

The UI, API and cache were exercised against the local MongoDB service during implementation. For the faculty report, capture the requested Thunder Client request/response screens, a production build output screen, Chrome Network with **Slow 3G** showing the Doctor Panel chunk fetched only on `/doctor`, the request/reminder console order, and MongoDB Compass showing a saved appointment. Those captures should come from the actual local run; do not treat the README measurements as universal. The required faculty filename is `24DCS117_SetB_Report.pdf`; the accompanying detailed Word report is `24DCS117_SetB_Report.docx`.
