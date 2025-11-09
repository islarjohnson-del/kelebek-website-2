import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { auth, db } from "../../Information/firebase";
import { useTheme } from "../../Information/ThemeContext";

export default function EditDisplayScreen() {
  const { isDarkMode, toggleTheme: contextToggleTheme } = useTheme();
  const [currentTheme, setCurrentTheme] = useState(isDarkMode ? "dark" : "light");
  const user = auth.currentUser;

  // Keep local state in sync with the context
  useEffect(() => {
    setCurrentTheme(isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  // Load the persisted theme preference once (on mount)
  useEffect(() => {
    const loadTheme = async () => {
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        let theme = "light";
        if (snap.exists() && snap.data().displayTheme) {
          theme = snap.data().displayTheme;
        } else {
          const cached = await AsyncStorage.getItem("cachedDisplayTheme");
          if (cached) theme = cached;
        }

        // Sync with context only if different
        if ((theme === "dark") !== isDarkMode) {
          contextToggleTheme();
        }

        setCurrentTheme(theme);
      } catch (e) {
        console.error("Failed to load display theme", e);
      }
    };

    loadTheme();
  }, [user]);

  // Toggle and persist theme
  const handleToggleTheme = async () => {
    if (!user) {
      Alert.alert("Error", "User not loaded");
      return;
    }

    const newTheme = currentTheme === "dark" ? "light" : "dark";
    setCurrentTheme(newTheme);
    contextToggleTheme();

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { displayTheme: newTheme });
      await AsyncStorage.setItem("cachedDisplayTheme", newTheme);
    } catch (e) {
      console.error("Failed to save display theme", e);
      Alert.alert("Error", "Could not save theme preference.");
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: currentTheme === "dark" ? "#16181a" : "#fff" },
      ]}
    >
      <Text style={{ color: currentTheme === "dark" ? "#b7b7b7" : "#10294f", fontSize: 20 }}>
        {currentTheme === "dark" ? "Dark Mode" : "Light Mode"}
      </Text>
      <TouchableOpacity onPress={handleToggleTheme} style={styles.button}>
        <Text style={{ color: currentTheme === "dark" ? "#16181a" : "#fff" }}>Change</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  button: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#1f526b",
    borderRadius: 8,
  },
});
