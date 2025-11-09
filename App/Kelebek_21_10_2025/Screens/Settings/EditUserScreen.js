import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, doc, getDoc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../Information/ThemeContext";
import { UserContext } from "../../Information/UserContext";
import { auth, db } from "../../Information/firebase";

export default function EditUserScreen({ navigation }) {
  const { user, updateUser } = useContext(UserContext);
  const [username, setUsername] = useState("");
  const [originalUsername, setOriginalUsername] = useState("");
  const [cooldownMsg, setCooldownMsg] = useState("");
  const { isDarkMode } = useTheme();
  const currentUser = auth.currentUser;

  useEffect(() => {
    const loadUsername = async () => {
      if (!currentUser) return;
      try {
        const userRef = doc(db, "users", currentUser.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const data = snap.data();
          if (data.username) {
            setUsername(data.username);
            setOriginalUsername(data.username);
            await AsyncStorage.setItem("cachedUsername", data.username);
          } else if (user?.username) {
            setUsername(user.username);
            setOriginalUsername(user.username);
          } else {
            const cached = await AsyncStorage.getItem("cachedUsername");
            if (cached) {
              setUsername(cached);
              setOriginalUsername(cached);
            }
          }

          // Check if cooldown is active
          if (data.lastUsernameChange) {
            const lastChange = new Date(data.lastUsernameChange);
            const now = new Date();
            const diffMs = now - lastChange;
            const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

            if (diffMs < sevenDaysMs) {
              const remainingMs = sevenDaysMs - diffMs;
              const days = Math.floor(remainingMs / (24 * 60 * 60 * 1000));
              const hours = Math.floor((remainingMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
              setCooldownMsg(`You can change your username again in ${days}d ${hours}h.`);
            }
          }
        }
      } catch (e) {
        console.error("Failed to load username", e);
      }
    };
    loadUsername();
  }, [currentUser]);

  const handleSave = async () => {
    if (!currentUser) return;
    if (!username.trim()) {
      Alert.alert("Error", "Username cannot be empty.");
      return;
    }

    if (username.trim() === originalUsername) {
      Alert.alert("Error", "Username cannot be the same as before.");
      return;
    }

    try {
      const userRef = doc(db, "users", currentUser.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) return;
      const data = snap.data();

      // Enforce 7 day cooldown
      if (data.lastUsernameChange) {
        const lastChange = new Date(data.lastUsernameChange);
        const now = new Date();
        const diffMs = now - lastChange;
        const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
        if (diffMs < sevenDaysMs) {
          Alert.alert("Cooldown Active", cooldownMsg || "You must wait before changing again.");
          return;
        }
      }

      // Check if username is already taken by another user
      const q = query(collection(db, "users"), where("username", "==", username.trim()));
      const results = await getDocs(q);
      if (!results.empty) {
        const takenByOther = results.docs.some((docSnap) => docSnap.id !== currentUser.uid);
        if (takenByOther) {
          Alert.alert("Error", "This username is already taken. Please choose another.");
          return;
        }
      }

      // Save new username + timestamp
      await updateDoc(userRef, {
        username: username.trim(),
        lastUsernameChange: new Date().toISOString(),
      });

      updateUser({ username: username.trim() });
      await AsyncStorage.setItem("cachedUsername", username.trim());
      navigation.goBack();
    } catch (e) {
      console.error("Failed to save username", e);
      Alert.alert("Error", "Could not update username.");
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
      edges={["left", "right", "bottom"]}
    >
      <Text style={{ marginTop: 30, marginLeft: 15, color: isDarkMode ? "#fff" : "#1f526b" }}>
        This will help your friends find you through search and identify you from others
      </Text>

      {cooldownMsg ? (
        <Text style={{ marginTop: 10, marginLeft: 15, color: "red" }}>{cooldownMsg}</Text>
      ) : null}

      <TextInput
        style={{
          marginTop: 30,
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
        value={username}
        onChangeText={setUsername}
        placeholder="Enter your username"
        placeholderTextColor={isDarkMode ? "#d1d1d1" : "#555"}
      />

      <TouchableOpacity
        onPress={handleSave}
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
    alignItems: "stretch",
    justifyContent: "flex-start",
    paddingHorizontal: 15,
  },
});