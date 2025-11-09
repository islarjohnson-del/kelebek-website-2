import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../Information/ThemeContext";
import { UserContext } from "../../Information/UserContext";
import { auth, db } from "../../Information/firebase";

export default function EditNameScreen({ navigation }) {
  const { user, updateUser } = useContext(UserContext);
  const [name, setName] = useState("");
  const { isDarkMode } = useTheme();

  const currentUser = auth.currentUser;

  useEffect(() => {
    const loadName = async () => {
      if (!currentUser) return;

      try {
        const userRef = doc(db, "users", currentUser.uid);
        const snap = await getDoc(userRef);

        if (snap.exists() && snap.data().name) {
          setName(snap.data().name);

          // Cache locally
          await AsyncStorage.setItem("cachedName", snap.data().name);
        } else if (user?.name) {
          setName(user.name);
        } else {
          const cached = await AsyncStorage.getItem("cachedName");
          if (cached) setName(cached);
        }
      } catch (e) {
        console.error("Failed to load name", e);
      }
    };

    loadName();
  }, [currentUser]);

  const handleSave = async () => {
    if (!currentUser) return;

    if (!name.trim()) {
      Alert.alert("Error", "Name cannot be empty.");
      return;
    }

    try {
      const userRef = doc(db, "users", currentUser.uid);
      await updateDoc(userRef, { name: name.trim() });

      // Update context + cache
      updateUser({ name: name.trim() });
      await AsyncStorage.setItem("cachedName", name.trim());

      navigation.goBack();
    } catch (e) {
      console.error("Failed to save name", e);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
      edges={["left", "right", "bottom"]}
    >
      <Text style={{ marginTop: 30, marginLeft: 15, color: isDarkMode ? "#fff" : "#1f526b" }}>
        This is how you will appear to your friends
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
        value={name}
        onChangeText={setName}
        placeholder="Enter your name"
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
