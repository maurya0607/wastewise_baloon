# WasteWise — Intelligent Waste Management & Collection System

> **Smart Bins. Smarter Collection. Cleaner Cities.**  
> Built by **Team Shadow** (Vishal Maurya & Mansi Revadkar) for **BALoon National Hackathon 2.0**.

---

## Live Links

- **Frontend (Vercel):** https://wastewise-iot-collection.vercel.app
- **Backend API (Render):** https://wastewise-iot-collection.onrender.com
- **API Health Check:** https://wastewise-iot-collection.onrender.com/api/health

---

## Overview

Fixed waste collection schedules often leave high-fill bins overflowing while low-fill bins are serviced unnecessarily. **WasteWise** is an IoT-enabled waste monitoring and collection-planning platform that converts ultrasonic sensor distance readings into estimated fill percentages, classifies bin status (`Normal`, `Attention`, `Critical`), and ranks bins using an **explainable Collection Priority Score (0–100)**.

## Core Features

- **Ultrasonic Sensor → Fill %:** Converts sensor distance (`distanceCm`) into fill percentage (0–100%), supporting both physical ESP32/Arduino hardware and clearly labelled simulated readings (`isSimulated: true`).
- **Configurable Status & Alerts:** Classifies bins as `Normal` (< 60%), `Attention` (60–79%), or `Critical` (≥ 80%) with action-oriented `recommendedAction` guidance.
- **Explainable Priority Engine:** Calculates a deterministic 0–100 priority score combining:
  - **Fill Level** (0–60 pts)
  - **Urgency / Alert Status** (0–25 pts)
  - **Time Since Last Service** (0–15 pts)
- **Full-Stack Dashboard:** Role-based dashboards, Smart Bin registry, Priority Collection Queue, Route & Map view, Analytics, and Support Tickets.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js, TypeScript, Tailwind CSS, Vite |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Mongoose) |
| **Hosting** | Vercel (Frontend) + Render (Backend) |

## Local Setup

### 1. Backend
```bash
cd backend
npm install
# Create .env with MONGODB_URI, JWT_SECRET, PORT=5000
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

**Team Shadow** • Vishal Maurya (Team Leader) • Mansi Revadkar
