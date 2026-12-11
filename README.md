# SafeTrack – Enterprise Employee Safety Management System (EHS)

![SafeTrack Architecture](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB.svg?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg?style=flat&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00.svg?style=flat)
![Compliance](https://img.shields.io/badge/OSHA%201910-ISO%2045001-blue.svg?style=flat)

SafeTrack is a modern, full-stack enterprise **Employee Safety Management System (EHS)** designed for proactive hazard mitigation, root-cause incident investigations, workforce training lifecycle compliance, and dynamic regulatory auditing.

---

## 🌟 Key Features

### 1. Hazard Reporting & Mitigation
- **Rich Hazard Profiling**: Title, Description, Category (Slip/Trip/Fall, Chemical, Electrical, Fire Safety, Machinery, Ergonomic, Biological, Environmental, PPE Violation), Location, Severity (Low, Medium, High, Critical), Status (Open, Under Review, In Progress, Resolved, Closed).
- **Interactive Lifecycle**: Status transitions, resolution notes, photo attachments, and direct one-click linkage to Corrective & Preventive Actions (CAPA).
- **Search & Multi-Dimensional Filters**: Filter by category, severity, status, department, or individual reporter.

### 2. Incident Investigation & Root Cause Analysis (RCA)
- **Incident Classifications**: Injury (Medical/Recordable), Near Miss, Property Damage, Equipment Failure, Unsafe Behavior.
- **RCA Investigation Workspace**: Document 5-Whys root cause analysis, immediate containment actions, witness statements, and assign lead safety investigators.
- **CAPA Integration**: Spawn corrective actions directly from incident investigations to prevent recurrence.

### 3. Safety Training & Certification Hub
- **Curriculum Catalog**: Create and maintain training programs with hour durations, validity periods (months), mandatory flags, and target department scopes.
- **Workforce Assignment**: Bulk or individual employee course enrollments with milestone due dates.
- **Lifecycle Tracking**: Automated calculation of progress percentage (0–100%), assessment scores, verifiable certificate URLs, and tracking of **Upcoming**, **Completed**, **Expired**, and **Overdue** certifications.

### 4. Real-Time Compliance Dashboard & Analytics
- **Dynamic Backend Calculations**:
  - **Overall Compliance Score (0–100%)**: Weighted algorithmic scoring factoring Training Compliance (35%), Hazard Resolution (25%), Incident Closure (25%), and CAPA Execution (15%), penalized for critical risks and overdue tasks.
  - **Training Compliance Rate (%)**
  - **Hazard Resolution Rate (%)**
  - **Incident Closure Rate (%)**
  - **Open & Critical Hazard Counts**
  - **Active Incident Investigation Counts**
  - **Overdue Corrective Action Counter**
- **Data Visualizations (Recharts)**:
  - Monthly Compliance & Incident Trend (Area Chart)
  - Hazard Category Distribution (Donut Chart)
  - Department Safety Rankings & Live Standings
  - Real-Time Activity & Audit Feed

### 5. Role-Based Access Control (RBAC) & Governance
- **Employee**: Report hazards, submit incident reports, view personal training certifications, track assigned corrective actions, and receive safety alerts.
- **Safety Officer**: Manage hazard reviews, lead RCA investigations, issue CAPA tasks, manage training records, and analyze compliance metrics.
- **Admin**: Full administrative governance across employees, departments, user credentials, audit logs, and global system settings.

### 6. System Audit Trail & Notifications
- Automated immutable logging of all creates, updates, status changes, and logins with IP logging.
- In-app notification center for new hazards, incident alerts, training reminders, and CAPA assignments.

---

## 🚀 Demo Accounts & Credentials

SafeTrack comes pre-seeded with realistic enterprise data and 1-click login profiles:

| Role | Email | Password | Full Name | Primary Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin@safetrack.com` | `Password123!` | Sarah Connor | EHS Director / Full System Admin |
| **Safety Officer** | `safety@safetrack.com` | `Password123!` | Marcus Vance | Senior Safety Officer / Lead Investigator |
| **Employee** | `employee@safetrack.com` | `Password123!` | David Miller | Production Line Lead / Staff Member |

---

## 🛠️ Technology Stack

- **Frontend**:
  - React 19 + TypeScript + Vite
  - Tailwind CSS v4 for enterprise design system
  - Lucide React icons
  - Recharts for dynamic visual analytics
  - Axios with JWT request/response interceptors
- **Backend**:
  - Python 3.10+ / FastAPI (REST API with Pydantic v2 schemas)
  - SQLAlchemy 2.0 ORM
  - SQLite (default zero-config) / PostgreSQL support
  - JWT (JSON Web Tokens) with bcrypt password hashing
  - Uvicorn ASGI Server

---

## 💻 Local Setup & Run Guide

### 1. Prerequisites
- Python 3.10+ installed
- Node.js v18+ and npm installed

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Run database migration and realistic demo seed
python -m app.seed

# Start backend server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
*Backend API will be running at:* `http://127.0.0.1:8000`
*Interactive Swagger Documentation:* `http://127.0.0.1:8000/api/docs`

### 3. Frontend Setup
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install npm packages
npm install

# Start Vite development server
npm run dev
```
*Frontend Application will be running at:* `http://localhost:5173`

---

## 📐 Project Structure

```
SafeTrack/
├── backend/
│   ├── app/
│   │   ├── core/           # Config, security (bcrypt, JWT), dependencies (RBAC)
│   │   ├── database/       # SQLAlchemy engine, session maker, Base
│   │   ├── models/         # User, Department, Employee, Hazard, Incident, Action, Training, Audit
│   │   ├── schemas/        # Pydantic v2 validation models
│   │   ├── routes/         # REST API endpoints (/auth, /hazards, /incidents, /trainings, etc.)
│   │   ├── services/       # Compliance calculation algorithms, notifications, audit logging
│   │   ├── seed.py         # Realistic demo seed data generator
│   │   └── main.py         # FastAPI application entrypoint & middleware
│   ├── requirements.txt
│   ├── .env.example
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/     # UI design system, layout, hazard/incident/training modals
│   │   ├── context/        # AuthContext, NotificationContext
│   │   ├── pages/          # Login, Register, Dashboard, Hazards, Incidents, Training, Compliance, Admin
│   │   ├── services/       # Axios API client services
│   │   ├── types/          # Full TypeScript interface definitions
│   │   ├── App.tsx         # Route tree and role guards
│   │   ├── index.css       # Tailwind CSS design tokens
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
└── README.md
```

---

## 📊 Compliance Score Algorithm

The backend calculates the composite compliance score using the following formula:

$$\text{Base Score} = (0.35 \times \text{TrainingCompliance}) + (0.25 \times \text{HazardResolution}) + (0.25 \times \text{IncidentClosure}) + (0.15 \times \text{ActionCompletion})$$

$$\text{Final Score} = \max\left(0, \min\left(100, \text{Base Score} - (3.0 \times \text{CriticalHazards}) - (2.0 \times \text{OverdueActions})\right)\right)$$

---

## 📜 Regulatory Standards Supported

- **OSHA 1910**: General Industry Safety Mandates & Hazard Communication
- **ISO 45001**: Occupational Health and Safety Management Systems
- **NFPA 101**: Life Safety Code & Emergency Egress Protocols
- **OSHA HazCom (GHS)**: Chemical Safety Data Sheets and Secondary Labeling
