import { useNavigation } from "@react-navigation/native";
import { sendPasswordResetEmail } from "firebase/auth";
import { useState } from "react";
import { Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../Information/firebase";

export default function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email.");
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      Alert.alert(
        "Check Your Email",
        "If an account exists with this email, a password reset link has been sent."
      );
    } catch (error) {
      console.error("Reset password error:", error);
      // Always show same message, never reveal whether email exists
      Alert.alert(
        "Check Your Email",
        "If an account exists with this email, a password reset link has been sent."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#b4cde3" }}>
      <Image
        source={require("../assets/images/ButterflyFly.png")}
        style={styles.bgImage}
      />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "left", "right"]}>
        <TouchableOpacity
          style={{ marginLeft: 20, marginTop: 10, zIndex: 10 }}
          onPress={() => navigation.goBack()}
        >
          <View style={styles.backButton}>
            <Image
              source={require("../assets/images/ArrowLeftLight.png")}
              style={{ width: 20, height: 22 }}
            />
          </View>
        </TouchableOpacity>

        <View style={styles.sheet}>
          <Text style={styles.sectionTitle}>Forgot Password</Text>
          <Text style={{ color: "#fff", marginBottom: 10 }}>
            Enter your email to receive a password reset link.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#aaa"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

            <TouchableOpacity 
                style={{
                backgroundColor:"#b4cde3",
                paddingVertical: 14,
                paddingHorizontal: 20,
                borderRadius: 10,
                alignItems: "center",
                marginTop: 20,
                }}
              onPress={handleReset}>
                
                <Text style={{ color: "#1f526b", fontWeight: "bold", fontSize: 18 }}>
                  {loading ? "Sending..." : "Send Reset Email"}
                </Text>
              </TouchableOpacity>

        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bgImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    width: "100%",
    height: 350,
    resizeMode: "cover",
  },
  sheet: {
    flex: 1,
    marginTop: 120,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    backgroundColor: "#1f526b",
    padding: 25,
  },
  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginVertical: 10,
  },
  sectionTitle: {
    fontWeight: "bold",
    fontSize: 22,
    color: "#fff",
    marginTop: 10,
    marginBottom: 5,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1f526b",
    justifyContent: "center",
    alignItems: "center",
  },
});
