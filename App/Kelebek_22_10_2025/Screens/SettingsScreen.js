import { useFocusEffect } from "@react-navigation/native";
import { Image } from "expo-image";
import { doc, getDoc } from "firebase/firestore";
import React, { useCallback, useContext, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { blurhash } from "../Information/common";
import { auth, db } from "../Information/firebase";
import { useTheme } from "../Information/ThemeContext";
import { UserContext } from "../Information/UserContext";

export default function SettingsScreen({ navigation }) {
  const { user, setUser } = useContext(UserContext);
  const [profilePic, setProfilePic] = useState(null);
  const [background, setBackground] = useState(null);
  const [name, setName] = useState(null);
  const [username, setUsername] = useState(null);
  const [privacy, setPrivacy] = useState(null);
  const [interests, setInterests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [pronouns, setPronouns] = useState([]);
  const [display, setDisplay] = useState([]);
  const [contact, setContact] = useState([]);
  const [age, setAge] = useState(null);

  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();

  useFocusEffect(
    useCallback(() => {
      const loadUserData = async () => {
        const uid = auth.currentUser?.uid;
        if (!uid) return;

        try {
          const docRef = doc(db, "users", uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();

            const birthDate = data.birthDate || {
              day: data.birthDay || 1,
              month: data.birthMonth || 1,
              year: data.birthYear || 2000,
            };
            const calculatedAge = calculateAge(birthDate);

            // Set local state
            setUsername(data.username || null);
            setName(data.name || null);
            setPronouns(data.pronouns || []);
            setProfilePic(data.profilePic || null);
            setAge(data.age || calculatedAge);
            setInterests(data.interests || []);
            setContact(data.contact || []);
            setDisplay(data.display || []);
            setPrivacy(data.privacy || null);
            setNotifications(data.notifications || []);
            setBackground(data.background || null);

            // Update UserContext
            setUser(prev => ({
              ...prev,
              username: data.username || prev?.username,
              name: data.name || prev?.name,
              pronouns: data.pronouns || prev?.pronouns,
              profilePic: data.profilePic || prev?.profilePic,
              age: data.age || calculatedAge,
              interests: data.interests || prev?.interests,
              contact: data.contact || prev?.contact,
              display: data.display || prev?.display,
              privacy: data.privacy || prev?.privacy,
              notifications: data.notifications || prev?.notifications,
              background: data.background || prev?.background,
            }));
          }
        } catch (e) {
          console.error("Failed to load user from Firestore:", e);
        }
      };

      loadUserData();
    }, [])
  );

  const calculateAge = (birthDate) => {
    const today = new Date();
    const birth = new Date(Number(birthDate.year), Number(birthDate.month) - 1, Number(birthDate.day));
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={{
        width: '100%',
        height: 50 + insets.top, 
        paddingTop: insets.top,
        backgroundColor: isDarkMode ? "#929191ff" : "#b7b7b7",
        shadowColor: "transparent", 
        elevation: 0, 
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row'
      }}>
        <Text style={{ fontWeight: 'bold', fontSize: 20, color: '#10294f' }}>Settings</Text>
      </View>

      <SafeAreaView
        style={[styles.content, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
        edges={["bottom", "left", "right"]}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
          {/* Account Section */}
          <SectionHeader style={{ color: isDarkMode ? "#fff" : "#1f526b" }} title="Account" />

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("EditProfileScreen", {
                currentProfilePic: profilePic,
                onSave: (newProfilePic) => setProfilePic(newProfilePic),
              })
            }
          >
            <View
              style={{
                width: "100%",
                height: 75,
                backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3",
                borderBottomColor: isDarkMode ? "#b4cde3" : "#10294f",
                borderTopColor: isDarkMode ? "#b4cde3" : "#10294f",
                borderWidth: 0.25,
                paddingHorizontal: 12,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{ color: isDarkMode ? "#b4cde3" : "#1f526b", fontSize: 18, fontWeight: "bold" }}
              >
                Profile Picture
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Image
                  source={profilePic ? { uri: profilePic } : require("../assets/images/ProfileB.png")}
                  style={{ width: 60, height: 60, borderRadius: 30, marginRight: 10, borderColor: isDarkMode ? "#b4cde3" : "#1f526b", borderWidth: 2 }}
                  placeholder={blurhash}
                  transition={400}
                />
                <Image
                  source={isDarkMode ? require("../assets/images/ArrowLight.png") : require("../assets/images/Arrow.png")}
                  style={{ width: 24, height: 24 }}
                  placeholder={blurhash}
                  transition={200}
                />
              </View>
            </View>
          </TouchableOpacity>

          <Strip Section="Name" Details={name || "Not set"} onPress={() => navigation.navigate("EditNameScreen", { currentName: name, onSave: setName })} isDarkMode={isDarkMode} />
          <Strip Section="Username" Details={username || "Not set"} onPress={() => navigation.navigate("EditUserScreen", { currentUser: username, onSave: setUsername })} isDarkMode={isDarkMode} />
          <Strip Section="Pronouns" Details={pronouns.join(" / ")} onPress={() => navigation.navigate("EditPronounsScreen", { currentPronouns: pronouns, onSave: setPronouns })} isDarkMode={isDarkMode} />
          <Strip Section="Age" Details={age || "Not set"} onPress={() => navigation.navigate("EditAgeScreen", { age: age })} isDarkMode={isDarkMode} />
          <Strip Section="Interests" onPress={() => navigation.navigate("EditInterestsScreen", { currentInterests: interests, onSave: setInterests })} isDarkMode={isDarkMode} />
          <Strip Section="Background" onPress={() => navigation.navigate("EditBackgroundScreen", { currentBackground: background, onSave: setBackground })} isDarkMode={isDarkMode} />
          <Strip Section="Contact Details" onPress={() => navigation.navigate("EditContactScreen", { currentContact: contact, onSave: setContact })} isDarkMode={isDarkMode} />
          <Strip Section="Privacy" onPress={() => navigation.navigate("EditPrivacyScreen", { currentPrivacy: privacy, onSave: setPrivacy })} isDarkMode={isDarkMode} />

          {/* Display Section */}
          <SectionHeader style={{ color: isDarkMode ? "#fff" : "#1f526b" }} title="Display" />
          <Strip Section="Display" onPress={() => navigation.navigate("EditDisplayScreen", { currentDisplay: display, onSave: setDisplay })} hasTopBorder isDarkMode={isDarkMode} />
          <Strip Section="Notifications" onPress={() => navigation.navigate("EditNotificationsScreen", { currentNotifications: notifications, onSave: setNotifications })} isDarkMode={isDarkMode} />

          {/* Support */}
          <SectionHeader style={{ color: isDarkMode ? "#fff" : "#1f526b" }} title="Support" />
          <Strip Section="Report Bugs" onPress={() => navigation.navigate("ReportBugsScreen", { userData: { username, age } })} hasTopBorder isDarkMode={isDarkMode} />
          <Strip Section="Suggest a Feature" onPress={() => navigation.navigate("SuggestionsScreen", { userData: { username, age } })} isDarkMode={isDarkMode} />
          <Strip Section="Help" onPress={() => navigation.navigate("HelpScreen")} isDarkMode={isDarkMode} />
          <Strip Section="Policies" onPress={() => navigation.navigate("PoliciesScreen")} isDarkMode={isDarkMode} />
          <Strip Section="Report a User" isDarkMode={isDarkMode} />
          <Strip Section="Blocked Users" isDarkMode={isDarkMode} />

          {/* Log Out */}
          <SectionHeader style={{ color: isDarkMode ? "#fff" : "#1f526b" }} title="Log Out" />
          <Strip Section="Log Out" onPress={() => navigation.navigate("LogOutScreen")} hasTopBorder isDarkMode={isDarkMode} />
          <Strip Section="Delete Account" onPress={() => navigation.navigate("DeleteAccountScreen")} isDarkMode={isDarkMode} />

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// Components
const SectionHeader = ({ title, style }) => (
  <Text style={[{ fontSize: 25, fontWeight: "bold", marginTop: 30, marginBottom: 15, marginLeft: 15 }, style]}>
    {title}
  </Text>
);

export const Strip = ({ Section, Details, onPress, style, isDarkMode, hasTopBorder = false }) => (
  <TouchableOpacity onPress={onPress}>
    <View
      style={[
        {
          height: 50,
          backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3",
          borderColor: isDarkMode ? "#b4cde3" : "#10294f",
          borderBottomWidth: 0.4,
          paddingHorizontal: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          borderTopWidth: hasTopBorder ? 0.4 : 0,
        },
        style,
      ]}
    >
      <Text style={{ color: isDarkMode ? "#b4cde3" : "#1f526b", fontSize: 18, fontWeight: "bold" }}>{Section}</Text>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {Details ? <Text style={{ color: isDarkMode ? "#b4cde3" : "#1f526b", fontSize: 12, marginRight: 10 }}>{Details}</Text> : null}
        <Image
          source={isDarkMode ? require("../assets/images/ArrowLight.png") : require("../assets/images/Arrow.png")}
          style={{ width: 24, height: 24 }}
          placeholder={blurhash}
          transition={200}
        />
      </View>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#b7b7b7" },
  content: { flex: 1, backgroundColor: "#fff" },
});
