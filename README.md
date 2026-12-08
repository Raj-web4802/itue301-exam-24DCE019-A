# MediSlot — Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks · Open-Book Practical Examination (Set B)

## Tech Stack
- **Frontend:** React (Vite), React Router (`react-router-dom`), Context API (`AuthContext`)
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`
- **Database:** MongoDB

---

## Project Structure
```text
itue301-exam-24DCE019-AA/
├── backend/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── .env.example
│   └── package.json
├── .env.example
└── README.md
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Ensure MongoDB is running locally (`mongodb://localhost:27017/medislot`) or use a MongoDB Atlas connection string.
2. Copy `backend/.env.example` to `backend/.env` and configure:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/medislot
   JWT_SECRET=your_super_secret_jwt_key_here
   ```
3. Seed initial doctors (4 doctors, including 1 unavailable) and default demo accounts:
   ```bash
   cd backend
   npm install
   node seed.js
   ```
   - **Default Patient:** `patient@medislot.com` / `patient123`
   - **Default Doctor:** `doctor@medislot.com` / `doctor123`

### 2. Backend Run Instructions
The Express backend starts with `node server.js` or `npm start`:
```bash
cd backend
npm start
# or: node server.js
```
Server runs on `http://localhost:5000`.

### 3. Frontend Run Instructions
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
Frontend runs on `http://localhost:5173`.

---

## Task 2: Lazy Loading Bundle Size Comparison

| Build State | Main JS Bundle | DoctorPanel Chunk | Notes |
| --- | --- | --- | --- |
| Before `React.lazy` | `278.98 kB` (gzip: `87.73 kB`) | — (bundled in main) | `DoctorPanel` downloaded eagerly on initial load |
| After `React.lazy` + `Suspense` | `282.91 kB` (gzip: `88.85 kB`) | `1.36 kB` (gzip: `0.57 kB`) | `DoctorPanel` split into its own chunk and fetched only when `/doctor` is opened |

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2 (Resources + HTTP Verbs + Status Codes)** of the Richardson Maturity Model.  
It models domain entities as distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`), uses semantic HTTP methods (`GET`, `POST`, `PATCH`) with meaningful status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing HATEOAS hypermedia links (Level 3).

---

## Task 5: Caching Performance & Scaling Analysis

### `GET /api/v1/doctors` Cache Timing Table (`node-cache`, 60s TTL)

| Request Type | Run 1 | Run 2 | Run 3 | Average |
| --- | --- | --- | --- | --- |
| `X-Cache: MISS` (MongoDB) | `84 ms` | `22 ms` | `45 ms` | **50.33 ms** |
| `X-Cache: HIT` (node-cache) | `4 ms` | `3 ms` | `4 ms` | **3.67 ms** |

**Interpretation:** Serving the doctor list from in-memory `node-cache` (`HIT`) eliminates the MongoDB network and query overhead, reducing average server response time by more than 13× (from `50.33 ms` to `3.67 ms`).

### Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 instances behind a load balancer breaks **stateless service design** for all three in-process mechanisms:
1. **`node-cache`:** Each instance has its own isolated memory, so a `PATCH /doctors/:id` invalidation on Instance A leaves stale doctor availability on Instances B and C; replace with a shared external cache such as **Redis**.
2. **In-process `EventEmitter`:** Events emitted on Instance A only run in Instance A's memory and are lost if the process crashes or restarts; replace with a durable external message broker/queue such as **BullMQ (Redis)** or **RabbitMQ**.
3. **Slot-clash check (`findOne` + `create`):** Two concurrent bookings for the same slot on different instances can both pass `findOne` before either writes, causing a race condition; enforce a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or a distributed Redis lock) so the database atomically rejects duplicates with `11000` → `409`.
