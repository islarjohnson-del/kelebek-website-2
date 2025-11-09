import { useNavigation, useRoute } from "@react-navigation/native";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { Alert, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { auth, db } from "../Information/firebase";

export default function AgreePoliciesScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { uid, username, email, birthDay, birthMonth, birthYear, age, interests } = route.params || {};

  // ✅ Agree to policies and go to VerifyScreen
  const handleAgree = async () => {
    try {
      if (!uid) throw new Error("Missing user ID");

      await updateDoc(doc(db, "users", uid), { agreedToPolicies: true });

      navigation.reset({
        index: 0,
        routes: [
          {
            name: "VerifyScreen",
            params: { uid, username, email, birthDay, birthMonth, birthYear, age, interests },
          },
        ],
      });
    } catch (error) {
      console.error("Failed to agree to policies:", error);
      Alert.alert("Error", "Could not agree to policies. Try again.");
    }
  };

  // ⬅ Back button: delete account and restart signup
  const handleBack = async () => {
    try {
      if (uid) {
        // Delete Firestore document
        await deleteDoc(doc(db, "users", uid));
      }

      // Delete Firebase Auth user
      if (auth.currentUser) {
        await auth.currentUser.delete();
      }

      // Reset navigation to SignUp
      navigation.reset({
        index: 0,
        routes: [{ name: "SignUp" }],
      });
    } catch (error) {
      console.error("Failed to delete user:", error);
      Alert.alert(
        "Error",
        "Could not restart sign-up. Make sure you are logged in and try again."
      );
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          {/* Back Button */}
          <TouchableOpacity onPress={handleBack} style={{ marginBottom: 20 }}>
            <Image source={require("../assets/images/ArrowLeftLight.png")} style={{ width: 24, height: 24 }} />
          </TouchableOpacity>

          <Text style={styles.title}>Welcome to Kelebek!</Text>
          <Text style={styles.subtitle}>
            By joining, you agree to the following policies:
          </Text>

          <Text style={styles.policyText}>
            • Use your real name.{"\n"}
            • If you’re under 16, you need parental consent{"\n"}
            • Be respectful: no bullying, hate speech, or threats{"\n"}
            • Don’t share inappropriate or illegal content{"\n"}
            • 1-on-1 chats only happen if both users agree{"\n"}
            • You must accept a request before joining a private group{"\n"}
            • Realm chats are public: anyone can see and join{"\n"}
            • Voice and video calls follow the same rules as text{"\n"}
            • Only share content you own or have rights to{"\n"}
            • Report and block if someone breaks the rules{"\n"}
            • Reported content may be saved and reviewed{"\n"}
            • Breaking rules can lead to removal
          </Text>

          <Text style={styles.subtitle}>
            By clicking Agree, you accept all our policies.
          </Text>

          <TouchableOpacity style={styles.button} onPress={handleAgree}>
            <Text style={styles.buttonText}>Agree</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1f526b" },
  title: { fontSize: 24, fontWeight: "bold", color: "#fff", marginBottom: 5 },
  subtitle: { fontSize: 16, color: "#fff", marginBottom: 20 },
  policyText: { fontSize: 14, color: "#fff", marginBottom: 40 },
  button: {
    backgroundColor: "#ff8f19",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
