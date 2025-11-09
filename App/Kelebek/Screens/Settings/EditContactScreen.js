import AsyncStorage from "@react-native-async-storage/async-storage";
import { verifyBeforeUpdateEmail } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../Information/firebase";
import { useTheme } from "../../Information/ThemeContext";
import { resetTo } from "../../navigationRef";

export default function EditContactScreen({ navigation, route }) {
  const [email, setEmail] = useState("");
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const loadEmail = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          setEmail(user.email || "");
        } else {
          const savedUser = await AsyncStorage.getItem("currentUser");
          if (savedUser) {
            const userObj = JSON.parse(savedUser);
            if (userObj.email) setEmail(userObj.email);
          } else if (route.params?.currentEmail) {
            setEmail(route.params.currentEmail);
          }
        }
      } catch (e) {
        console.error("Failed to load email", e);
      }
    };
    loadEmail();
  }, []);

  const isValidEmail = (email) => {
    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const saveEmail = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert("Error", "No user signed in.");
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (email === user.email) {
      Alert.alert(
        "No Change",
        "Email entered is the same as before. Please enter a new email to update."
      );
      return;
    }

    try {
      
      await verifyBeforeUpdateEmail(user, email);

      // ✅ Save email to Firestore
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, { email }, { merge: true });

      // ✅ Save locally
      const savedUser = await AsyncStorage.getItem("currentUser");
      let userObj = savedUser ? JSON.parse(savedUser) : {};
      userObj = { ...userObj, email };
      await AsyncStorage.setItem("currentUser", JSON.stringify(userObj));

      Alert.alert(
        "Success",
        "Email updated! Verification email sent. Please verify to continue."
      );

      // ✅ Redirect to VerifyScreen
      resetTo("VerifyScreen", { email });
    } catch (error) {
      console.error("Error updating email:", error);

      if (error.code === "auth/email-already-in-use") {
        Alert.alert(
          "Email In Use",
          "This email is already registered to another account. Please use a different email."
        );
      } else if (error.code === "auth/requires-recent-login") {
        Alert.alert(
          "Re-login Required",
          "Please sign out and sign in again before updating your email."
        );
      } else {
        Alert.alert("Error", "Failed to update email. Try again.");
      }
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: isDarkMode ? "#16181a" : "#fff" },
      ]}
      edges={["left", "right", "bottom"]}
    >
      <Text
        style={{
          marginTop: 25,
          textAlign: "center",
          color: isDarkMode ? "#fff" : "#1f526b",
        }}
      >
        Updating your email will help you recover your account if you forget your password
      </Text>
      <TextInput
        style={{
          marginTop: 50,
          marginBottom: 15,
          backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3",
          borderColor: isDarkMode ? "#b4cde3" : "#8dadc7ff",
          borderWidth: 0.5,
          width: "100%",
          height: 50,
          fontSize: 20,
          padding: 10,
          borderRadius: 10,
        }}
        value={email}
        onChangeText={setEmail}
        placeholder="Enter email"
        placeholderTextColor={isDarkMode ? "#d1d1d1" : "#555"}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TouchableOpacity
        onPress={saveEmail}
        style={{
         backgroundColor: isDarkMode ? "#fff" : "#1f526b",
         paddingVertical: 14,
         paddingHorizontal: 20,
         borderRadius: 10,
         alignItems: "center",
         marginTop: 20,
        }}
        >
       <Text
          style={{
            fontSize: 14,
            fontWeight: "bold",
            color: isDarkMode ? "#1f526b" : "#fff",
          }}
          >
        Save
        </Text>
        </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    padding: 20,
    justifyContent: "flex-start",
  },
});
