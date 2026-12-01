const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");
admin.initializeApp();

exports.onNewNote = onDocumentCreated("notes/{noteId}", async (event) => {
  const note = event.data.data();
  if (!note) return;
  const title = "📢 تبليغ جديد: " + (note.title || "");
  const body = note.body || "";
  await sendToAll(title, body);
});

exports.onNewExam = onDocumentCreated("exams/{examId}", async (event) => {
  const exam = event.data.data();
  if (!exam) return;
  const title = "📝 امتحان جديد: " + (exam.course || "");
  const body = (exam.date || "") + " — " + (exam.time || "");
  await sendToAll(title, body);
});

async function sendToAll(title, body) {
  const db = admin.firestore();
  const snap = await db.collection("fcmTokens").get();
  if (snap.empty) return;
  const tokens = [];
  snap.forEach((doc) => {
    const data = doc.data();
    if (data.token) tokens.push(data.token);
  });
  if (tokens.length === 0) return;
  const batchSize = 500;
  for (let i = 0; i < tokens.length; i += batchSize) {
    const batch = tokens.slice(i, i + batchSize);
    const message = {
      notification: { title: title, body: body },
      data: { click_action: "https://husseinw95-eng.github.io/Engineer-App/" },
      tokens: batch,
    };
    try {
      const response = await admin.messaging().sendEachForMulticast(message);
      response.responses.forEach((res, idx) => {
        if (!res.success && res.error &&
          (res.error.code === "messaging/registration-token-not-registered" ||
            res.error.code === "messaging/invalid-registration-token")) {
          db.collection("fcmTokens").where("token", "==", batch[idx])
            .get().then((q) => q.forEach((d) => d.ref.delete())).catch(() => {});
        }
      });
    } catch (err) { console.error("FCM send error:", err); }
  }
}
