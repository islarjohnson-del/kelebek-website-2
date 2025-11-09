import { useRoute } from "@react-navigation/native";
import { format } from "date-fns";
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import React, { useContext, useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { db } from "../Information/firebase";
import { useTheme } from "../Information/ThemeContext";
import { UserContext } from "../Information/UserContext";

export default function ProfileScreen() {
  const route = useRoute();
  const { user: loggedInUser } = useContext(UserContext);
  const { isDarkMode } = useTheme();

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [friendStatus, setFriendStatus] = useState(null);
  const [friendSince, setFriendSince] = useState(null);

  const routeUser = route.params?.user;

  // Fetch full user document
  useEffect(() => {
    const fetchUserData = async () => {
      if (!routeUser?.userId) return;
      try {
        const userRef = doc(db, "users", routeUser.userId);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          setProfileUser({ id: routeUser.userId, ...docSnap.data() });
        } else {
          setProfileUser(routeUser);
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        setProfileUser(routeUser);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [routeUser]);

  // Check friendship status
  useEffect(() => {
    const checkFriendship = async () => {
      if (!loggedInUser?.uid || !profileUser?.id) return;
      try {
        const friendsCol = collection(db, "friends");
        const q = query(
          friendsCol,
          where("user1", "in", [loggedInUser.uid, profileUser.id]),
          where("user2", "in", [loggedInUser.uid, profileUser.id])
        );
        const querySnap = await getDocs(q);
        if (!querySnap.empty) {
          const docData = querySnap.docs[0].data();
          setFriendStatus(docData.status);
          setFriendSince(docData.since?.toDate());
        } else {
          setFriendStatus("none");
        }
      } catch (err) {
        console.error("Error checking friendship:", err);
      }
    };
    checkFriendship();
  }, [loggedInUser, profileUser]);

  const handleFriendAction = async () => {
    if (!loggedInUser?.uid || !profileUser?.id) return;

    const friendshipId =
      loggedInUser.uid < profileUser.id
        ? `${loggedInUser.uid}_${profileUser.id}`
        : `${profileUser.id}_${loggedInUser.uid}`;
    const friendshipRef = doc(db, "friends", friendshipId);

    try {
      if (friendStatus === "none") {
        await setDoc(friendshipRef, {
          user1: loggedInUser.uid,
          user2: profileUser.id,
          status: "requested",
          from: loggedInUser.uid,
          createdAt: serverTimestamp(),
        });
        setFriendStatus("requested");
      } else if (friendStatus === "pending") {
        await updateDoc(friendshipRef, {
          status: "friends",
          since: serverTimestamp(),
        });
        setFriendStatus("friends");
        setFriendSince(new Date());
      }
    } catch (err) {
      console.error("Error updating friendship:", err);
    }
  };

  const getFriendButtonText = () => {
    if (friendStatus === "friends") {
      if (!friendSince) return "Friends";
      const now = new Date();
      const diffMs = now - friendSince;
      const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
      const months = Math.floor((diffMs % (1000 * 60 * 60 * 24 * 365)) / (1000 * 60 * 60 * 24 * 30));
      const days = Math.floor((diffMs % (1000 * 60 * 60 * 24 * 30)) / (1000 * 60 * 60 * 24));
      return `Friends for ${years} years, ${months} months, ${days} days`;
    } else if (friendStatus === "requested") {
      return "Friend Request Sent";
    } else if (friendStatus === "pending") {
      return "Accept Friend Request";
    }
    return "Request Friend";
  };

  if (loading || !profileUser) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const { username, displayName, pronouns, interests = [], image, birthday } = profileUser;

  const displayUserName = username?.trim() || displayName?.trim() || "Unnamed User";

  // Age calculation
  let ageStr = "Not set";
  if (birthday) {
    try {
      const dateObj = birthday.toDate ? birthday.toDate() : new Date(birthday);
      const diffMs = new Date() - dateObj;
      const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
      ageStr = `${years} years old`;
    } catch (err) {
      console.warn("Error calculating age:", err);
    }
  }

  // Birthday formatting
  let birthdayStr = "Not set";
  if (birthday) {
    try {
      const dateObj = birthday.toDate ? birthday.toDate() : new Date(birthday);
      birthdayStr = format(dateObj, "MMMM dd, yyyy");
    } catch {}
  }

  // Pronouns formatting
  let pronounsStr = "Not set";
  if (pronouns) {
    if (Array.isArray(pronouns)) pronounsStr = pronouns.join(" / ");
    else pronounsStr = pronouns.replace(/\s*,\s*/g, " / ");
  }

  // Shared interests
  const loggedInInterests = Array.isArray(loggedInUser?.interests) ? loggedInUser.interests : [];
  const sharedInterests = loggedInInterests.filter((i) => interests.includes(i));
  const sortedInterests = [...sharedInterests, ...interests.filter((i) => !sharedInterests.includes(i))];

  const textColor = isDarkMode ? "#fff" : "#10294f";
  const bgColor = isDarkMode ? "#16181a" : "#fff";
  const cardColor = isDarkMode ? "#2b2b2b" : "#f7f7f7";
  const buttonColor = isDarkMode ? "#b4cde3" : "#1f526b";
  const buttonTextColor = isDarkMode ? "#000" : "#fff";

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: bgColor }]}>
      <View style={styles.profileSection}>
        <View style={[styles.profileBorder, { borderColor: buttonColor }]}>
          <Image
            source={image ? { uri: image } : require("../assets/images/ProfileB.png")}
            style={styles.profileImage}
          />
        </View>

        <Text style={[styles.name, { color: textColor }]}>{displayUserName}</Text>
        <Text style={[styles.info, { color: textColor }]}>{ageStr}</Text>
        <Text style={[styles.info, { color: textColor }]}>Pronouns: {pronounsStr}</Text>
        <Text style={[styles.info, { color: textColor }]}>Birthday: {birthdayStr}</Text>

        <TouchableOpacity
          onPress={handleFriendAction}
          disabled={friendStatus === "requested" || friendStatus === "friends"}
          style={[
            styles.friendButton,
            { backgroundColor: buttonColor, opacity: friendStatus === "requested" ? 0.6 : 1 },
          ]}
        >
          <Text style={[styles.friendButtonText, { color: buttonTextColor }]}>
            {getFriendButtonText()}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <Text style={[styles.cardTitle, { color: textColor }]}>Interests</Text>
        {interests.length > 0 ? (
          <View style={styles.interestContainer}>
            {sortedInterests.map((interest, idx) => {
              const shared = sharedInterests.includes(interest);
              return (
                <View
                  key={idx}
                  style={[
                    styles.interestBubble,
                    { backgroundColor: shared ? "#1f526b" : isDarkMode ? "#444" : "#ccc" },
                  ]}
                >
                  <Text style={{ color: shared ? "#fff" : textColor }}>{interest}</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={{ color: textColor }}>No interests listed</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", padding: 20 },
  profileSection: { alignItems: "center", marginBottom: 20 },
  profileBorder: { borderWidth: 3, borderRadius: 100, padding: 0 },
  profileImage: { width: 120, height: 120, borderRadius: 100 },
  name: { fontSize: 22, fontWeight: "bold", marginTop: 10 },
  info: { fontSize: 16, marginTop: 4 },
  friendButton: { marginTop: 15, paddingVertical: 10, paddingHorizontal: 25, borderRadius: 25 },
  friendButtonText: { fontSize: 16, fontWeight: "600" },
  card: {
    width: "100%",
    borderRadius: 15,
    padding: 15,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
    marginTop: 10,
  },
  cardTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  interestContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  interestBubble: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
});
