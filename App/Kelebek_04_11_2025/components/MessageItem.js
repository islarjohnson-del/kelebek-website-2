import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../Information/ThemeContext";

export default function MessageItem({
  message,
  currentUser,
  sender,
  isLastInGroup,
  showUsername,
}) {
  const isCurrentUser =
    message?.userId === (currentUser?.uid || currentUser?.id);
  const { isDarkMode } = useTheme();

  const textColor = isDarkMode ? "#FFFFFF" : "#000000"; 
  const secondaryTextColor = isDarkMode ? "#BBBBBB" : "#555555"; 

  const displayName =
    sender?.name ||
    sender?.username ||
    message?.senderName ||
    (isCurrentUser
      ? currentUser?.name || currentUser?.username || "You"
      : "Anonymous");

  const profileSource =
    sender?.profilePic ||
    sender?.image ||
    message?.profileUrl
      ? { uri: sender?.profilePic || sender?.image || message?.profileUrl }
      : require("../assets/images/ProfileB.png");

  const formattedTime = message?.createdAt?.seconds
    ? new Date(message.createdAt.seconds * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <View style={{ marginBottom: isLastInGroup ? 8 : 2 }}>
      {/* Username */}
      {showUsername && !isCurrentUser && (
        <Text
          style={{
            marginBottom: 3,
            fontWeight: "bold",
            fontSize: 12,
            color: textColor,
          }}
        >
          {displayName}
        </Text>
      )}

      <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
        {/* Message text */}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, lineHeight: 18, color: textColor }}>
            {message?.text}
          </Text>
        </View>

        {/* Time + Profile */}
        {isLastInGroup && (
          <View
            style={{
              marginLeft: 8,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontSize: 10,
                opacity: 0.8,
                marginRight: 6,
                color: secondaryTextColor,
              }}
            >
              {formattedTime}
            </Text>
            <TouchableOpacity>
              <Image
                source={profileSource}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                }}
              />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
