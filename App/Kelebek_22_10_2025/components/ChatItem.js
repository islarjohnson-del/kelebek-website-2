import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { db } from "../Information/firebase";
import { useTheme } from "../Information/ThemeContext";
import { getRoomId as generateRoomId } from "../utils/common";

const defaultBlurhash = "LEHV6nWB2yk8pyo0adR*.7kCMdnj";

export default function ChatItem({ user, currentUser, noBorder }) {
  const { isDarkMode } = useTheme();
  const navigation = useNavigation();
  const [lastMessage, setLastMessage] = useState(null);
  const [loading, setLoading] = useState(true);

  if (!user) return null;

  useEffect(() => {
    const interval = setInterval(() => {
      setLastMessage((prev) => ({ ...prev })); 
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const myId = currentUser?.id || currentUser?.uid;
    const otherId = user?.id;

    // skip if invalid or self-chat
    if (!myId || !otherId || myId === otherId) {
      console.log("Skipping fetch: invalid or same IDs", { myId, otherId });
      setLoading(false);
      return;
    }

    const fetchLastMessage = async () => {
      const roomId = generateRoomId(otherId, myId);
      //console.log("Fetching for roomId:", roomId);

      try {
        const messagesRef = collection(db, "rooms", roomId, "messages");
        const q = query(messagesRef, orderBy("createdAt", "desc"), limit(1));
        const querySnap = await getDocs(q);
        //console.log("Query snapshot size:", querySnap.size);

        if (!querySnap.empty) {
          setLastMessage(querySnap.docs[0].data());
        } else {
          setLastMessage(null);
        }
      } catch (err) {
        //console.error("Failed to fetch last message:", err);
        setLastMessage({ text: "Unable to load message" });
      } finally {
        setLoading(false);
      }
    };

    fetchLastMessage();
  }, [user, currentUser]);

  const openChatRoom = () => {
    const myId = currentUser?.id || currentUser?.uid;
    const roomId = generateRoomId(user.id, myId);

    // Safely normalize name and profile picture
    const chatName = user.name?.trim() || user.username?.trim() || "Anonymous";
    const chatImage = user.profilePic || user.image || null;

    //console.log("Navigating to ChatRoom with:", { userId: user.id, name: chatName, image: chatImage, roomId });

    navigation.navigate("ChatRoom", {
      item: {
        userId: user.id,
        name: chatName,
        image: chatImage,
        roomId,
      },
    });
  };


  const renderTime = () => {
    if (!lastMessage?.createdAt) return "--";

    const messageDate = new Date(lastMessage.createdAt.seconds * 1000);
    const now = new Date();
    const diffMs = now - messageDate;

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (seconds < 60) return "now";
    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
    if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
    if (days === 1) return "yesterday";
    if (days < 7) return `${days} day${days !== 1 ? "s" : ""} ago`;
    if (weeks < 4) return `${weeks} week${weeks !== 1 ? "s" : ""} ago`;
    if (months < 12) return `${months} month${months !== 1 ? "s" : ""} ago`;
    return `${years} year${years !== 1 ? "s" : ""} ago`;
  };


  const renderLastMessage = () => {
    if (loading) return "Loading...";
    if (!lastMessage) return "Say Hi!";
    const myId = currentUser?.id || currentUser?.uid;
    if (myId === lastMessage?.userId) return "You: " + lastMessage.text;
    return lastMessage.text;
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: "#E0E0E0" },
      ]}
      onPress={openChatRoom}
      className="flex-row justify-between mx-4 items-center gap-3 mb-4 pb-2"
    >
      <Image
        style={styles.avatar}
        onPress={() => navigation.navigate("ProfileScreen", { user: item })}
        source={user.profilePic ? { uri: user.profilePic } : require("../assets/images/ProfileB.png")}
        placeholder={defaultBlurhash}
        transition={250}
      />

      <View style={{ marginLeft: 12, flex: 1, gap: 1 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={[styles.nameText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
            {user.name || user.username || "Unnamed"}
          </Text>
          <Text style={[styles.timeText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
            {renderTime()}
          </Text>
        </View>

        <Text
          style={[styles.lastMessage, { color: isDarkMode ? "#fff" : "#1f526b" }]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {renderLastMessage()}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    paddingBottom: 8,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ccc",
  },
  nameText: {
    fontSize: 16,
    fontWeight: "600",
  },
  timeText: {
    fontSize: 12,
  },
  lastMessage: {
    fontSize: 12,
  },
});
