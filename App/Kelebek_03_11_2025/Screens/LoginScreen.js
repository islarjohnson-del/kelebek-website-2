import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { useContext, useState } from "react";

import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { blurhash } from "../Information/common";
import { firebaseConfig } from "../Information/firebase";
import { UserContext } from "../Information/UserContext";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export default function LoginScreen() {
  const navigation = useNavigation();
  const { setUser } = useContext(UserContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

const handleLogin = async () => {
  setErrorMsg("");
  setLoading(true);

  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    const user = userCredential.user;

    await user.reload();

    if (!user.emailVerified) {
      setErrorMsg("Please verify your email before logging in.");
      setLoading(false);
      return;
    }

    // Save session
    await AsyncStorage.multiSet([
      ["currentUserUid", user.uid],
      ["hasSeenWelcome", "true"],
    ]);

    // Update context
    setUser({ uid: user.uid, email: user.email });

    // Reset navigation to Main
    navigation.reset({
      index: 0,
      routes: [{ name: "Main" }],
    });
  } catch (error) {
    console.error("Login failed:", error);

    if (error.code === "auth/user-not-found") {
      setErrorMsg("No account found with that email.");
    } else if (error.code === "auth/wrong-password") {
      setErrorMsg("Incorrect password.");
    } else if (error.code === "auth/too-many-requests") {
      setErrorMsg("Too many attempts. Try again later.");
    } else {
      setErrorMsg("Login failed. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={{ flex: 1, backgroundColor: "#b4cde3" }}>
      <Image 
        source={require("../assets/images/ButterflyFly.png")} 
        style={styles.bgImage} 
        placeholder={blurhash}
        transition={200}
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
          <ScrollView
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.sectionTitle}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter email"
              placeholderTextColor="#aaa"
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={styles.sectionTitle}>Password</Text>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                placeholderTextColor="#aaa"
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{ marginLeft: 10 }}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={24}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>

            {errorMsg ? (
              <Text style={{ color: "orange", marginBottom: 10 }}>
                {errorMsg}
              </Text>
            ) : null}

            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotPasswordScreen")}
            >
              <Text
                style={{
                  color: "#fff",
                  textAlign: "right",
                  marginBottom: 15,
                }}
              >
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <View style={{ marginTop: 10 }}>
              <TouchableOpacity
                onPress={handleLogin}
                style={{
                  backgroundColor: "#b4cde3",
                  padding: 15,
                  borderRadius: 10,
                  alignItems: "center",
                  marginTop: 20,
                }}
                disabled={loading}
              >
                <Text style={{ color: "#1f526b", fontWeight: "bold", fontSize: 18 }}>
                  {loading ? "Logging in..." : "Log In"}
                </Text>
              </TouchableOpacity>

            </View>
          </ScrollView>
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
