import { useNavigation, useRoute } from "@react-navigation/native";
import * as Linking from "expo-linking";
import { collection, doc, getDocs, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import { useEffect, useState } from "react";
import { Alert, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { db } from "../Information/firebase";
import { resetTo } from "../navigationRef";

export default function ParentVerifyScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const childEmail = route.params?.childEmail || "";
  const childUid = route.params?.childUid || "";

  const [parentEmailInput, setParentEmailInput] = useState(route.params?.parentEmail || "");
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [emailSent, setEmailSent] = useState(false);

  const functions = getFunctions(); // ✅ Firebase Functions instance
  const sendParentVerificationEmail = httpsCallable(functions, "sendParentVerificationEmail");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown(prev => (prev > 1 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendEmail = async () => {
    if (!parentEmailInput.trim()) {
      Alert.alert("Error", "Please enter a parent email before sending.");
      return;
    }

    try {
      setSending(true);

      const token = Math.random().toString(36).substring(2);
      const verificationUrl = `https://kelebek.com/verify-parent?token=${token}`;

      // ✅ Save request in Firestore
      await setDoc(doc(collection(db, "parentVerifications")), {
        childUid,
        childEmail,
        parentEmail: parentEmailInput,
        token,
        verified: false,
        createdAt: serverTimestamp(),
      });

      // Instead of calling a Cloud Function
      Alert.alert(
        "Verification Sent",
        `A verification record has been created. Ask your parent to open:\n\n${verificationUrl}`
      );

      setCooldown(30);
      setEmailSent(true);
    } catch (err) {
      console.error("Failed to create verification record:", err);
      Alert.alert("Error", "Failed to create verification record. Try again.");
    } finally {
      setSending(false);
    }
  };


  const handleBackToPolicies = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: "AgreePoliciesScreen", params: route.params }],
    });
  };

  const handleCheckVerification = async () => {
    if (!parentEmailInput.trim()) {
      Alert.alert("Error", "Please enter a parent email to continue.");
      return;
    }

    try {
      setChecking(true);
      const q = query(
        collection(db, "parentVerifications"),
        where("childUid", "==", childUid),
        where("parentEmail", "==", parentEmailInput)
      );
      const snapshot = await getDocs(q);
      const verifiedDoc = snapshot.docs.find(doc => doc.data().verified);

      if (verifiedDoc) {
        Alert.alert("Success", "Parent verification confirmed!");
        resetTo("Main");
      } else {
        Alert.alert("Not Verified", "Parent has not yet verified the email. Ask them to click the link.");
      }
    } catch (err) {
      console.error("Verification check failed:", err);
      Alert.alert("Error", "Verification check failed. Please try again.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "#fff" }}>
      <TouchableOpacity style={{ alignSelf: "flex-start", marginBottom: 20 }} onPress={handleBackToPolicies}>
        <Image source={require("../assets/images/ArrowLeft.png")} style={{ width: 24, height: 30 }} />
      </TouchableOpacity>

      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 30, color: "#10294f", textAlign: "center" }}>
        Parent or Guardian Verification
      </Text>

      <Text style={{ fontSize: 16, textAlign: "center", marginBottom: 5, color: "#10294f" }}>
        Please enter your parent or guardian's email for verification.
      </Text>

      <TextInput
        style={{
          width: "100%",
          backgroundColor: "#e2dedb",
          padding: 12,
          borderRadius: 10,
          marginVertical: 10,
          fontSize: 16,
        }}
        value={parentEmailInput}
        placeholder="Enter parent or guardian email"
        placeholderTextColor="#aaa"
        keyboardType="email-address"
        autoCapitalize="none"
        onChangeText={setParentEmailInput}
      />

      <TouchableOpacity
        style={{
          backgroundColor: emailSent ? (cooldown > 0 ? "#ccc" : "#b4cde3") : "#b4cde3",
          padding: 14,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 10,
        }}
        onPress={handleSendEmail}
        disabled={sending || (emailSent && cooldown > 0)}
      >
        <Text style={{ color: "#1f526b", fontWeight: "bold", fontSize: 16 }}>
          {sending ? "Sending..." : emailSent ? (cooldown > 0 ? `Wait ${cooldown}s` : "Resend Verification Email") : "Send Verification Email"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{
          backgroundColor: "#1f526b",
          padding: 14,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 20,
        }}
        onPress={handleCheckVerification}
        disabled={checking}
      >
        <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
          {checking ? "Checking..." : "I Verified My Email"}
        </Text>
      </TouchableOpacity>

      <Text style={{ fontSize: 16, textAlign: "center", color: "#10294f", marginTop: 30 }}>
        Still can’t access your account? Contact us:
      </Text>
      <Text
        style={{ fontSize: 16, color: "blue", textAlign: "center" }}
        onPress={() => Linking.openURL("mailto:support@kelebek.com")}
      >
        support@kelebek.com
      </Text>
    </View>
  );
}
