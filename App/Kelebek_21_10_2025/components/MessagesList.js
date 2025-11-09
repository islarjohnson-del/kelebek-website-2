import React from "react";
import { ScrollView, View } from "react-native";
import MessageItem from "./MessageItem";

export default function MessagesList({ messages, currentUser, scrollViewRef }) {
  // Group messages by same user within 5 minutes
  const groupedMessages = [];

  for (let i = 0; i < messages.length; i++) {
    const curr = messages[i];
    const prev = messages[i - 1];

    const sameUser = prev?.userId === curr?.userId;
    const closeTime =
      prev?.createdAt &&
      curr?.createdAt &&
      Math.abs(prev.createdAt.seconds - curr.createdAt.seconds) < 300; // 5 min

    if (i > 0 && sameUser && closeTime) {
      groupedMessages[groupedMessages.length - 1].messages.push(curr);
    } else {
      groupedMessages.push({
        userId: curr.userId,
        messages: [curr],
      });
    }
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      ref={scrollViewRef}
      contentContainerStyle={{ paddingTop: 16, paddingHorizontal: 12 }}
    >
      {groupedMessages.map((group, index) => (
        <View
          key={index}
          style={{
            flexDirection: "row",
            alignItems: "stretch",
            marginBottom: 18,
          }}
        >
          {/* Accent line */}
          <View
            style={{
              width: 4,
              borderRadius: 4,
              marginRight: 10,
              backgroundColor:
                group.messages[0].userId === (currentUser?.uid || currentUser?.id)
                  ? "#6A4CFF"
                  : "#1F526B",
            }}
          />

          <View style={{ flex: 1, paddingRight: 4 }}>
            {group.messages.map((m, idx) => (
              <MessageItem
                key={idx}
                message={m}
                currentUser={currentUser}
                isLastInGroup={idx === group.messages.length - 1}
                showUsername={idx === 0}
              />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
