import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { doc, getDoc } from "firebase/firestore";
import React, { useCallback, useContext, useLayoutEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ChatList from "../components/ChatList";
import ChatLoader from "../components/ChatLoader";
import { auth, db } from "../Information/firebase";
import { useTheme } from "../Information/ThemeContext";
import { UserContext } from "../Information/UserContext";


export default function MessagesScreen() {
  const [users, setUsers] = useState([]);
  const { user, setUser } = useContext(UserContext);
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();

  // Set the native header with search icon
useLayoutEffect(() => {
  navigation.setOptions({ headerShown: false });
}, [navigation]);

  // Load users
  useFocusEffect(
    useCallback(() => {
      const loadUserData = async () => {
        setLoading(true);

        try {
          const uid = auth.currentUser?.uid;
          if (!uid) {
            setUsers([]);
            setLoading(false);
            return;
          }

          const docRef = doc(db, "users", uid);
          const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();

          if (data.chats && data.chats.length > 0) {
            const fullUsers = await Promise.all(
              data.chats.map(async (chat) => {
                const userId = chat.id || chat.userId || chat;
                const userRef = doc(db, "users", userId);
                const userSnap = await getDoc(userRef);

                if (userSnap.exists()) {
                  return { id: userId, ...userSnap.data() };
                }
                return null;
              })
            );

            setUsers(fullUsers.filter((u) => u !== null));
          } else {
            setUsers([]);
          }
        } else {
          setUsers([]);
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

  <View
    style={{
      width: "100%",
      height: 50 + insets.top,
      paddingTop: insets.top,
      backgroundColor: isDarkMode ? "#929191ff" : "#b7b7b7",
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "row",
    }}
  >
    <Text style={{ fontWeight: "bold", fontSize: 20, color: "#10294f" }}>
      Messages
    </Text>

    <TouchableOpacity
      onPress={() => navigation.navigate("UserSearch")}
      style={{
        position: "absolute",
        right: 15,
        bottom: 10,
      }}
    >
      <Ionicons name="search" size={30} color="#1f526b" />
    </TouchableOpacity>
  </View>

      
      <SafeAreaView
        style={[styles.content, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
        edges={["bottom", "left", "right"]}
      >
        {loading ? (
          <ChatLoader />
        ) : users.length > 0 ? (
          <ChatList currentUser={user} users={users} />
        ) : (
          <View style={styles.noUsers}>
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
    flex: 1, // fill entire screen
  },
  content: {
    flex: 1, // fill remaining space
  },
  noUsers: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
