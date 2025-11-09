import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function MessageItem({
  message,
  currentUser,
  isLastInGroup,
  showUsername,
}) {
  const isCurrentUser = currentUser?.uid === message?.userId;
  //console.log("Raw message object:", message);

  // ✅ Fix: ensure displayName always has a valid value
  let displayName = "Anonymous";

  if (message?.senderName && message.senderName.trim() !== "") {
    displayName = message.senderName;
  } else if (message?.userId === currentUser?.uid) {
    displayName = currentUser?.name || currentUser?.username || "You";
  }

  const profileSource = message?.profileUrl
    ? { uri: message.profileUrl }
    : require("../assets/images/ProfileB.png");

  return (
    <View style={{ marginBottom: isLastInGroup ? 8 : 2 }}>
      {showUsername && !isCurrentUser && (
        <Text style={{ marginBottom: 3, fontWeight: "bold", fontSize: 12 }}>
          {displayName}
        </Text>
      )}

      <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, lineHeight: 18 }}>{message?.text}</Text>
        </View>

        {isLastInGroup && (
          <View
            style={{
              marginLeft: 8,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text
              style={{ fontSize: 10, opacity: 0.6, marginRight: 6 }}
            >
              {message?.createdAt?.seconds
                ? new Date(message.createdAt.seconds * 1000).toLocaleTimeString(
                    [],
                    { hour: "2-digit", minute: "2-digit" }
                  )
                : ""}
            </Text>
            <TouchableOpacity>
              <Image
                source={profileSource}
                style={{ width: 24, height: 24, borderRadius: 12 }}
              />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
