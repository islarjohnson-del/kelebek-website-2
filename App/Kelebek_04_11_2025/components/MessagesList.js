import { doc, onSnapshot } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { db } from "../Information/firebase";
import { useTheme } from "../Information/ThemeContext";
import MessageItem from "./MessageItem";

export default function MessagesList({ messages = [], currentUser, scrollViewRef }) {
  const [senderCache, setSenderCache] = useState({});
  const { isDarkMode } = useTheme();

  const secondaryTextColor = isDarkMode ? "#BBBBBB" : "#555555";

  // 🔹 Load sender info
  useEffect(() => {
    if (!messages.length) return;
    const uniqueUserIds = [...new Set(messages.map((m) => m.userId).filter(Boolean))];
    const unsubscribers = uniqueUserIds.map((userId) => {
      const ref = doc(db, "users", userId);
      return onSnapshot(ref, (snap) => {
        if (snap.exists()) {
          setSenderCache((prev) => ({
            ...prev,
            [userId]: snap.data(),
          }));
        }
      });
    });
    return () => unsubscribers.forEach((u) => u());
  }, [messages]);

  // 🔹 Group messages by sender + proximity (your existing logic)
  const groupedMessages = useMemo(() => {
    const groups = [];
    for (let i = 0; i < messages.length; i++) {
      const curr = messages[i];
      const prev = messages[i - 1];
      const sameUser = prev?.userId === curr?.userId;
      const closeTime =
        prev?.createdAt &&
        curr?.createdAt &&
        Math.abs(prev.createdAt.seconds - curr.createdAt.seconds) < 300;

      if (i > 0 && sameUser && closeTime) {
        groups[groups.length - 1].messages.push(curr);
      } else {
        groups.push({ userId: curr.userId, messages: [curr] });
      }
    }
    return groups;
  }, [messages]);

  // 🔹 Helper: format date labels
  const formatDateLabel = (date) => {
    const now = new Date();
    const msgDate = new Date(date);

    const isToday = msgDate.toDateString() === now.toDateString();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = msgDate.toDateString() === yesterday.toDateString();

    const daysDiff = (now - msgDate) / (1000 * 60 * 60 * 24);

    if (isToday) return "Today";
    if (isYesterday) return "Yesterday";

    if (daysDiff < 7) {
      return msgDate.toLocaleDateString([], { weekday: "long" });
    }

    const options = { weekday: "short", day: "numeric", month: "short" };
    if (msgDate.getFullYear() !== now.getFullYear()) {
      options.year = "numeric";
    }
    return msgDate.toLocaleDateString([], options);
  };

  // 🔹 Split groups by day (so each day section can have a date label)
  const groupedByDay = useMemo(() => {
    const sections = [];
    let currentDay = null;

    groupedMessages.forEach((group) => {
      const firstMsg = group.messages[0];
      const msgDate = new Date(firstMsg.createdAt.seconds * 1000);
      const dayKey = msgDate.toDateString();

      if (!sections.length || sections[sections.length - 1].dayKey !== dayKey) {
        sections.push({
          type: "date",
          dayKey,
          label: formatDateLabel(msgDate),
          groups: [group],
        });
      } else {
        sections[sections.length - 1].groups.push(group);
      }
    });

    return sections;
  }, [groupedMessages]);

  return (
    <FlatList
      ref={scrollViewRef}
      data={groupedByDay}
      keyExtractor={(item, index) => item.dayKey + "-" + index}
      renderItem={({ item: daySection }) => (
        <View>
          {/* 🗓️ Date label */}
          <Text
            style={{
              alignSelf: "center",
              fontSize: 10,
              color: secondaryTextColor,
              marginVertical: 8,
            }}
          >
            {daySection.label}
          </Text>

          {/* 💬 Message groups for that day */}
          {daySection.groups.map((group, groupIndex) => {
            const sender = senderCache[group.userId] || {};
            return (
              <View
                key={groupIndex}
                style={{
                  flexDirection: "row",
                  alignItems: "stretch",
                  marginBottom: 18,
                  paddingHorizontal: 12,
                }}
              >
                {/* Accent line stays continuous for this whole group */}
                <View
                  style={{
                    width: 4,
                    borderRadius: 4,
                    marginRight: 10,
                    backgroundColor:
                      group.userId === (currentUser?.uid || currentUser?.id)
                        ? "#6A4CFF"
                        : "#1F526B",
                  }}
                />
                <View style={{ flex: 1, paddingRight: 4 }}>
                  {group.messages.map((m, idx) => (
                    <MessageItem
                      key={m.id || idx}
                      message={m}
                      currentUser={currentUser}
                      isLastInGroup={idx === group.messages.length - 1}
                      showUsername={idx === 0}
                      sender={sender}
                    />
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      )}
      contentContainerStyle={{ paddingTop: 16, paddingBottom: 16 }}
      showsVerticalScrollIndicator={false}
      bounces={false}
      overScrollMode="never"
      onContentSizeChange={() =>
        scrollViewRef.current?.scrollToEnd({ animated: false })
      }
      onLayout={() => scrollViewRef.current?.scrollToEnd({ animated: false })}
    />
  );
}
