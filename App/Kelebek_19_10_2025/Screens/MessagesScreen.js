import { useFocusEffect } from "@react-navigation/native";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import ChatList from "../components/ChatList";
import ChatLoader from "../components/ChatLoader";
import { auth, db } from "../Information/firebase";
import { useTheme } from "../Information/ThemeContext";

export default function MessagesScreen() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();

  useFocusEffect(
    useCallback(() => {
      const loadUserData = async () => {
        setLoading(true);

        try {
          const uid = auth.currentUser?.uid;
          if (!uid) {
            console.log("No authenticated user.");
            setUsers([]);
            setLoading(false);
            return;
          }

          // get logged-in user's doc
          const docRef = doc(db, "users", uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            console.log("User data:", data);

            if (data.chats && data.chats.length > 0) {
              // show user's chats
              setUsers(data.chats);
            } else {
              // fallback: load all users
              const usersSnap = await getDocs(collection(db, "users"));
              const allUsers = usersSnap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
              }));
              setUsers(allUsers);
            }
          } else {
            console.log("No user document found → fallback to all users");
            const usersSnap = await getDocs(collection(db, "users"));
            const allUsers = usersSnap.docs.map((d) => ({
              id: d.id,
              ...d.data(),
            }));
            setUsers(allUsers);
          }
        } catch (e) {
          console.error("Failed to load users:", e);
          setUsers([]);
        } finally {
          setLoading(false);
        }
      };

      loadUserData();
    }, [])
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View
        style={{
          width: "100%",
          height: 50 + insets.top,
          paddingTop: insets.top,
          backgroundColor: isDarkMode ? "#929191ff" : "#b7b7b7",
          borderBottomColor: "#1f526b",
          borderBottomWidth: 4,
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "row",
        }}
      >
        <Text style={{ fontWeight: "bold", fontSize: 20, color: "#10294f" }}>
          Messages
        </Text>
      </View>

      {/* Content */}
      <SafeAreaView
        style={[
          styles.content,
          { backgroundColor: isDarkMode ? "#16181a" : "#fff" },
        ]}
        edges={["bottom", "left", "right"]}
      >
        {loading ? (
          <ChatLoader />
        ) : users.length > 0 ? (
          <ChatList users={users} />
        ) : (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ color: isDarkMode ? "#fff" : "#000", fontSize: 16 }}>
              No users found
            </Text>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#b7b7b7",
  },
  content: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
