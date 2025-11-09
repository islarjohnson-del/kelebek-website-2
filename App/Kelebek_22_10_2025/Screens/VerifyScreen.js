import { useNavigation, useRoute } from "@react-navigation/native";
import { sendEmailVerification } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, Image, Linking, Text, TouchableOpacity, View } from "react-native";
import { auth, db } from "../Information/firebase";
import { resetTo } from "../navigationRef";

export default function VerifyScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const paramsEmail = route.params?.email;

  const [email, setEmail] = useState(paramsEmail || auth.currentUser?.email || "");
  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [cooldown, setCooldown] = useState(30); // start with cooldown since email will auto-send

  // Automatically send verification email on screen load
  useEffect(() => {
    const sendInitialEmail = async () => {
      if (!auth.currentUser) return;
      try {
        setResending(true);
        await auth.currentUser.reload();
        await sendEmailVerification(auth.currentUser);
        Alert.alert("Email Sent", `Verification link sent to ${auth.currentUser.email}`);
      } catch (err) {
        console.error("Initial verification email failed:", err);
        Alert.alert("Error", err.message || "Failed to send verification email.");
      } finally {
        setResending(false);
      }
    };

    sendInitialEmail();
  }, []);

  // Countdown timer for resend button
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Resend verification email
  const handleResend = async () => {
    if (!auth.currentUser) {
      Alert.alert("Error", "No user logged in. Please sign in again.");
      return;
    }
    try {
      setResending(true);
      await auth.currentUser.reload();
      await sendEmailVerification(auth.currentUser);
      Alert.alert("Email Sent", `Verification link sent to ${auth.currentUser.email}`);
      setCooldown(30); // reset cooldown to 30s
    } catch (err) {
      console.error("Resend verification failed:", err);
      Alert.alert("Error", err.message || "Failed to resend verification email.");
    } finally {
      setResending(false);
    }
  };

  // Back to policies
  const handleBackToPolicies = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: "AgreePoliciesScreen", params: route.params }],
    });
  };

  // Check if email is verified
  const handleCheckVerification = async () => {
    if (!auth.currentUser) {
      Alert.alert("Error", "Please log in again.");
      return;
    }

    try {
      setChecking(true);
      await auth.currentUser.reload();

      if (!auth.currentUser.emailVerified) {
        Alert.alert("Not Verified", "Please click the link in your email first.");
        return;
      }

      const userRef = doc(db, "users", auth.currentUser.uid);
      await setDoc(userRef, { agreedToPolicies: true }, { merge: true });

      const userSnap = await getDoc(userRef);
      const userData = userSnap.data();
      const age = userData?.age || 0;

      if (age < 16) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: "ParentVerifyScreen",
              params: {
                childUid: auth.currentUser.uid,
                childEmail: auth.currentUser.email,
                parentEmail: userData.parentEmail,
              },
            },
          ],
        });
      } else {
        Alert.alert("Success", "Your account has been verified!");
        resetTo("Main");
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

      {/* Back button */}
      <TouchableOpacity
        style={{ alignSelf: "flex-start", marginBottom: 20 }}
        onPress={handleBackToPolicies}
      >
        <Image
          source={require("../assets/images/ArrowLeft.png")}
          style={{ width: 24, height: 30 }}
        />
      </TouchableOpacity>

      {/* Title */}
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 30, color: "#10294f", textAlign: "center" }}>
        Verify Your Email
      </Text>

      {/* Info text */}
      <Text style={{ fontSize: 16, textAlign: "center", marginBottom: 5, color: "#10294f" }}>
        We sent a verification link to:
      </Text>
      <Text style={{ fontSize: 18, fontWeight: "bold", textAlign: "center", marginBottom: 20, color: "#10294f" }}>
        {email}
      </Text>

      <Text style={{ fontSize: 16, textAlign: "center", color: "#10294f", marginBottom: 20 }}>
        Please click the link in your email to continue using Kelebek.
      </Text>

      {/* Resend button */}
      <TouchableOpacity
        style={{
          backgroundColor: cooldown > 0 ? "#ccc" : "#b4cde3",
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 10,
        }}
        onPress={handleResend}
        disabled={cooldown > 0 || resending}
      >
        <Text style={{ color: "#1f526b", fontWeight: "bold", fontSize: 16 }}>
          {resending ? "Resending..." : cooldown > 0 ? `Wait ${cooldown}s` : "Resend Verification Email"}
        </Text>
      </TouchableOpacity>

      {/* Check verification button */}
      <TouchableOpacity
        style={{
          backgroundColor: "#1f526b",
          paddingVertical: 14,
          paddingHorizontal: 20,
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

      {/* Support info */}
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
