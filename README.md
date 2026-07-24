# 🚨 CrashGuard: Accident Detection & Emergency Response System

> An AI-powered, real-time mobile application designed to automatically detect vehicular accidents and coordinate emergency response without requiring manual intervention, maximizing survival chances during the critical "golden hour."

<img width="1492" height="1054" alt="Poster" src="https://github.com/user-attachments/assets/018e6c0f-5c7e-42f1-890a-1b4c6dc053ec" />

## ⚙️ The Problem & Solution
Existing emergency applications rely heavily on manual SOS activation, which fails if a victim is unconscious or severely injured. **CrashGuard** solves this by continuously monitoring smartphone accelerometer sensors to detect abnormal G-force patterns. Upon detection, it automatically triggers a multi-stage emergency workflow, including real-time GPS sharing, voice snapshots, and nearest-responder routing.

## ✨ Key Features
*   **Automated Crash Detection:** Monitors G-force values in real-time, utilizing a sustained 2.5G threshold for 300ms to eliminate false positives.
*   **AI Severity Classification:** Rule-based logic categorizes accidents into *Minor*, *Moderate*, or *Severe* based on impact intensity.
*   **Nearest Responder Routing:** Implements the Haversine algorithm to instantly identify and route the closest available emergency responder via Google Maps.
*   **Automated Dispatch:** Triggers instant Twilio SMS alerts to family and Firebase Cloud Messaging push notifications to responders.

## 🛠 Technical Stack
*   **Frontend:** React Native (Expo)
*   **Backend:** Node.js, Express.js
*   **Database & Auth:** Firebase Firestore (Real-time synchronization), Firebase Authentication
*   **External APIs:** Twilio API (SMS), Google Maps API (Navigation/Routing)

---

## 📂 Repository Structure
This is a full-stack monorepo containing both the React Native mobile application and the routing backend.

*   `/mobile-app` - React Native (Expo) frontend handling UI, sensor data collection, and crash detection.
*   `/backend` - Node.js/Express routing server handling real-time dispatch, Haversine distance calculations, and Twilio integrations.

---

## 👩‍💻 My Core Contributions
As a core engineer on this project, I owned the **Location Services & Emergency Matching Infrastructure**:
*   **Dynamic Responder Matching:** Architected the backend logic utilizing the Haversine formula to calculate real-time geographical distances, minimizing dispatch latency.
*   **Data Synchronization:** Engineered the Firestore database schema to ensure instant, real-time state updates between the victim's device and the responder's dashboard.
*   **System Architecture:** Mapped the end-to-end Sequence and Activity flows to guarantee bulletproof alert delivery even under restricted network conditions.

---

## 📐 System Architecture

### High-Level Block Diagram
<img width="561" height="387" alt="system architectureCrashGuard" src="https://github.com/user-attachments/assets/87aa6e0d-a8ca-49c6-82ef-18dea9ad37ef" />


### Emergency Alert Sequence
<img width="767" height="537" alt="sequenceCrashGuard" src="https://github.com/user-attachments/assets/940f8e56-cc25-40d9-a140-d4d96b06cd0e" />

---

## 🚀 Local Setup & Installation

To run this full-stack environment locally, you will need to start both the backend server and the mobile frontend.

**1. Clone the repository**
```bash
git clone [https://github.com/yourusername/CrashGuard-Emergency-System.git](https://github.com/yourusername/CrashGuard-Emergency-System.git)
cd CrashGuard-Emergency-System
```

**2. Start backend**
cd backend
npm install
# Ensure your .env and serviceAccountKey.json are in this folder
npm start

**3. Start the mobile-app**
cd mobile-app
npm install
npx expo start
