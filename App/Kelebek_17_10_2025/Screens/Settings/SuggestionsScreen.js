import * as Application from "expo-application";
import * as Device from "expo-device";
import { getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../Information/ThemeContext";

const db = getFirestore(getApp());

export default function SuggestionsScreen({ navigation }) {
  const { isDarkMode } = useTheme();
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("unknown");

  useEffect(() => {
    const loadUserFromFirestore = async () => {
      try {
        const auth = getAuth();
        const user = auth.currentUser;

        if (user) {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.username) {
              setUsername(data.username);
            }
          } else {
            console.warn("User document not found in Firestore");
          }
        } else {
          console.warn("No authenticated user found");
        }
      } catch (e) {
        console.error("Failed to load user data from Firestore", e);
      }
    };

    loadUserFromFirestore();
  }, []);

  const handleSend = async () => {
    if (!description.trim()) {
      alert("Please enter a description of your suggestion.");
      return;
    }
    if (!username || username === "unknown") {
      alert("Please set your username before submitting a suggested feature.");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "suggestions"), {
        description,
        username,
        appVersion: Application.nativeApplicationVersion || "unknown",
        device: Device.modelName || "unknown",
        os: Device.osName + " " + Device.osVersion,
        createdAt: serverTimestamp(),
      });

      alert(
        "Thank you! Your suggestion has been sent and will be taken into consideration."
      );
      setDescription("");
      navigation.goBack();
    } catch (error) {
      console.error("Error sending suggestion:", error);
      alert("Failed to send suggestion. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView
          style={[
            styles.container,
            { backgroundColor: isDarkMode ? "#16181a" : "#fff" },
          ]}
        >
          <Text
            style={[
              styles.header,
              { color: isDarkMode ? "#fff" : "#1f526b" },
            ]}
          >
            If there is anything you think this app is missing or could be
            improved, please let us know below.
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3",
                  color: isDarkMode ? "#fff" : "#000",
                },
              ]}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your suggested feature..."
              placeholderTextColor={isDarkMode ? "#d1d1d1" : "#555"}
              multiline
              textAlignVertical="top"
              onSubmitEditing={Keyboard.dismiss}
            />
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={isDarkMode ? "#fff" : "#1f526b"}
              style={{ marginTop: 20 }}
            />
          ) : (
        <TouchableOpacity
          onPress={handleSend}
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
          Send
          </Text>
          </TouchableOpacity>
          )}
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginTop: 5,
    fontSize: 16,
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  textInput: {
    flex: 1,
    minHeight: 100,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    borderColor: "#8dadc7ff",
    borderWidth: 0.5,
    borderRadius: 10,
  },
});
