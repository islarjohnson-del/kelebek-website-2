import { Ionicons } from "@expo/vector-icons";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../Information/ThemeContext";
import { auth } from "../../Information/firebase";

function PasswordInput({
  value,
  onChangeText,
  placeholder,
  showPassword,
  setShowPassword,
  isDarkMode,
}) {
  return (
    <View
      style={[
        styles.inputContainer,
        { backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3" },
      ]}
    >
      <TextInput
        style={[styles.input, { color: isDarkMode ? "#fff" : "#000" }]}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!showPassword}
        placeholder={placeholder}
        placeholderTextColor={isDarkMode ? "#d1d1d1" : "#555"}
      />
      <TouchableOpacity
        onPress={() => setShowPassword(!showPassword)}
        style={styles.eyeButton}
      >
        <Ionicons
          name={showPassword ? "eye-off" : "eye"}
          size={22}
          color={isDarkMode ? "#fff" : "#1f526b"}
        />
      </TouchableOpacity>
    </View>
  );
}

// Password validation
function validatePassword(password) {
  return {
    length: password.length >= 10,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
}

export default function EditPassword({ navigation }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const { isDarkMode } = useTheme();
  const user = auth.currentUser;

  const passwordValidation = validatePassword(newPassword);
  const isPasswordValid = Object.values(passwordValidation).every(Boolean);

  const handleVerify = async () => {
    if (!user || !user.email) {
      Alert.alert("Error", "No authenticated user found.");
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(user.email, oldPassword);
      await reauthenticateWithCredential(user, credential);
      setIsVerified(true);
      Alert.alert("Success", "Old password verified. You can now set a new password.");
    } catch (error) {
      console.error("Reauth error:", error);
      Alert.alert("Error", "Old password is incorrect.");
    }
  };

  const handleSave = async () => {
    if (!isVerified) {
      Alert.alert("Error", "Please verify your old password first.");
      return;
    }

    if (!isPasswordValid) {
      Alert.alert("Error", "New password does not meet all requirements.");
      return;
    }

    try {
      await updatePassword(user, newPassword);
      Alert.alert("Success", "Password updated successfully.");
      navigation.goBack();
    } catch (error) {
      console.error("Update password error:", error);
      Alert.alert("Error", "Failed to update password. Try again.");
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
        style={[
          styles.infoText,
          { color: isDarkMode ? "#fff" : "#1f526b", marginTop: 0 },
        ]}
      >
        This will keep your account secure
      </Text>

      {/* Old Password */}
      <Text style={[styles.label, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
        Please enter your old password first
      </Text>
      <PasswordInput
        value={oldPassword}
        onChangeText={setOldPassword}
        placeholder="Enter your old password"
        showPassword={showOldPassword}
        setShowPassword={setShowOldPassword}
        isDarkMode={isDarkMode}
      />
      <TouchableOpacity
        onPress={handleVerify}
        style={[
          styles.button,
          { backgroundColor: isDarkMode ? "#fff" : "#1f526b" },
        ]}
      >
        <Text
          style={[
            styles.buttonText,
            { color: isDarkMode ? "#1f526b" : "#fff" },
          ]}
        >
          Verify
        </Text>
      </TouchableOpacity>

      {/* New Password */}
      {isVerified && (
        <>
          <Text
            style={[styles.label, { color: isDarkMode ? "#fff" : "#1f526b" }]}
          >
            Please enter your new password
          </Text>
          <PasswordInput
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Enter your new password"
            showPassword={showNewPassword}
            setShowPassword={setShowNewPassword}
            isDarkMode={isDarkMode}
          />

          {/* Password rules */}
          <View style={styles.rulesContainer}>
            <Text
              style={[
                styles.rule,
                { color: passwordValidation.length ? "green" : "red" },
              ]}
            >
              • At least 10 characters
            </Text>
            <Text
              style={[
                styles.rule,
                { color: passwordValidation.uppercase ? "green" : "red" },
              ]}
            >
              • At least one uppercase letter
            </Text>
            <Text
              style={[
                styles.rule,
                { color: passwordValidation.number ? "green" : "red" },
              ]}
            >
              • At least one number
            </Text>
            <Text
              style={[
                styles.rule,
                { color: passwordValidation.special ? "green" : "red" },
              ]}
            >
              • At least one special character
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleSave}
            style={[
              styles.button,
              {
                backgroundColor: isPasswordValid
                  ? isDarkMode
                    ? "#fff"
                    : "#1f526b"
                  : "gray",
              },
            ]}
            disabled={!isPasswordValid}
          >
            <Text
              style={[
                styles.buttonText,
                { color: isDarkMode ? "#1f526b" : "#fff" },
              ]}
            >
              Save
            </Text>
          </TouchableOpacity>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 10,
  },
  label: {
    marginTop: 30,
    fontSize: 15,
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 50,
    width: "100%",
    marginBottom: 15,
  },
  input: {
    flex: 1,
    fontSize: 18,
    height: "100%",
    paddingHorizontal: 8,
  },
  eyeButton: {
    padding: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  rulesContainer: {
    marginBottom: 15,
    marginTop: -5,
  },
  rule: {
    fontSize: 13,
    marginVertical: 2,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "bold",
  },
});
