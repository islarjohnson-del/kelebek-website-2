import { useRouter } from "expo-router";
import React from "react";
import { FlatList, View } from "react-native";
import ChatItem from "./ChatItem";

export default function ChatList({ users, currentUser }) {
  const router = useRouter();
  console.log("Users passed to ChatList:", users);

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={users}
        extraData={{ users, currentUser }}
        contentContainerStyle={{ flexGrow: 1, paddingVertical: 25 }}
        keyExtractor={(item, index) => item?.id || index.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <ChatItem
            noBorder={index + 1 === users.length}
            router={router}
            user={item}
            currentUser={currentUser}
          />
        )}
      />
    </View>
  );
}
