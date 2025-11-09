import { arrayUnion, collection, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import React, { useState } from "react";
import { FlatList, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth, db } from "../Information/firebase";


export default function UserSearchScreen({ navigation }) {
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    if (!searchText.trim()) return;

    try {
      const currentUid = auth.currentUser?.uid;
      if (!currentUid) return;

      const q = query(
        collection(db, "users"),
        where("username", ">=", searchText),
        where("username", "<=", searchText + "\uf8ff")
      );
      const snap = await getDocs(q);
      let users = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      // Filter out the logged-in user
      users = users.filter((u) => u.id !== currentUid);

      setResults(users);
    } catch (e) {
      console.error("Search failed:", e);
    }
  };


  const startChat = async (user) => {
    try {
      const currentUid = auth.currentUser?.uid;
      if (!currentUid) return;

      const currentUserRef = doc(db, "users", currentUid);
      await updateDoc(currentUserRef, {
        chats: arrayUnion({
          id: user.id,
          name: user.name || "Unknown",
          image: user.profilePic || null,
        }),
      });

      navigation.goBack();
    } catch (e) {
      console.error("Failed to add chat:", e);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <TextInput
        placeholder="Search by username..."
        value={searchText}
        onChangeText={setSearchText}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          borderRadius: 8,
          marginBottom: 10,
        }}
      />

      <TouchableOpacity
        onPress={handleSearch}
        style={{
          backgroundColor: "#1f526b",
          padding: 12,
          borderRadius: 8,
          marginBottom: 20,
        }}
      >
        <Text style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}>
          Search
        </Text>
      </TouchableOpacity>

    {results.length === 0 ? (
      <Text style={{ textAlign: "center", marginTop: 20, color: "#555" }}>
        No users found
      </Text>
    ) : (
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => startChat(item)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 12,
              borderBottomWidth: 1,
              borderBottomColor: "#ccc",
            }}
          >
            {/* Profile picture on the LEFT */}
            <Image
              source={
                item.profilePic
                  ? { uri: item.profilePic }
                  : require("../assets/images/ProfileB.png")
              }
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                marginRight: 12,
                backgroundColor: "#ccc",
              }}
            />

            {/* Username to the RIGHT */}
            <Text style={{ fontSize: 16 }}>{item.username}</Text>
          </TouchableOpacity>
        )}
      />
    )}

    </View>
  );
}
