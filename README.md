# Nestify — Modern Co-Living & Accommodation Ecosystem

[![CI / Test Suite](https://img.shields.io/badge/tests-109%20passed%20(13%20suites)-brightgreen.svg)](https://github.com/shudhanshu002/Nestify)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-blue.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/react-19.2.4-61DAFB.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/tailwindcss-v4.2-38B2AC.svg)](https://tailwindcss.com/)
[![Express.js](https://img.shields.io/badge/express-4.19-000000.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/mongodb-mongoose%208.2-47A248.svg)](https://www.mongodb.com/)
[![Razorpay](https://img.shields.io/badge/payments-Razorpay%20Integrated-0C2340.svg)](https://razorpay.com/)
[![License](https://img.shields.io/badge/license-MIT-purple.svg)](LICENSE)

> **Nestify** is an enterprise-grade co-living and student housing management platform. Engineered for urban hubs and student cities across India, it solves the most painful friction points in rental housing: race-condition overbookings, predatory broker fees, identity fraud, hidden charges, and neglected maintenance requests.

---

## 🌟 Why Nestify?

Finding a reliable Paying Guest (PG) accommodation or co-living space is notoriously stressful. Tenants frequently encounter:
* **Overbooking & Lost Deposits**: Two people paying for the last room at the same time, leading to manual refunds and awkward displacements.
* **Unverified Profiles**: Fake listings, unvetted roommates, and opaque ownership records.
* **Hidden Costs**: Unitemized receipts with surprise surcharges during check-in.
* **Communication Gaps**: Slow maintenance response times and no documented proof of service issues.

**Nestify** replaces offline, fragmented workflows with an atomic, transparent digital ecosystem connecting **Residents**, **Property Owners / Landlords**, and **Platform Administrators**.

---

## 🚀 Key Highlights & Architecture

```
                    ┌───────────────────────────────────────────────┐
                    │               NESTIFY PLATFORM                │
                    └───────────────────────┬───────────────────────┘
                                            │
        ┌───────────────────────────────────┼───────────────────────────────────┐
        ▼                                   ▼                                   ▼
┌──────────────────┐               ┌──────────────────┐                ┌──────────────────┐
│   RESIDENT HUB   │               │   OWNER PORTAL   │                │   ADMIN ENGINE   │
├──────────────────┤               ├──────────────────┤                ├──────────────────┤
│ • Smart Search   │               │ • Multi-Unit PG  │                │ • KYC Verification│
│ • WhatsApp OTP   │               │ • Commercial Deal│                │ • Fraud Monitor  │
│ • Zero-Lock Pay  │               │ • Auto-Invoicing │                │ • SuperAdmin Ops │
│ • Live Chat      │               │ • Maintenance Ops│                │ • Platform Ledger│
│ • Ticket Manager │               │ • Inventory Sync │                │ • Global Stats   │
└──────────────────┘               └──────────────────┘                └──────────────────┘
```

### 1. 🛡️ Concurrency-Protected Booking Engine (Zero Overbooking)
* **Resource Mutex Locks (`roomMutex.acquire`)**: High-throughput atomic serialization ensures that when multiple tenants attempt to book the final room simultaneously, one receives the secured lock while others are notified immediately with live availability updates.
* **Idempotency Safeguard**: Every booking attempt carries an `Idempotency-Key` preventing accidental double-charges on network glitches or rapid double-clicks.
* **Dual-Booking Conflict Guard**: Proactively prevents the same user from accidentally reserving duplicate overlapping dates for the same room.

### 2. 📱 Multi-Tier Identity Verification & Indian Telecom Compliance
* **Instant WhatsApp OTP (UltraMsg & Fallbacks)**: Seamless phone verification delivered directly over WhatsApp in seconds — eliminating flaky SMS gateway delays.
* **Aadhaar & Government ID Verification**: Indian telecom-compliant 12-digit Aadhaar input with automatic 8-digit masking (`•••• •••• 1234`) and document proof audits.
* **Live Anti-Spoof Selfie Challenge**: In-browser camera integration with active liveness validation.
* **Student & Corporate Credentials**: College and workplace ID verification for trusted community badges.

### 3. 💳 Razorpay Payments & Mathematical Receipt Balancing
* **Full Razorpay SDK Checkout**: Secure card, UPI, NetBanking, and wallet payments for initial bookings, monthly rents, and stay extensions.
* **HMAC-SHA256 Cryptographic Verification**: Server-side timing-safe signature checks (`crypto.timingSafeEqual`) prevent tampering.
* **GST-Compliant Itemized Receipts**: Precise mathematical breakdown covering Base Rent, SAC 996311 GST, platform assurance, and deposit balances down to the exact rupee without rounding drifts.
* **Interactive Receipt Modal**: Instant printable and downloadable tax invoices with live QR validation.

### 4. 🏢 Landlord Commercial Partnerships & Property Engine
* **Flexible Revenue Models**:
  * **Annual Token Agreement**: Predictable flat licensing fees with yearly validity.
  * **Pay-As-You-Earn Commission**: 10% performance-based commission per confirmed resident.
* **Digital Commercial Seal**: Formalized agreement review with unique agreement references and instant contract generation.
* **Dynamic Inventory Control**: Manage Single, Double, Triple sharing, and Luxury Suites with real-time occupancy counts.

### 5. 💬 Real-Time Chat & Contact Privacy Filter
* **Socket.io Powered Live Messaging**: Direct two-way communication between residents and verified property managers.
* **Contact Shielding Engine**: Built-in privacy regex hooks automatically flag and mask phone numbers (`+91...`, 10-digit Indian mobiles) and email addresses in pre-booking chats to protect against off-platform scams.

### 6. 🛠️ Resident Maintenance Hub & Stay Extensions
* **6-Category Ticketing**: Tenants log issues for Plumbing, Wi-Fi, Electrical, Appliances, Hygiene, or Security with priority levels and photo evidence.
* **Resolution Workflow**: Owners acknowledge and resolve tickets; residents confirm satisfaction with a 1–5 star rating.
* **1-Click Stay Extension**: Residents can extend their booking with pro-rata rent calculation and instant Razorpay payment.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite v8, Tailwind CSS v4, Lucide Icons, Leaflet Maps, TanStack Query |
| **Backend** | Node.js (ES Modules), Express.js, Socket.io, Mongoose (MongoDB ODM) |
| **Authentication & Security** | JWT (JSON Web Tokens), Google OAuth 2.0, bcryptjs, Helmet, HPP, Express Rate Limit, Mongo Sanitize |
| **Payments** | Razorpay Node SDK, Razorpay Checkout JS, HMAC SHA-256 Signature Verification |
| **Communications & OTP** | UltraMsg (WhatsApp API), Twilio, Meta Cloud API, Fast2SMS, 2Factor, Nodemailer |
| **Media Storage** | Cloudinary CDN with Multer Storage |
| **Testing Suite** | Jest (ESM VM Modules), Supertest, 13 test suites (109 passing tests) |

---

## 📁 Repository Structure

```text
pg-finder/
├── backend/
│   ├── src/
│   │   ├── config/             # Database connection, Cloudinary, Razorpay config
│   │   ├── controllers/        # Auth, Bookings, Payments, Properties, KYC, Chat, Tickets
│   │   ├── middleware/         # JWT Auth, Role Authorize, Error Handler, Mutex Locks
│   │   ├── models/             # User, Property, Room, Booking, Payment, Ticket, Message
│   │   ├── routes/             # REST API endpoint declarations
│   │   ├── services/           # Razorpay, WhatsApp (UltraMsg), Email, Mutex service
│   │   ├── utils/              # Database seeder, mathematical receipt calculator
│   │   └── server.js           # Server bootstrap & Socket.io integration
│   ├── tests/                  # 13 Jest test suites (109 automated unit/integration tests)
│   ├── .env.example            # Environment variables blueprint
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios API client with interceptors
│   │   ├── components/         # Modals, Navbar, ReceiptModal, RoomCard, Guards
│   │   ├── context/            # AuthContext, ChatContext, ToastContext
│   │   ├── pages/              # Explore, PropertyDetail, BookingConfirmation, KYC, Dashboards
│   │   ├── utils/              # Razorpay checkout launcher, receipt generators
│   │   ├── App.jsx             # React Router v7 routes & layout setup
│   │   └── main.jsx            # Entry point
│   ├── .env.example            # Frontend environment configuration
│   └── package.json
│
└── README.md                   # Project documentation
```

---

## ⚡ Quick Start & Local Setup

### Prerequisites
* **Node.js**: `v18.0.0` or higher
* **MongoDB**: A running local MongoDB instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster URI
* **Git**

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/shudhanshu002/Nestify.git
cd Nestify
```

---

### Step 2: Configure the Backend

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create your `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

3. Update your `.env` with your credentials:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/nestify
   JWT_SECRET=super_secret_jwt_key_change_in_production

   # Cloudinary (for property images & document uploads)
   CLOUDINARY_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret

   # WhatsApp OTP Gateway (UltraMsg - 2 min setup, no business approval needed)
   ULTRAMSG_INSTANCE_ID=instanceXXXXX
   ULTRAMSG_TOKEN=your_ultramsg_token

   # Razorpay Payment Gateway
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_secret
   ```

4. Seed the database with ready-to-test properties, rooms, and users:
   ```bash
   npm run seed
   ```

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   > Backend runs at `http://localhost:5000`

---

### Step 3: Configure the Frontend

1. Open a new terminal window, navigate to the frontend directory, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Create your frontend `.env` file:
   ```bash
   cp .env.example .env
   ```

3. Configure your API endpoint in `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
   ```

4. Launch the frontend development server:
   ```bash
   npm run dev
   ```
   > Frontend runs at `http://localhost:5173`

---

## 🧪 Automated Testing Suite

Nestify maintains rigorous quality assurance with **13 dedicated test suites** and **109 unit & integration tests** covering concurrency locks, cryptographic signatures, mathematical billing balance, and access controls:

```bash
cd backend
npm test
```

### Test Coverage Highlights
```text
PASS  tests/auth.test.js
PASS  tests/auth.middleware.test.js
PASS  tests/booking.receipt.test.js
PASS  tests/commercial.deal.test.js
PASS  tests/chat.privacy.test.js
PASS  tests/frontend.receipt.test.js
PASS  tests/maintenance.visit.test.js
PASS  tests/notification.error.test.js
PASS  tests/property.inventory.test.js
PASS  tests/razorpay.payment.test.js
PASS  tests/review.test.js
PASS  tests/room.booking.service.test.js
PASS  tests/user.verification.test.js

Test Suites: 13 passed, 13 total
Tests:       109 passed, 109 total
Snapshots:   0 total
Time:        ~14s
```

---

## 🔑 Demo Seed Accounts

When you run `npm run seed` in `backend`, the following pre-configured accounts are initialized with password **`password123`**:

| Role | Email | Password | Intended Workflow |
|---|---|---|---|
| **Super Admin** | `admin@pgfinder.com` | `password123` | Platform governance, KYC approvals, dispute oversight |
| **Property Owner** | `ananya@pgowner.com` | `password123` | Listing properties, managing rooms, maintenance tickets |
| **Resident / Tenant** | `sudha@test.com` | `password123` | Searching rooms, booking stay, paying rent, filing tickets |
| **Corporate Admin** | `owner@royalhotels.com` | `password123` | Managing co-living building chains and multi-staff accounts |

---

## 📡 Core API Reference

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Register new user (Tenant or Owner) | Public |
| `POST` | `/api/v1/auth/login` | Authenticate user & issue JWT | Public |
| `GET` | `/api/v1/properties` | Search & filter properties with geo-coordinates | Public |
| `POST` | `/api/v1/bookings/initiate` | Lock room inventory for 5-minute checkout window | Private (Tenant) |
| `POST` | `/api/v1/bookings` | Confirm booking atomically with idempotency protection | Private (Tenant) |
| `POST` | `/api/v1/payments/create-order` | Generate Razorpay order ID | Private |
| `POST` | `/api/v1/payments/verify` | Verify cryptographic HMAC payment signature | Private |
| `GET` | `/api/v1/bookings/:id/receipt` | Generate mathematical tax invoice with SAC breakdown | Private |
| `POST` | `/api/v1/kyc/phone/send-otp` | Dispatch WhatsApp OTP via UltraMsg gateway | Private |
| `POST` | `/api/v1/kyc/phone/verify-otp` | Validate 6-digit WhatsApp OTP | Private |
| `POST` | `/api/v1/kyc/identity` | Upload Aadhaar / Govt ID for compliance review | Private |
| `POST` | `/api/v1/tickets` | Raise maintenance ticket with photo evidence | Private (Resident) |
| `PATCH`| `/api/v1/tickets/:id/resolve` | Mark ticket resolved with owner response | Private (Owner) |

---

## 🔒 Security & Privacy Best Practices

* **Timing-Safe Verification**: HMAC-SHA256 signatures are evaluated using `crypto.timingSafeEqual` to thwart timing-attack vulnerabilities.
* **HTTP Hardening**: Configured with `helmet` headers, HTTP Parameter Pollution (`hpp`) guards, and query injection prevention via `express-mongo-sanitize`.
* **Rate Limiting**: Protects sensitive endpoints (login, OTP dispatch, payment order creation) against brute-force attacks.
* **Aadhaar Privacy**: Complete Aadhaar numbers are never stored in plaintext — strict 8-digit masking ensures full regulatory compliance.
* **Zero Trust File Uploads**: Cloudinary handles multi-part uploads with restricted file types (JPEG, PNG, WebP, PDF) and automatic optimization.

---

## 🤝 Contributing

Contributions make the open-source community an inspiring place to learn, create, and build. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m "feat: add some AmazingFeature"`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<p align="center">
  Built with ❤️ for hassle-free co-living in India.
</p>
