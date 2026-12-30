const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

const brevoApiKey = defineSecret("BREVO_API_KEY");
const brevoSender = defineSecret("BREVO_SENDER");

exports.sendCustomEmail = onCall(
  { secrets: [brevoApiKey, brevoSender] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Authentification requise");
    }

    const uid = request.auth.uid;
    let isAdmin = false;

    const userDoc = await db.collection("users").doc(uid).get();
    if (userDoc.exists && userDoc.data().role === "admin") {
      isAdmin = true;
    }

    if (!isAdmin) {
      const adminDoc = await db.collection("users").doc("admin_1").get();
      if (adminDoc.exists && adminDoc.data().uid === uid) {
        isAdmin = true;
      }
    }

    if (!isAdmin) {
      throw new HttpsError("permission-denied", "Admin uniquement");
    }

    const { to, subject, text, html } = request.data;
    if (!to || !subject) {
      throw new HttpsError("invalid-argument", "to et subject requis");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": brevoApiKey.value(),
      },
      body: JSON.stringify({
        sender: {
          name: "Open Market",
          email: brevoSender.value(),
        },
        to: [{ email: to }],
        subject,
        textContent: text || "",
        htmlContent: html || "",
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Brevo API error:", err);
      throw new HttpsError("internal", "Erreur envoi email");
    }

    return { success: true };
  },
);
