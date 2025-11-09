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
import { Alert, Keyboard, TouchableOpacity, View } from "react-native"; // ✅ added ScrollView
import { TextInput } from "react-native-gesture-handler";
import CustomKeyboardView from "../components/CustomKeyboardView";
import MessagesList from "../components/MessagesList";
import { db } from "../Information/firebase";
import { UserContext } from "../Information/UserContext";
import { getRoomId } from "../utils/common";

// ✅ Helper function: determines the correct sender name
const getSenderName = (user, fallbackName) => {
  if (user?.name && user.name.trim() !== "") return user.name;
  if (user?.username && user.username.trim() !== "") return user.username;
  if (fallbackName) return fallbackName;
  return "Anonymous";
};

export default function ChatRoom() {
  const route = useRoute();
  const { item } = route.params || {};
  const { user } = useContext(UserContext);

  const [messages, setMessages] = useState([]);
  const textRef = useRef("");
  const inputRef = useRef(null);
  const scrollViewRef = useRef(null);

  // Prepare a safe chat partner object
  const chatPartner = {
    userId: item?.userId,
    name: item?.name || item?.username || "Anonymous",
    image: item?.image || null,
  };

  // ✅ Update scroll helper function
  const updateScrollView = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: false });
    }, 100);
  };

  // Listen to messages
    useEffect(() => {
    if (!user?.uid || !chatPartner.userId) {
        console.log("❌ Missing user or chat partner info", { user, chatPartner });
        return;
    }

    const roomId = getRoomId(user.uid, chatPartner.userId);
    const messagesRef = collection(db, "rooms", roomId, "messages");
    const messagesQuery = query(messagesRef, orderBy("createdAt", "asc"));

    const roomRef = doc(db, "rooms", roomId);

    let keyboardListener;
    let unsub;

    const setup = async () => {
        try {
        const roomSnap = await getDoc(roomRef);
        if (!roomSnap.exists()) {
            await setDoc(roomRef, {
            roomId,
            participants: [user.uid, chatPartner.userId],
            createdAt: Timestamp.fromDate(new Date()),
            }, { merge: true });
        }
        } catch (err) {
        console.warn("❌ Room creation failed:", err.message);
        }

        // Keyboard listener
        keyboardListener = Keyboard.addListener('keyboardDidShow', updateScrollView);
    };

    setup();

    // Firestore listener
    unsub = onSnapshot(messagesQuery, (snapshot) => {
        const allMessages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        }));
        setMessages(allMessages);
    });

    // Cleanup
    return () => {
        unsub?.();
        keyboardListener?.remove();
    };
    }, [user, chatPartner.userId]);


  // ✅ Scroll to bottom whenever messages change
  useEffect(() => {
    updateScrollView();
  }, [messages]);

  // Send message
  const handleSendMessage = async () => {
    if (!user) return Alert.alert("User not loaded yet");

    const text = (textRef.current || "").trim();
    if (!text) return;

    try {
      // 🧩 Get latest Firestore user data (for name + profilePic)
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      let userData = {};
      if (userSnap.exists()) userData = userSnap.data();

      // ✅ Build the message payload
      const messageData = {
        text,
        userId: user.uid,
        senderName:
          userData.name?.trim() ||
          userData.username?.trim() ||
          user.name?.trim() ||
          user.username?.trim() ||
          "Anonymous",
        profileUrl:
          userData.profilePic ||
          userData.profileUrl ||
          user.profilePic ||
          user.image ||
          null,
        createdAt: Timestamp.fromDate(new Date()),
      };

      const roomId = getRoomId(user.uid, item.userId);
      const messagesRef = collection(db, "rooms", roomId, "messages");

      await addDoc(messagesRef, messageData);

      textRef.current = "";
      inputRef.current?.clear();
    } catch (err) {
      console.error("❌ Failed sending message:", err);
      Alert.alert("Error sending message", err.message);
    }
  };


  return (
    <CustomKeyboardView inChat={true}>
      <View className="flex-1">
        <View className="flex-1 justify-between">
          <MessagesList scrollViewRef={scrollViewRef} messages={messages} currentUser={user} />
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
