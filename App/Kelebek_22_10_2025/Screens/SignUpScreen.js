import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useContext, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SignUpKeyboardView from "../components/SignUpKeyboardView";
import { blurhash } from "../Information/common";
import { auth, db } from "../Information/firebase";
import { UserContext } from "../Information/UserContext";
import { resetTo } from "../navigationRef";

function validatePassword(password) {
  return {
    length: password.length >= 10,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
}

export default function SignUpScreen() {
  const navigation = useNavigation();
  const { setUser } = useContext(UserContext);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [birthDay, setBirthDay] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [interests, setInterests] = useState([]);

  const INTEREST_OPTIONS = [
    "Gaming","Fashion and Design","Pop culture and Celebrities","Art",
    "Study Tips","Career Ideas","General Chat","Sports","Books",
    "Movies and TV Shows","Acting and Theatre","Creative Writing","Cooking and Recipes","Coding and Tech Projects",
    "Anime and Manga","Lego and Model Building","Music",
    "Pet Pictures and Animals","Debate","Current Events and News",
    "Volunteering","Travel Dreams","Hobbies","Food","Fitness",
    "Science","Memes","Photography","History","Outdoors and Nature","Cars and Motorcycles",
    "Dance","Environment and Sustainability","Gardening","DIY and Crafts",
    "Collecting","Puzzles and Brain Teasers","Board Games and Card Games","Magic and Illusions",
    "Astrology and Astronomy","Martial Arts","Yoga and Meditation","Robotics"
  ];

  const toggleInterest = (interest) => {
    if (interests.includes(interest)) {
      setInterests(prev => prev.filter(i => i !== interest));
    } else {
      setInterests(prev => [...prev, interest]);
    }
  };

  const calculateAge = (day, month, year) => {
    const today = new Date();
    const birth = new Date(Number(year), Number(month) - 1, Number(day));
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  const passwordValidation = validatePassword(password);
  const isPasswordValid = Object.values(passwordValidation).every(Boolean);

  const handleSignUp = async () => {
    // Basic validation
    if (!username.trim() || !email.trim() || !isPasswordValid) {
      Alert.alert("Error", "Please fill all fields correctly and ensure the password meets the requirements.");
      return;
    }

    if (!birthDay || !birthMonth || !birthYear || interests.length < 5) {
      Alert.alert("Error", "Please complete all fields and select at least 5 interests.");
      return;
    }

    const age = calculateAge(birthDay, birthMonth, birthYear);
    if (age < 11 || age > 18) {
      resetTo("BlockedScreen", { reason: "ageRestriction" });
      return;
    }

    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Send email verification to child
      await sendEmailVerification(user);

      const birthDateObj = new Date(Number(birthYear), Number(birthMonth) - 1, Number(birthDay));

      const userData = {
        username,
        email,
        age,
        interests,
        birthDate: {
          day: Number(birthDay),
          month: Number(birthMonth),
          year: Number(birthYear),
        },
        birthday: birthDateObj.toISOString(), // 👈 store full date string (for display)
        agreedToPolicies: false,
        parentVerified: age < 16 ? false : true,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", user.uid), userData);

      // Save locally
      await AsyncStorage.multiSet([
        ["currentUserUid", user.uid],
        ["currentUser", JSON.stringify({ uid: user.uid, ...userData })],
        ["hasSeenWelcome", "true"],
      ]);

      setUser({ uid: user.uid, ...userData });

      // Navigate to policies screen
      resetTo("AgreePoliciesScreen", { uid: user.uid });
    } catch (error) {
      console.error("Signup error:", error);
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Error", "This email is already in use.");
      } else {
        Alert.alert("Error", "Failed to create account. Try again.");
      }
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
          onPress={() => navigation.reset({ index: 0, routes: [{ name: "Welcome" }] })}
        >
          <View style={styles.backButton}>
            <Image
              source={require("../assets/images/ArrowLeftLight.png")}
              style={{ width: 20, height: 22 }}
            />
          </View>
        </TouchableOpacity>
        
           <SignUpKeyboardView>
            <View style={styles.sheet}>
              
          <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}>
            {/* Username */}
            <Text style={styles.sectionTitle}>Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter username"
              placeholderTextColor="#aaa"
            />

            {/* Email */}
            <Text style={styles.sectionTitle}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter email"
              placeholderTextColor="#aaa"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            {/* Password */}
            <Text style={styles.sectionTitle}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name={showPassword ? "eye-off" : "eye"} size={22} color="#1f526b" />
              </TouchableOpacity>
            </View>

            {/* Password rules */}
            <View style={styles.rulesContainer}>
              <Text style={[styles.ruleText, passwordValidation.length ? styles.ruleValid : styles.ruleInvalid]}>
                • At least 10 characters
              </Text>
              <Text style={[styles.ruleText, passwordValidation.uppercase ? styles.ruleValid : styles.ruleInvalid]}>
                • At least one uppercase letter
              </Text>
              <Text style={[styles.ruleText, passwordValidation.number ? styles.ruleValid : styles.ruleInvalid]}>
                • At least one number
              </Text>
              <Text style={[styles.ruleText, passwordValidation.special ? styles.ruleValid : styles.ruleInvalid]}>
                • At least one special character
              </Text>
            </View>

            {/* DOB */}
            <Text style={styles.sectionTitle}>Date of Birth</Text>
            <View style={styles.dobRow}>
              <TextInput style={styles.dobBox} value={birthDay} onChangeText={setBirthDay} placeholder="DD" placeholderTextColor="#10294f" keyboardType="numeric" maxLength={2} />
              <TextInput style={styles.dobBox} value={birthMonth} onChangeText={setBirthMonth} placeholder="MM" placeholderTextColor="#10294f" keyboardType="numeric" maxLength={2} />
              <TextInput style={styles.dobBox} value={birthYear} onChangeText={setBirthYear} placeholder="YYYY" placeholderTextColor="#10294f" keyboardType="numeric" maxLength={4} />
            </View>

            {/* Interests */}
            <Text style={styles.sectionTitle}>Interests</Text>
            <Text style={styles.sectionLabel}>Select at least 5 interests: You can edit these later.</Text>
            <View style={styles.interestsContainer}>
              {INTEREST_OPTIONS.map((interest) => (
                <TouchableOpacity
                  key={interest}
                  style={[styles.interestButton, interests.includes(interest) && styles.selectedInterest]}
                  onPress={() => toggleInterest(interest)}
                >
                  <Text>{interest}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Submit */}
            <View style={{ marginTop: 20 }}>
              <TouchableOpacity
                style={[styles.signUpButton, !isPasswordValid && styles.signUpButtonDisabled]}
                onPress={handleSignUp}
                disabled={!isPasswordValid}
              >
                <Text style={styles.signUpButtonText}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

        </View>
       </SignUpKeyboardView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bgImage: { position: "absolute", top: 0, left: 0, right: 0, width: "100%", height: 350, resizeMode: "cover" },
  sheet: { marginTop: 120, borderTopLeftRadius: 40, borderTopRightRadius: 40, backgroundColor: "#1f526b", padding: 25 },
  input: { backgroundColor: "#fff", padding: 12, borderRadius: 10, marginVertical: 10 },
  sectionTitle: { fontWeight: "bold", fontSize: 22, color: "#fff", marginTop: 10, marginBottom: 5 },
  dobRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10, marginBottom: 10 },
  dobBox: { flex: 1, backgroundColor: "#b4cde3", borderRadius: 6, paddingVertical: 10, marginHorizontal: 5, textAlign: "center", fontSize: 16, color: "#10294f", fontWeight: "bold" },
  sectionLabel: { fontSize: 16, color: "#fff", marginTop: 2, marginBottom: 10 },
  interestsContainer: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-start" },
  interestButton: { padding: 10, borderRadius: 20, backgroundColor: "#fff", margin: 5 },
  selectedInterest: { backgroundColor: "#ff8f19" },
  passwordContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 10, marginVertical: 10, paddingHorizontal: 10, height: 50 },
  passwordInput: { flex: 1, height: "100%", fontSize: 16, color: "#10294f", paddingVertical: 0, marginRight: 8 },
  eyeButton: { padding: 6, justifyContent: "center", alignItems: "center" },
  rulesContainer: { marginTop: -4, marginBottom: 12 },
  ruleText: { fontSize: 13, marginVertical: 2 },
  ruleValid: { color: "lightgreen" },
  ruleInvalid: { color: "orange" },
  signUpButton: { backgroundColor:"#b4cde3", paddingVertical: 14, paddingHorizontal: 20, borderRadius: 10, alignItems: "center", marginTop: 20 },
  signUpButtonDisabled: { backgroundColor: "gray", opacity: 0.8 },
  signUpButtonText: { fontSize: 14, fontWeight: "bold", color: "#10294f" },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1f526b",
    justifyContent: "center",
    alignItems: "center",
  },
});
