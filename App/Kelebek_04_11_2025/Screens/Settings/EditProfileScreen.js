import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../Information/firebase";
import { useTheme } from "../../Information/ThemeContext";
import { UserContext } from "../../Information/UserContext";

export default function EditProfileScreen({ navigation }) {
  const [profilePic, setProfilePic] = useState(null);
  const [saving, setSaving] = useState(false);
  const { isDarkMode } = useTheme();
  const { user, updateUser } = useContext(UserContext);


  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.status !== "granted") {
      alert("Permission to access your gallery is required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfilePic(result.assets[0].uri);
    }
  };

  useEffect(() => {
    const loadProfilePic = async () => {
      try {
        if (!user) return;

        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists() && snap.data().profilePic) {
          setProfilePic(snap.data().profilePic);
          await AsyncStorage.setItem(
            "cachedProfilePic",
            snap.data().profilePic
          );
        } else {
          const cached = await AsyncStorage.getItem("cachedProfilePic");
          if (cached) setProfilePic(cached);
        }
      } catch (e) {
        console.error("Failed to load profile picture", e);
      }
    };

    loadProfilePic();
  }, [user]);

  // Save profile picture
  const handleSave = async () => {
    if (!user) return;
    if (!profilePic) {
      alert("Please select a profile picture first.");
      return;
    }

    setSaving(true);
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { profilePic }); // Firestore update

      // ✅ Update local cache immediately
      await AsyncStorage.setItem("cachedProfilePic", profilePic);
      updateUser({ profilePic });

      navigation.goBack();
    } catch (e) {
      console.error("Failed to save profile picture", e);
      alert("Could not save profile picture.");
    } finally {
      setSaving(false);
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
          fontSize: 17,
          fontWeight: "bold",
          marginBottom: 20,
          marginTop: 10,
          color: isDarkMode ? "#fff" : "#1f526b",
        }}
      >
        Edit Profile Picture
      </Text>

      <TouchableOpacity onPress={pickImage} style={{ marginBottom: 20 }}>
        {profilePic ? (
          <Image
            source={{ uri: profilePic }}
            style={{
              width: 150,
              height: 150,
              borderRadius: 75,
              borderColor: isDarkMode ? "#b4cde3" : "#1f526b",
              borderWidth: 4,
            }}
            contentFit="cover"
            transition={300}
          />
        ) : (
          <View
            style={{
              width: 150,
              height: 150,
              borderRadius: 75,
              backgroundColor: "#ccc",
              alignItems: "center",
              justifyContent: "center",
              borderColor: "#ff8f19",
              borderWidth: 4,
            }}
          >
            <Text style={{ color: "#555" }}>Tap to select</Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleSave}
        disabled={saving}
        style={{
          backgroundColor: isDarkMode ? "#fff" : "#1f526b",
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 20,
          opacity: saving ? 0.7 : 1,
        }}
      >
        <Text
          style={{
            fontSize: 14,
            fontWeight: "bold",
            color: isDarkMode ? "#1f526b" : "#fff",
          }}
        >
          {saving ? "Saving..." : "Save"}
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
