import { Ionicons } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import {
    Timestamp,
    addDoc,
    collection,
    doc,
    getDoc,
    onSnapshot,
    orderBy,
    query,
    setDoc,
} from "firebase/firestore";
import React, { useContext, useEffect, useRef, useState } from "react";
import { Alert, TouchableOpacity, View } from "react-native";
import { TextInput } from "react-native-gesture-handler";
import CustomKeyboardView from "../components/CustomKeyboardView";
import MessagesList from "../components/MessagesList";
import { db } from "../Information/firebase";
import { UserContext } from "../Information/UserContext";
import { getRoomId } from "../utils/common";

export default function ChatRoom() {
  const route = useRoute();
  const { item } = route.params || {};
  const { user } = useContext(UserContext);
  const [messages, setMessages] = useState([]);
  const textRef = useRef("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!user?.uid || !item?.userId) return;

    const roomId = getRoomId(user.uid, item.userId);
    const roomRef = doc(db, "rooms", roomId);
    const messagesRef = collection(roomRef, "messages");
    const messagesQuery = query(messagesRef, orderBy("createdAt", "asc"));

    // Only create room if it doesn't exist
    createRoomIfNotExists(roomId);

    const unsub = onSnapshot(messagesQuery, (snapshot) => {
      const allMessages = snapshot.docs.map((doc) => doc.data());
      setMessages(allMessages);
    });

    return () => unsub();
  }, [user, item]);

  const createRoomIfNotExists = async (roomId) => {
    if (!user?.uid || !item?.userId) return;

    const roomRef = doc(db, "rooms", roomId);

    try {
      const roomSnap = await getDoc(roomRef);
      if (roomSnap.exists()) {
        console.log("Room already exists, opening it.");
        return;
      }

      await setDoc(
        roomRef,
        {
          roomId,
          participants: [user.uid, item.userId],
          createdAt: Timestamp.fromDate(new Date()),
        },
        { merge: true }
      );
      console.log("✅ Room created successfully");
    } catch (err) {
      console.warn("Room creation failed (permissions?):", err.message);
    }
  };

  const handleSendMessage = async () => {
    const text = (textRef.current || "").trim();
    if (!text) return;
    if (!user?.uid) return Alert.alert("Not signed in");

    const roomId = getRoomId(user.uid, item.userId);
    const roomRef = doc(db, "rooms", roomId);
    const messagesRef = collection(roomRef, "messages");

    const messageData = {
      text,
      userId: user.uid,
      senderName: user.username ?? "Unknown",
      profileUrl: user.profilePic ?? null,
      createdAt: Timestamp.fromDate(new Date()),
    };

    try {
      await addDoc(messagesRef, messageData);
      textRef.current = "";
      inputRef.current?.clear();
    } catch (err) {
      console.error("Failed sending message:", err);
      Alert.alert("Error sending message", err.message);
    }
  };

  return (
    <CustomKeyboardView inChat={true}>
      <View className="flex-1">
        <View className="flex-1 justify-between">
          <MessagesList messages={messages} currentUser={user} />
          <View style={{ marginBottom: 35, paddingHorizontal: 12 }}>
            <View
              style={{
                position: "relative",
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <TextInput
                style={{
                  flex: 1,
                  padding: 12,
                  borderRadius: 10,
                  borderWidth: 0.5,
                  borderColor: "#8dadc7ff",
                  backgroundColor: "#fff",
                  fontSize: 16,
                  marginRight: 8,
                }}
                placeholder="Type a message..."
                ref={inputRef}
                onChangeText={(v) => (textRef.current = v)}
              />
              <TouchableOpacity
                onPress={handleSendMessage}
                style={{ padding: 8 }}
              >
                <Ionicons name="send" size={24} color="#1f526b" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </CustomKeyboardView>
  );
}
