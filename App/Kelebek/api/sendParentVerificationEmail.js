import admin from "firebase-admin";
import { readFileSync } from "fs";
import { Resend } from "resend";

if (!admin.apps.length) {
  // Initialize Firebase Admin SDK using your service account file
  const serviceAccount = JSON.parse(
    readFileSync("./serviceAccountKey.json", "utf-8")
  );
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { childUid, childEmail, parentEmail, token, verificationUrl } = req.body;

  if (!childUid || !parentEmail || !token || !verificationUrl) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    // Save verification record in Firestore
    await admin.firestore().collection("parentVerifications").add({
      childUid,
      childEmail,
      parentEmail,
      token,
      verified: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Send email with Resend
    await resend.emails.send({
      from: "no-reply@kelebek.com",
      to: parentEmail,
      subject: "Kelebek Parent Verification",
      html: `
        <p>Hello,</p>
        <p>Your child (${childEmail}) is requesting parental verification for Kelebek.</p>
        <p>Please verify by clicking below:</p>
        <a href="${verificationUrl}">Verify Child</a>
        <p>Thank you!</p>
      `,
    });

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Email send error:", err);
    return res.status(500).json({ error: "Failed to send email" });
  }
}
