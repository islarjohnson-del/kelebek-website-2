import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { deleteUser } from "firebase/auth";
import { deleteDoc, doc } from "firebase/firestore";
import { useContext, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { UserContext } from "../../Information/UserContext";
import { auth, db } from "../../Information/firebase";

export default function DeleteAccountScreen() {
  const navigation = useNavigation();
  const { user, setUser } = useContext(UserContext);
  const [loading, setLoading] = useState(false);

  const handleDeleteAccount = async () => {
    if (!user?.uid) {
      Alert.alert("Error", "No user logged in.");
      return;
    }

    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to permanently delete your account? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              // 1. Delete Firestore user document
              await deleteDoc(doc(db, "users", user.uid));

              // 2. Delete from Firebase Auth
              await deleteUser(auth.currentUser);

              // 3. Clear AsyncStorage
              await AsyncStorage.multiRemove(["currentUserUid", "hasSeenWelcome"]);

              // 4. Clear context
              setUser(null);

              // 5. Navigate to WelcomeScreen
              navigation.reset({
                index: 0,
                routes: [{ name: "Welcome" }],
              });
            } catch (err) {
              console.error("Error deleting account:", err);
              Alert.alert("Error", "Failed to delete account. Please re-login and try again.");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleLogoutInstead = async () => {
    try {
      await AsyncStorage.multiRemove(["currentUserUid", "hasSeenWelcome"]);
      setUser(null);
      navigation.reset({
        index: 0,
        routes: [{ name: "Welcome" }],
      });
    } catch (err) {
      console.error("Error during logout:", err);
      Alert.alert("Error", "Failed to log out. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Delete Account</Text>
      <Text style={styles.warningText}>
        Are you sure you want to permanently delete your account?{"\n"}
        All of your data will be lost forever.
      </Text>

      <TouchableOpacity
        style={[styles.button, styles.deleteButton]}
        onPress={handleDeleteAccount}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Deleting..." : "Delete My Account"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.logoutButton]}
        onPress={handleLogoutInstead}
        disabled={loading}
      >
        <Text style={styles.buttonText}>Log Out Instead</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.cancelButton]}
        onPress={() => navigation.goBack()}
        disabled={loading}
      >
        <Text style={styles.buttonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "#f8f8f8",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#10294f",
  },
  warningText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 22,
  },
  button: {
    width: "80%",
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: "#ff4d4d",
  },
  logoutButton: {
    backgroundColor: "#ff8f19",
  },
  cancelButton: {
    backgroundColor: "#1f526b",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
