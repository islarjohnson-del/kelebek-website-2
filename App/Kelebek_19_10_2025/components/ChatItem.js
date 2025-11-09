import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../Information/ThemeContext";

const defaultBlurhash = "LEHV6nWB2yk8pyo0adR*.7kCMdnj";

export default function ChatItem({ user }) {
  const { isDarkMode } = useTheme();
  const navigation = useNavigation();

  if (!user) return null;

  const openChatRoom = () => {
    navigation.navigate("ChatRoom", {
      item: {
        id: user.id,
        name: user.name || user.username || "Unnamed",
        image: user.profilePic || null,
      },
    });
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={openChatRoom}
      className="flex-row justify-between mx-4 items-center gap-3 mb-4 pb-2"
    >
      <Image
        style={styles.avatar}
        source={
          user.profilePic
            ? { uri: user.profilePic }
            : require("../assets/images/ProfileB.png")
        }
        placeholder={defaultBlurhash}
        transition={250}
      />

      <View style={{ marginLeft: 12, flex: 1, gap: 1 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: isDarkMode ? "#fff" : "#1f526b",
            }}
          >
            {user.name || user.username || "Unnamed"}
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: isDarkMode ? "#fff" : "#1f526b",
            }}
          >
            Time
          </Text>
        </View>

        <Text
          style={{
            fontSize: 12,
            color: isDarkMode ? "#fff" : "#1f526b",
          }}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {/* Last message preview */}
          Last message preview
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    height: 40,
    width: 40,
    borderRadius: 20,
    backgroundColor: "#ccc",
  },
});
