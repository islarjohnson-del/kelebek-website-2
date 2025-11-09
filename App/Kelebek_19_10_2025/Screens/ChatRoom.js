import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { TextInput } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CustomKeyboardView from "../components/CustomKeyboardView";
import MessagesList from "../components/MessagesList";
import { useTheme } from "../Information/ThemeContext";

export default function ChatRoom() {
  const { isDarkMode } = useTheme();
  const { item } = useLocalSearchParams();  
  const router = useRouter();
  const [ messages, setMessages ] = useState([]);
  const insets = useSafeAreaInsets();

  useEffect(()=>{
    createRoomIfNotExists();
  },[]);

  const createRoomIfNotExists = async ()=>{
    // roomId
  }
  
  return (
    <CustomKeyboardView inChat={true}>
        <View style={{ backgroundColor: isDarkMode ? "#16181a" : "#fff"  }} className="flex-1">
        
        <View style={{ backgroundColor: isDarkMode ? "#16181a" : "#fff"  }} className="flex-1 justify-between bg-neutral-100 overflow-visible">
            <View className="flex-1">
                <MessagesList messages={messages} />
            </View>
        <View style={{ marginBottom: 35 }} className="pt-2">
        <View className="flex-row items-center mx-3">
            <View style={{ position: "relative", flex: 1 }}>
            <TextInput
                style={{
                marginTop: 50,
                marginBottom: 15,
                backgroundColor: isDarkMode ? "#393a3bff" : "#fff",
                borderColor: isDarkMode ? "#1f526b" : "#8dadc7ff",
                borderWidth: 0.5,
                width: "100%",
                paddingVertical: 12,
                fontSize: 16,
                padding: 10,
                paddingRight: 45, 
                borderRadius: 10,
                }}
                placeholder="Type a message..."
                placeholderTextColor={isDarkMode ? "#d1d1d1" : "#555"}
            />

            <TouchableOpacity
                style={{
                position: "absolute",
                right: 15,
                top: "50%",
                padding: 6,
                borderRadius: 999,
                }}
            >
                <Ionicons
                name="send"
                size={20}
                color={isDarkMode ? "#b4cde3" : "#1f526b"}
                />
            </TouchableOpacity>
            </View>
        </View>
        </View>
        </View>
        </View>
    </CustomKeyboardView>
  );
}