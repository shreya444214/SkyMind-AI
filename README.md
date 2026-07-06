# SkyMind AI ✈️ — Enterprise Aviation Intelligence Platform

> **Multi-Tenant AI-Powered Airline Operations Platform** built with Next.js 16, FastAPI, MongoDB Atlas, and AWS Cloud infrastructure.

![SkyMind AI](https://img.shields.io/badge/SkyMind-AI-gold?style=for-the-badge&logo=airplane)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?style=for-the-badge&logo=fastapi)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb)
![AWS](https://img.shields.io/badge/AWS-App_Runner-FF9900?style=for-the-badge&logo=amazon-aws)

---

## 🌐 Live Architecture

```
React Frontend (Next.js 16)
         │
    AWS Amplify
         │
    API Gateway
         │
  FastAPI Backend (AWS App Runner)
         │
  ┌──────┴──────────────────────────────┐
  │              │                      │
MongoDB Atlas  Amazon S3          AWS Lambda
  │              │                      │
  └──────────────┴──────────────────────┘
                 │
     SageMaker ML + CloudWatch + SNS
```

---

## ✨ Core Features

| Module | Description |
|:---|:---|
| 🛬 **Executive Dashboard** | Live KPIs — flights, revenue, passengers, CSAT |
| 🌍 **Global Live Radar** | Full Continent→Country→State→City→Airport hierarchy + universal search |
| ✈️ **Flight Management Desk** | Dispatcher console with CRUD, delay logging, live ADS-B data |
| 🤖 **Digital Twin Hub** | Virtual gate matrix, airframe telemetry, real-time runway status |
| 🧠 **AI Simulator** | Disruption scenario modelling with financial impact forecasting |
| 📈 **AutoML & Forecast** | XGBoost delay prediction, SHAP explainability, LSTM demand forecasting |
| 📡 **IoT Telemetry** | Live aircraft sensor streams (EGT, cabin pressure, fan vibration) |
| 🌿 **Sustainability** | SAF blend ratio optimizer, carbon intensity tracking |
| ☁️ **AWS Cloud Control Center** | IoT Core, DynamoDB, SageMaker, S3, Kinesis, Lambda, CloudWatch |
| 📊 **Live Data Sources** | OpenSky ADS-B, AviationStack, OpenWeather, OurAirports, OpenFlights |

---

## 🏗️ Multi-Tenant Airlines Supported

| Airline | Code | Hub | Theme |
|:---|:---:|:---:|:---|
| 🇶🇦 Qatar Airways | QR | DOH | Burgundy / Gold |
| 🇦🇪 Emirates | EK | DXB | Emirates Gold |
| 🇦🇪 Etihad Airways | EY | AUH | Etihad Blue |
| 🇮🇳 IndiGo | 6E | DEL | IndiGo Blue |
| 🇮🇳 Air India | AI | DEL | Air India Red |
| 🇸🇬 Singapore Airlines | SQ | SIN | Singapore Blue |
| 🇺🇸 Delta Air Lines | DL | ATL | Delta Red |
| 🇩🇪 Lufthansa | LH | FRA | Lufthansa Navy |
| 🇬🇧 British Airways | BA | LHR | BA Blue |

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.11+**
- **Node.js 18+**
- **MongoDB Atlas** account (or local MongoDB)

### 1. Clone the Repository

```bash
git clone https://github.com/shreya444214/SkyMind-AI.git
cd SkyMind-AI
```

### 2. Backend Setup (FastAPI)

```bash
cd backend

# Create & activate virtual environment
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, etc.

# Start the FastAPI server
uvicorn app.main:app --reload
# → Runs at http://localhost:8000
```

### 3. Frontend Setup (Next.js)

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
# → Runs at http://localhost:3000
```

### 4. Seed the Database (optional)

```bash
cd backend
python scripts/seed_data.py
```

### 5. Demo Credentials

| Role | Email | Password |
|:---|:---|:---|
| Admin | admin@skymind.ai | admin123 |
| Analyst | analyst@skymind.ai | analyst123 |

---

## 🗂️ Project Structure

```
SkyMind-AI/
├── backend/                  # FastAPI Python backend
│   ├── app/
│   │   ├── main.py           # Application entry point
│   │   ├── core/             # Config, DB, security, exceptions
│   │   ├── auth/             # JWT authentication & RBAC
│   │   ├── flights/          # Flight routes, live ADS-B, weather
│   │   ├── passengers/       # Passenger management
│   │   ├── aircraft/         # Aircraft fleet management
│   │   └── ...
│   ├── scripts/
│   │   └── seed_data.py      # Database seeder (50+ flights, 200+ passengers)
│   ├── Dockerfile            # Multi-stage production Docker build
│   └── requirements.txt
│
├── frontend/                 # Next.js 16 App Router frontend
│   ├── src/
│   │   ├── app/              # Next.js pages (App Router)
│   │   │   └── (dashboard)/  # Dashboard route group
│   │   │       ├── executive/   # KPI Executive Dashboard
│   │   │       ├── map/         # Global Live Radar
│   │   │       ├── flights/     # Flight Management Desk
│   │   │       ├── aws/         # AWS Cloud Control Center
│   │   │       └── ...
│   │   ├── components/
│   │   │   ├── layout/       # Navbar, Sidebar
│   │   │   └── map/          # FlightMapContainer, AeroBot
│   │   ├── lib/
│   │   │   ├── globalLocations.ts  # Master aviation DB (8 continents, 250+ airports)
│   │   │   └── api.ts              # Axios API client
│   │   └── store/
│   │       ├── tenantStore.ts  # Multi-tenant Zustand state
│   │       └── authStore.ts    # Authentication Zustand state
│   └── package.json
│
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions → AWS App Runner CI/CD
│
└── README.md
```

---

## ☁️ AWS Cloud Architecture

| Component | AWS Service |
|:---|:---|
| Frontend Hosting | AWS Amplify |
| Backend API | AWS App Runner / ECS Fargate |
| Database | MongoDB Atlas |
| File Storage | Amazon S3 Data Lake |
| Scheduled Jobs | AWS Lambda + EventBridge |
| ML Inference | Amazon SageMaker |
| Notifications | Amazon SNS |
| Monitoring | Amazon CloudWatch |
| CI/CD | GitHub Actions → Amazon ECR |

---

## 📡 Live Data APIs

| Data | Source |
|:---|:---|
| Live Aircraft ADS-B | OpenSky Network |
| Flight Status & Delays | AviationStack, AeroDataBox |
| Aviation Weather METAR | OpenWeather, Open-Meteo |
| Global Airports (40,000+) | OurAirports, OpenFlights |
| Airlines (7,000+) | OpenFlights |
| Time Zones | TimeZoneDB |
| World Maps | Leaflet + OpenStreetMap (CartoDB Dark) |

---

## 🛠️ Tech Stack

**Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, Zustand, Recharts, Leaflet.js, Framer Motion

**Backend:** FastAPI, Python 3.11, Motor (async MongoDB), PyJWT, Passlib, Uvicorn

**Database:** MongoDB Atlas (Multi-tenant single-table design)

**Cloud:** AWS App Runner, Amazon S3, SageMaker, IoT Core, Lambda, CloudWatch, SNS

**DevOps:** Docker, GitHub Actions, Amazon ECR

---

## 👩‍💻 Author

**Shreya** — [@shreya444214](https://github.com/shreya444214)

> *"AeroIntel AI — Where Aviation Meets Intelligence."*
