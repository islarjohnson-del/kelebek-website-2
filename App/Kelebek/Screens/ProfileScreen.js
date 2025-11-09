import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import { format } from "date-fns";
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc
} from "firebase/firestore";
import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../Information/firebase";
import { UserContext } from "../Information/UserContext";

export default function ProfileScreen() {
  const route = useRoute();
  const { user: loggedInUser } = useContext(UserContext);
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [friendStatus, setFriendStatus] = useState(null);
  const [friendSince, setFriendSince] = useState(null);
  const [bgColor, setBgColor] = useState("#fff");
  const routeUser = route.params?.user;

  // ✅ Load profile + background color
  useEffect(() => {
    if (!routeUser) return;

    const loadProfile = async () => {
      try {
        const userId = routeUser.id || routeUser.uid || routeUser.userId;
        if (!userId) return console.warn("⚠️ No userId provided");

        const userRef = doc(db, "users", userId);
        const unsubscribe = onSnapshot(userRef, async (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            setProfileUser({ id: userId, ...data });

            // background color
            let color = data.profileBackgroundColor;
            if (!color)
              color = await AsyncStorage.getItem(`cachedBackgroundColor_${userId}`);
            if (color) setBgColor(color);
            if (data.profileBackgroundColor)
              await AsyncStorage.setItem(
                `cachedBackgroundColor_${userId}`,
                data.profileBackgroundColor
              );
          } else {
            const cached = await AsyncStorage.getItem(
              `cachedBackgroundColor_${userId}`
            );
            setProfileUser({ id: userId, ...routeUser });
            if (cached) setBgColor(cached);
          }
          setLoading(false);
        });

        return () => unsubscribe();
      } catch (err) {
        console.error("Error fetching user data:", err);
        setProfileUser(routeUser);
        setLoading(false);
      }
    };

    loadProfile();
  }, [routeUser]);

  // ✅ Refresh on focus
  useFocusEffect(
    useCallback(() => {
      if (!profileUser?.id) return;
      const userRef = doc(db, "users", profileUser.id);
      getDoc(userRef).then((snap) => {
        if (snap.exists()) setProfileUser({ id: profileUser.id, ...snap.data() });
      });
    }, [profileUser?.id])
  );

  // ✅ Friendship listener (fixed)
  useEffect(() => {
    if (!loggedInUser?.uid || !profileUser?.id) return;

    const friendshipId =
      loggedInUser.uid < profileUser.id
        ? `${loggedInUser.uid}_${profileUser.id}`
        : `${profileUser.id}_${loggedInUser.uid}`;
    const friendshipRef = doc(db, "friends", friendshipId);

    const unsubscribe = onSnapshot(friendshipRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();

        if (data.status === "requested" && data.from === loggedInUser.uid)
          setFriendStatus("requested");
        else if (data.status === "requested" && data.from !== loggedInUser.uid)
          setFriendStatus("pending");
        else if (data.status === "friends") {
          setFriendStatus("friends");
          if (data.since) setFriendSince(data.since.toDate());
        } else if (data.status === "blocked") {
          setFriendStatus("blocked");
        }
      } else {
        setFriendStatus("none");
        setFriendSince(null);
      }
    });

    return () => unsubscribe();
  }, [loggedInUser, profileUser]);

  // ✅ Handle friend actions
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
      } else if (friendStatus === "pending") {
        await updateDoc(friendshipRef, {
          status: "friends",
          since: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error("Error updating friendship:", err);
    }
  };

  // ✅ Handle block
  const handleBlock = async () => {
    if (!loggedInUser?.uid || !profileUser?.id) return;

    const friendshipId =
      loggedInUser.uid < profileUser.id
        ? `${loggedInUser.uid}_${profileUser.id}`
        : `${profileUser.id}_${loggedInUser.uid}`;
    const friendshipRef = doc(db, "friends", friendshipId);

    try {
      await setDoc(friendshipRef, {
        user1: loggedInUser.uid,
        user2: profileUser.id,
        status: "blocked",
        from: loggedInUser.uid,
        createdAt: serverTimestamp(),
      });
      setFriendStatus("blocked");
    } catch (err) {
      console.error("Error blocking user:", err);
    }
  };

  // ✅ Dynamic button text
  const getFriendButtonText = () => {
    if (friendStatus === "friends") {
      if (!friendSince) return "Friends";
      const now = new Date();
      const diffMs = now - friendSince;
      const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
      const months = Math.floor(
        (diffMs % (1000 * 60 * 60 * 24 * 365)) /
          (1000 * 60 * 60 * 24 * 30)
      );
      const days = Math.floor(
        (diffMs % (1000 * 60 * 60 * 24 * 30)) / (1000 * 60 * 60 * 24)
      );
      return `Friends for ${years}y ${months}m ${days}d`;
    } else if (friendStatus === "requested") return "Friend Request Sent";
    else if (friendStatus === "pending") return "Accept Friend Request";
    else if (friendStatus === "blocked") return "Blocked";
    return "Request Friend";
  };

  // ✅ Loading state
  if (loading || !profileUser) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Extract data
  const {
    username,
    displayName,
    pronouns,
    interests = [],
    profilePic,
    profileUrl,
    birthDate,
    birthday,
  } = profileUser;

  const displayUserName =
    username?.trim() || displayName?.trim() || "Unnamed User";
  const imageSource =
    profilePic || profileUrl
      ? { uri: profilePic || profileUrl }
      : require("../assets/images/ProfileB.png");

  // Age + birthday formatting
  let ageStr = "";
  let birthdayStr = "";
  try {
    let dateObj;
    if (birthDate?.toDate) dateObj = birthDate.toDate();
    else if (typeof birthDate === "string") dateObj = new Date(birthDate);
    else if (birthDate?.seconds)
      dateObj = new Date(birthDate.seconds * 1000);
    else if (birthDate?.year && birthDate?.month && birthDate?.day)
      dateObj = new Date(
        birthDate.year,
        birthDate.month - 1,
        birthDate.day
      );
    else if (birthday) dateObj = new Date(birthday);

    if (dateObj && !isNaN(dateObj.getTime())) {
      const diffMs = new Date() - dateObj;
      const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
      ageStr = `${years}`;
      const day = dateObj.getDate();
      const month = format(dateObj, "MMMM");
      const getOrdinal = (n) =>
        n >= 11 && n <= 13
          ? "th"
          : [,"st", "nd", "rd"][n % 10] || "th";
      birthdayStr = `${month} ${day}${getOrdinal(day)}`;
    }
  } catch (err) {
    console.error("Error formatting birthday:", err);
  }

  const pronounsStr = pronouns
    ? Array.isArray(pronouns)
      ? pronouns.join(" / ")
      : pronouns.replace(/\s*,\s*/g, " / ")
    : "";

  const loggedInInterests = Array.isArray(loggedInUser?.interests)
    ? loggedInUser.interests
    : [];
  const sharedInterests = loggedInInterests.filter((i) =>
    interests.includes(i)
  );
  const sortedInterests = [
    ...sharedInterests,
    ...interests.filter((i) => !sharedInterests.includes(i)),
  ];

  const darkBackgrounds = ["#16181a", "#6E68EE", "#AF6CF2", "#EE4F44", "#E176DF"];
  const useLightText = darkBackgrounds.includes(bgColor);
  const textColor = useLightText ? "#fff" : "#10294f";
  const cardColor = "#f7f7f7";
  const buttonColor = "#1f526b";
  const buttonTextColor = "#fff";

  return (
    <View style={{ flex: 1, backgroundColor: bgColor }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.profileSection}>
          <View style={[styles.profileBorder, { borderColor: buttonColor }]}>
            <Image source={imageSource} style={styles.profileImage} />
          </View>
          <Text style={[styles.name, { color: textColor }]}>
            {displayUserName}
          </Text>
          {pronounsStr ? (
            <Text style={[styles.info, { color: textColor }]}>
              {pronounsStr}
            </Text>
          ) : null}
          {ageStr ? (
            <Text style={[styles.info, { color: textColor }]}>{ageStr}</Text>
          ) : null}
          {birthdayStr ? (
            <Text style={[styles.info, { color: textColor }]}>
              {birthdayStr}
            </Text>
          ) : null}

          <TouchableOpacity
            onPress={handleFriendAction}
            disabled={
              friendStatus === "requested" ||
              friendStatus === "friends" ||
              friendStatus === "blocked"
            }
            style={[
              styles.friendButton,
              {
                backgroundColor:
                  friendStatus === "blocked"
                    ? "gray"
                    : buttonColor,
                opacity: friendStatus === "requested" ? 0.6 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.friendButtonText,
                { color: buttonTextColor },
              ]}
            >
              {getFriendButtonText()}
            </Text>
          </TouchableOpacity>

          {friendStatus === "friends" && (
            <TouchableOpacity
              onPress={handleBlock}
              style={[
                styles.friendButton,
                { backgroundColor: "red", marginTop: 10 },
              ]}
            >
              <Text style={[styles.friendButtonText, { color: "#fff" }]}>
                Block
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: cardColor }]}>
          <Text style={[styles.cardTitle, { color: "#10294f" }]}>
            Interests
          </Text>
          {interests.length > 0 ? (
            <View style={styles.interestContainer}>
              {sortedInterests.map((interest, idx) => {
                const shared = sharedInterests.includes(interest);
                return (
                  <View
                    key={idx}
                    style={[
                      styles.interestBubble,
                      {
                        backgroundColor: shared
                          ? "#1f526b"
                          : "#ccc",
                      },
                    ]}
                  >
                    <Text
                      style={{ color: shared ? "#fff" : textColor }}
                    >
                      {interest}
                    </Text>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text style={{ color: textColor }}>
              No interests listed
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", padding: 20, paddingBottom: 60 },
  profileSection: { alignItems: "center", marginBottom: 30, marginTop: 40 },
  profileBorder: { borderWidth: 4, borderRadius: 120, padding: 0 },
  profileImage: { width: 160, height: 160, borderRadius: 120 },
  name: { fontSize: 24, fontWeight: "bold", marginTop: 15 },
  info: { fontSize: 16, marginTop: 4 },
  friendButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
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
    marginBottom: 30,
  },
  cardTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  interestContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  interestBubble: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
});
