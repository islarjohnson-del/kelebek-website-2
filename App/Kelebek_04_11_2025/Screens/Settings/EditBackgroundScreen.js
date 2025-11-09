// Screens/Settings/EditBackgroundScreen.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import { format } from "date-fns";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import React, { useContext, useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../Information/firebase";
import { useTheme } from "../../Information/ThemeContext";
import { UserContext } from "../../Information/UserContext";


const COLORS = ["#EE4F44","#F4AF54","#6E68EE","#57E26B","#FCE638","#E176DF","#AF6CF2","#57B5E2","#16181a","#fff"];

export default function EditBackgroundScreen({ navigation }) {
  const { isDarkMode } = useTheme();
  const { user: loggedInUser } = useContext(UserContext);
  const user = auth.currentUser;
  const [selectedColor, setSelectedColor] = useState("#fff");
  const [loading, setLoading] = useState(true);
  const [profileUser, setProfileUser] = useState(null);
  const [interests, setInterests] = useState([]);

  useEffect(() => {
    const loadUserData = async () => {
      if (!user) return;
      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          setProfileUser({ id: user.uid, ...data });
          if (data.interests) setInterests(data.interests);

          // Use Firestore value if exists, otherwise cached
          const bg = data.profileBackgroundColor || await AsyncStorage.getItem(`cachedBackgroundColor_${user.uid}`);
          if (bg) setSelectedColor(bg);
        }
      } catch (err) {
        console.error("Error loading user data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadUserData();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { profileBackgroundColor: selectedColor });
      await AsyncStorage.setItem(`cachedBackgroundColor_${user.uid}`, selectedColor);
      navigation.goBack();
    } catch (e) {
      console.error("Failed to save background color:", e);
    }
  };

  if (loading || !profileUser) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const { username, displayName, pronouns, profilePic, profileUrl, age } = profileUser;
  const displayUserName = username?.trim() || displayName?.trim() || "Unnamed User";
  const imageSource = profilePic || profileUrl ? { uri: profilePic || profileUrl } : require("../../assets/images/ProfileB.png");
  const isBackgroundDark = selectedColor === "#16181a" || selectedColor === "#6E68EE" || selectedColor === "#AF6CF2" || selectedColor === "#EE4F44"|| selectedColor === "#E176DF" ;
  const profileTextColor = isBackgroundDark ? "#fff" :  "#10294f";
  const bgColor = isDarkMode ? "#16181a" : "#fff";
  const cardColor =  "#f7f7f7";

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={["left", "right", "bottom"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.headerText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>Choose Your Profile Background</Text>

        <View style={styles.colorRow}>
          {COLORS.map((color, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => setSelectedColor(color)}
              style={[styles.colorCircle, { backgroundColor: color, borderColor: selectedColor === color ? "#000" : "#1f526b" }]}
            />
          ))}
        </View>

        <Text style={[styles.previewLabel, { color: isDarkMode ? "#fff" : "#1f526b" }]}>Profile Preview</Text>

        <View style={[styles.previewContainer, { backgroundColor: selectedColor }]}>
          <View style={styles.previewProfileSection}>
            <View style={[styles.profileBorder]}>
              <Image source={imageSource} style={styles.profileImage} />
            </View>
            <Text style={[styles.name, { color: profileTextColor }]}>{displayUserName}</Text>
        {/* ✅ Pronouns / Age / Birthday */}
        {(pronouns || age || profileUser.birthDate || profileUser.birthday) && (
        <View style={{ marginTop: 4, alignItems: "center" }}>
            {/* Pronouns */}
            {pronouns && (
            <Text style={[styles.info, { color: profileTextColor }]}>
                {Array.isArray(pronouns) ? pronouns.join(" / ") : pronouns.replace(/\s*,\s*/g, " / ")}
            </Text>
            )}

            {/* Age */}
            {age && (
            <Text style={[styles.info, { color: profileTextColor }]}>
                {age}
            </Text>
            )}

            {/* Birthday */}
            {(profileUser.birthDate || profileUser.birthday) && (() => {
            let dateObj;
            if (profileUser.birthDate?.toDate) dateObj = profileUser.birthDate.toDate();
            else if (typeof profileUser.birthDate === "string") dateObj = new Date(profileUser.birthDate);
            else if (profileUser.birthDate?.seconds) dateObj = new Date(profileUser.birthDate.seconds * 1000);
            else if (profileUser.birthDate?.year && profileUser.birthDate?.month && profileUser.birthDate?.day)
                dateObj = new Date(profileUser.birthDate.year, profileUser.birthDate.month - 1, profileUser.birthDate.day);
            else if (profileUser.birthday) dateObj = new Date(profileUser.birthday);

            if (!dateObj || isNaN(dateObj.getTime())) return null;

            const day = dateObj.getDate();
            const month = format(dateObj, "MMMM");
            const getOrdinal = (n) => (n >= 11 && n <= 13 ? "th" : [,"st","nd","rd"][n % 10] || "th");
            return (
                <Text style={[styles.info, { color: profileTextColor }]}>
                {`${month} ${day}${getOrdinal(day)}`}
                </Text>
            );
            })()}
        </View>
        )}
          </View>
          <View style={[styles.card, { backgroundColor: cardColor }]}>
            <Text style={[styles.cardTitle, { color:  "#10294f" }]}>Interests</Text>
            {interests.length > 0 ? (
              <View style={styles.interestContainer}>
                {interests.slice(0, 5).map((interest, idx) => (
                  <View key={idx} style={[styles.interestBubble, { backgroundColor: "#d1dee4" }]}>
                    <Text style={{ color: "#10294f", fontSize: 12 }}>{interest}</Text>
                  </View>
                ))}
              </View>
            ) : <Text style={{ color: "#10294f", fontSize: 12 }}>No interests listed</Text>}
          </View>
        </View>

        <TouchableOpacity onPress={handleSave} style={[styles.saveButton, { backgroundColor: isDarkMode ? "#fff" : "#1f526b" }]}>
          <Text style={{ fontSize: 14, fontWeight: "bold", color: isDarkMode ? "#1f526b" : "#fff" }}>Save</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, paddingHorizontal: 15 },
  headerText: { fontSize: 18, fontWeight: "bold", marginTop: 30, marginBottom: 15, textAlign: "center" },
  colorRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginBottom: 20 },
  colorCircle: { width: 40, height: 40, borderRadius: 20, margin: 6, borderWidth: 2 },
  previewLabel: { fontSize: 16, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  previewContainer: { width: "100%", borderRadius: 20, padding: 20, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.15, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 4, marginBottom: 25 },
  previewProfileSection: { alignItems: "center", marginBottom: 10 },
  profileBorder: { borderWidth: 3, borderRadius: 100, padding: 0, borderColor: "#1f526b" },
  profileImage: { width: 70, height: 70, borderRadius: 100 },
  name: { fontSize: 16, fontWeight: "bold", marginTop: 8 },
  info: { fontSize: 12, marginTop: 3 },
  card: { width: "95%", borderRadius: 10, padding: 10, marginTop: 10 },
  cardTitle: { fontSize: 14, fontWeight: "bold", marginBottom: 5 },
  interestContainer: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  interestBubble: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 15, marginBottom: 5 },
  saveButton: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 10, alignItems: "center", marginTop: 20 },
});
