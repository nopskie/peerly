const admin = require("firebase-admin");

function initFirebaseAdmin() {
  if (admin.apps.length) return admin.app();
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT env variable is not set");
  }
  const serviceAccount = JSON.parse(raw);
  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    initFirebaseAdmin();

    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const idToken = authHeader.slice(7);
    const decoded = await admin.auth().verifyIdToken(idToken);
    const senderUid = decoded.uid;

    const { targetUid, type } = req.body || {};
    if (!targetUid || targetUid === senderUid) {
      return res.status(400).json({ error: "Invalid targetUid" });
    }

    const db = admin.firestore();
    const [senderSnap, targetSnap, unreadSnap] = await Promise.all([
      db.collection("users").doc(senderUid).get(),
      db.collection("users").doc(targetUid).get(),
      db
        .collection("notifications")
        .where("targetUid", "==", targetUid)
        .where("read", "==", false)
        .get(),
    ]);

    if (!targetSnap.exists) {
      return res.status(404).json({ error: "Target user not found" });
    }

    const targetData = targetSnap.data();
    const tokens = Array.isArray(targetData.fcmTokens)
      ? targetData.fcmTokens.filter(Boolean)
      : [];

    if (tokens.length === 0) {
      return res.status(200).json({ sent: 0, reason: "No registered device tokens" });
    }

    const senderData = senderSnap.exists ? senderSnap.data() : null;
    const senderLabel = senderData
      ? `${senderData.nickname} (@${senderData.username})`
      : "Someone";

    const bodyText =
      type === "follow_back"
        ? `${senderLabel} followed you back on Peerly!`
        : `${senderLabel} started following your account!`;

    const unreadCount = Math.max(1, unreadSnap.size);

    const response = await admin.messaging().sendEachForMulticast({
      tokens,
      data: {
        title: "Peerly",
        body: bodyText,
        unreadCount: String(unreadCount),
        url: "./index.html",
      },
      webpush: {
        headers: {
          Urgency: "high",
        },
      },
    });

    // Hapus token yang sudah tidak valid agar database tetap bersih
    const invalidTokens = [];
    response.responses.forEach((resp, idx) => {
      if (
        !resp.success &&
        resp.error &&
        (resp.error.code === "messaging/registration-token-not-registered" ||
          resp.error.code === "messaging/invalid-registration-token")
      ) {
        invalidTokens.push(tokens[idx]);
      }
    });

    if (invalidTokens.length > 0) {
      await db
        .collection("users")
        .doc(targetUid)
        .update({
          fcmTokens: admin.firestore.FieldValue.arrayRemove(...invalidTokens),
        });
    }

    return res.status(200).json({
      sent: response.successCount,
      failed: response.failureCount,
    });
  } catch (err) {
    console.error("Push API error:", err);
    return res.status(500).json({ error: "Failed to send push notification" });
  }
};
