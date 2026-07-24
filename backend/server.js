// CrashGuardBackend/server.js — FINAL VERSION
// Uses Expo Push API for notifications + Twilio for SMS

const express = require("express");
const cors    = require("cors");
const axios   = require("axios");
const admin   = require("firebase-admin");
const twilio  = require("twilio");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ── Firebase Admin ────────────────────────────────────────
const serviceAccount = require("./serviceAccountKey.json");
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
console.log("✅ Firebase Admin ready");

// ── Twilio ────────────────────────────────────────────────
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);
console.log("✅ Twilio ready");

// ── Health check ──────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "CrashGuard backend running ✅", time: new Date().toISOString() });
});

// ── POST /crash-alert ─────────────────────────────────────
app.post("/crash-alert", async (req, res) => {
  const {
    alertId, severity, gForce, location,
    userName, familyPhone, responderFcmToken,
  } = req.body;

  console.log("🚨 Alert received:", { alertId, severity, userName });
  const results = { push: null, sms: null };

  // ── 1. Expo Push Notification to responder ────────────
  if (responderFcmToken) {
    try {
      const sevEmoji = { severe:"🔴", moderate:"🟠", minor:"🟡" }[severity] || "🚨";

      const response = await axios.post(
        "https://exp.host/--/api/v2/push/send",
        {
          to:       responderFcmToken,
          title:    `${sevEmoji} ${(severity||"").toUpperCase()} Crash Alert`,
          body:     `${userName || "Someone"} needs help. Tap to respond now.`,
          sound:    "default",
          priority: "high",
          data: {
            alertId:  String(alertId  || ""),
            severity: String(severity || ""),
            lat:      String(location?.lat || ""),
            lng:      String(location?.lng || ""),
            type:     "CRASH_ALERT",
          },
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Accept":       "application/json",
            "Accept-Encoding": "gzip, deflate",
          },
        }
      );

      const pushData = response.data?.data;
      if (pushData?.status === "ok") {
        results.push = { success: true };
        console.log("✅ Expo push sent to responder");
      } else {
        results.push = { success: false, error: pushData?.message || "Unknown error" };
        console.log("❌ Expo push failed:", pushData);
      }

    } catch (e) {
      results.push = { success: false, error: e.message };
      console.log("❌ Push error:", e.message);
    }
  } else {
    results.push = { success: false, error: "No FCM token provided" };
    console.log("⚠️ No FCM token");
  }

  // ── 2. Twilio SMS to family ───────────────────────────
  if (familyPhone && location?.lat && location?.lng) {
    try {
      const mapsLink = `https://maps.google.com/?q=${location.lat},${location.lng}`;
      const message  =
        `EMERGENCY: ${userName || "Your contact"} may have been in a ` +
        `${severity || "serious"} accident.\n` +
        `Live location: ${mapsLink}\n- CrashGuard App`;

      await twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to:   familyPhone,
      });

      results.sms = { success: true };
      console.log("✅ SMS sent to family:", familyPhone);
    } catch (e) {
      results.sms = { success: false, error: e.message };
      console.log("❌ SMS failed:", e.message);
    }
  } else {
    results.sms = { success: false, error: "No family phone or location" };
  }

  res.json({ success: true, results });
});

// ── POST /test-push ───────────────────────────────────────
// Test push notification to a specific Expo token
app.post("/test-push", async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "token required" });

  try {
    const response = await axios.post(
      "https://exp.host/--/api/v2/push/send",
      {
        to:       token,
        title:    "CrashGuard Test",
        body:     "Push notifications are working! ✅",
        sound:    "default",
        priority: "high",
      },
      { headers: { "Content-Type": "application/json" } }
    );
    res.json({ success: true, data: response.data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── POST /test-sms ────────────────────────────────────────
app.post("/test-sms", async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: "phone required" });
  try {
    const msg = await twilioClient.messages.create({
      body: "CrashGuard test ✅ — SMS alerts working!",
      from: process.env.TWILIO_PHONE_NUMBER,
      to:   phone,
    });
    res.json({ success: true, sid: msg.sid });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── POST /register-fcm ────────────────────────────────────
app.post("/register-fcm", async (req, res) => {
  const { uid, fcmToken } = req.body;
  if (!uid || !fcmToken) return res.status(400).json({ error: "uid and fcmToken required" });
  try {
    await admin.firestore().doc(`users/${uid}`).update({
      fcmToken, updatedAt: new Date().toISOString(),
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Start ─────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 CrashGuard backend on port ${PORT}`));