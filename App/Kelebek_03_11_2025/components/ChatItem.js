import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { db } from "../Information/firebase";
import { useTheme } from "../Information/ThemeContext";
import { getRoomId as generateRoomId } from "../utils/common";

const defaultBlurhash = "LEHV6nWB2yk8pyo0adR*.7kCMdnj";

export default function ChatItem({ user, currentUser, noBorder }) {
  console.log("ChatItem received user:", user);

  const { isDarkMode } = useTheme();
  const navigation = useNavigation();

  const [chatUser, setChatUser] = useState(user || {});
  const [lastMessage, setLastMessage] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState(true);
  const [loadingUser, setLoadingUser] = useState(!user?.name && !user?.profilePic);

// Update local user state when prop changes
  useEffect(() => {
    if (user) {
      setChatUser(user);
      setLoadingUser(false);
    }
  }, [user?.id, user?.name, user?.profilePic]);

  useEffect(() => {
    const myId = currentUser?.id || currentUser?.uid;
    const otherId = chatUser?.id;

    if (!myId || !otherId || myId === otherId) {
      setLoadingMessage(false);
      return;
    }

    const roomId = generateRoomId(otherId, myId);
    const q = query(collection(db, "rooms", roomId, "messages"), orderBy("createdAt", "desc"), limit(1));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setLastMessage(snapshot.docs[0].data());
      } else {
        setLastMessage(null);
      }
      setLoadingMessage(false);
    });

    return unsubscribe;
  }, [currentUser?.id, currentUser?.uid, chatUser?.id]);

  const openChatRoom = () => {
    const myId = currentUser?.id || currentUser?.uid;
    const roomId = generateRoomId(chatUser.id, myId);

    const chatName =
      chatUser?.name && chatUser.name !== "Unknown"
        ? chatUser.name.trim()
        : chatUser?.username?.trim() || "Anonymous";
    const chatImage = chatUser?.profilePic || chatUser?.image || null;

    navigation.navigate("ChatRoom", {
      item: {
        userId: chatUser.id,
        name: chatName,
        image: chatImage,
        roomId,
      },
    });
  };

  const renderTime = () => {
    if (!lastMessage?.createdAt) return "--";

    const messageDate = new Date(lastMessage.createdAt.seconds * 1000 || lastMessage.createdAt);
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
    if (loadingMessage) return "Loading...";
    if (!lastMessage) return "Say Hi!";
    const myId = currentUser?.id || currentUser?.uid;
    if (myId === lastMessage?.userId) return "You: " + lastMessage.text;
    return lastMessage.text;
  };

  // Show skeleton if user data not loaded yet
  if (loadingUser) {
    return (
      <View
        style={[
          styles.container,
          !noBorder && { borderBottomWidth: 1, borderBottomColor: "#E0E0E0" },
        ]}
        className="flex-row justify-between mx-4 items-center gap-3 mb-4 pb-2"
      >
        <View style={[styles.avatar, { backgroundColor: "#ccc" }]} />
        <View style={{ marginLeft: 12, flex: 1, gap: 4 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <View style={{ width: 100, height: 16, backgroundColor: "#ccc", borderRadius: 8 }} />
            <View style={{ width: 40, height: 12, backgroundColor: "#ccc", borderRadius: 6 }} />
          </View>
          <View style={{ width: "60%", height: 12, backgroundColor: "#ccc", borderRadius: 6, marginTop: 4 }} />
        </View>
      </View>
    );
  }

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
      source={
        chatUser?.profilePic
          ? { uri: chatUser.profilePic }
          : require("../assets/images/ProfileB.png")
      }
      placeholder={defaultBlurhash}
      transition={250}
    />

      <View style={{ marginLeft: 12, flex: 1, gap: 1 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={[styles.nameText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
            {chatUser?.name || chatUser?.username || "Anonymous"}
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
