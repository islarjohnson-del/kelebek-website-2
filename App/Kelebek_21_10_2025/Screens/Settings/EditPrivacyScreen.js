import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from "../../Information/ThemeContext";
import { auth, db } from "../../Information/firebase";

const PRIVACY_OPTIONS = [
  'Who can see my Profile Photo',
  'Who can see my age',
  "Who can see if I've read a message",
  'Who can private message me',
  'Who can add me to groups'
];

const PRIVACY_CHOICES = ['Everyone', 'My Friends', 'No one'];

export default function EditPrivacyScreen({ navigation }) {
  const [selectedPrivacy, setSelectedPrivacy] = useState({});
  const { isDarkMode } = useTheme();
  const user = auth.currentUser;

  // Toggle/update privacy choice
  const updatePrivacyOption = (option, choice) => {
    setSelectedPrivacy(prev => ({
      ...prev,
      [option]: choice,
    }));
  };

  // Load privacy from Firestore or cache
  useEffect(() => {
    const loadPrivacy = async () => {
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists() && snap.data().privacy) {
          setSelectedPrivacy(snap.data().privacy);

          // Cache locally
          await AsyncStorage.setItem("cachedPrivacy", JSON.stringify(snap.data().privacy));
        } else {
          // If no Firestore data, use cache
          const cached = await AsyncStorage.getItem("cachedPrivacy");
          if (cached) setSelectedPrivacy(JSON.parse(cached));
          else {
            // Initialize with defaults
            const defaults = {};
            PRIVACY_OPTIONS.forEach(option => defaults[option] = 'Everyone');
            setSelectedPrivacy(defaults);
          }
        }
      } catch (e) {
        console.error("Failed to load privacy settings", e);
      }
    };

    loadPrivacy();
  }, [user]);

  // Save updated privacy
  const handleSave = async () => {
    if (!user) return;

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { privacy: selectedPrivacy });

      // Update cache
      await AsyncStorage.setItem("cachedPrivacy", JSON.stringify(selectedPrivacy));

      navigation.goBack();
    } catch (e) {
      console.error("Failed to save privacy settings", e);
      Alert.alert("Error", "Failed to save privacy settings. Please try again.");
    }
  };

  if (!user || Object.keys(selectedPrivacy).length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]} edges={['left','right','bottom']}>
        <Text style={{ color: isDarkMode ? "#fff" : "#1f526b", marginTop: 30, textAlign: 'center' }}>
          Loading user data...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]} edges={['left','right','bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.headerText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
          Edit your privacy settings
        </Text>
        <Text style={[styles.subText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
          Choose how to customize your account privacy or keep it private
        </Text>

        <View style={{ marginTop: 20 }}>
          {PRIVACY_OPTIONS.map(option => (
            <TouchableOpacity
              key={option}
              onPress={() => {
                Alert.alert(
                  option,
                  'Select privacy',
                  PRIVACY_CHOICES.map(choice => ({
                    text: choice,
                    onPress: () => updatePrivacyOption(option, choice),
                  }))
                );
              }}
              style={{
                backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3",
                paddingHorizontal: 15,
                borderColor: isDarkMode ? "#b4cde3" : "#8dadc7ff",
                borderWidth: 0.5,
                marginBottom: 15,
                paddingVertical: 10,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: 10,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: isDarkMode ? "#b4cde3" : "#10294f", fontWeight: 'bold', fontSize: 15 }}>
                {option}
              </Text>
              <Text style={{ color: isDarkMode ? "#b4cde3" : "#10294f", fontSize: 12 }}>
                {selectedPrivacy[option]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'stretch', justifyContent: 'flex-start', paddingHorizontal: 15 },
  headerText: { fontSize: 18, marginBottom: 10, marginTop: 30, fontWeight: 'bold' },
  subText: { fontSize: 12, marginBottom: 20 },
});
