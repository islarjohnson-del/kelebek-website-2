// Import Firebase Admin SDK + Functions
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { Resend } = require("resend"); // ✅ Use Resend instead of SendGrid

require("dotenv").config();
const resendApiKey = process.env.RESEND_API_KEY;

// Initialize Admin SDK
admin.initializeApp();

// ✅ Initialize Resend client
const resend = new Resend(resendApiKey);

/**
 * Disable a user account if underage/overage
 * Called from the client after signup
 */
exports.disableUnderageUser = functions.https.onCall(async (data, context) => {
  const { uid } = data;
  if (!uid) {
    throw new functions.https.HttpsError("invalid-argument", "UID is required");
  }

  try {
    await admin.auth().updateUser(uid, { disabled: true });
    return { success: true };
  } catch (error) {
    console.error("Error disabling user:", error);
    throw new functions.https.HttpsError("internal", "Failed to disable user");
  }
});

/**
 * Send parent verification email
 * Expects: { childUid, childEmail, parentEmail, token, verificationUrl }
 */
exports.sendParentVerificationEmail = functions.https.onCall(async (data, context) => {
  const { childUid, childEmail, parentEmail, token, verificationUrl } = data;

  if (!childUid || !parentEmail || !token || !verificationUrl) {
    throw new functions.https.HttpsError("invalid-argument", "Missing required fields");
  }

  try {
    // Save token in Firestore
    await admin.firestore().collection("parentVerifications").add({
      childUid,
      childEmail,
      parentEmail,
      token,
      verified: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // ✅ Send email with Resend
    await resend.emails.send({
      from: "no-reply@kelebek.com", // Must be a verified sender in Resend
      to: parentEmail,
      subject: "Kelebek Parent Verification",
      html: `
        <p>Hello,</p>
        <p>Your child (${childEmail}) is requesting parental verification for Kelebek.</p>
        <p>Please verify by clicking the link below:</p>
        <a href="${verificationUrl}">Verify Child</a>
        <p>Thank you!</p>
      `,
    });

    return { success: true };
  } catch (err) {
    console.error("Error sending parent verification email:", err);
    throw new functions.https.HttpsError("internal", "Failed to send parent verification email");
  }
});
