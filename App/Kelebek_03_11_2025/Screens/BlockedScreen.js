import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Linking, Text, View } from "react-native";

export default function BlockedScreen({ route }) {
  const [reason, setReason] = useState(route.params?.reason);

  useEffect(() => {
    const loadReason = async () => {
      if (!reason) {
        const stored = await AsyncStorage.getItem("birthData");
        if (stored) {
          const { reason: savedReason } = JSON.parse(stored);
          setReason(savedReason);
        }
      }
    };
    loadReason();
  }, []);

  let subMessage = "Sorry, based on your age, you cannot access this app.";
  if (reason === "tooYoung") {
    subMessage = "Sorry, you are too young to access this app.";
  } else if (reason === "tooOld") {
    subMessage = "Sorry, you are too old to access this app.";
  }

  return (
    <View style={{flex: 1, justifyContent: "center", alignItems: "center", padding: 20}}>
      <Text style={{fontSize: 24, fontWeight: "bold", marginBottom: 20}}>
        Access Restricted
      </Text>

      <Text style={{fontSize: 16, textAlign: "center", marginBottom: 20}}>
        {subMessage}
      </Text>

      <Text style={{fontSize: 16, textAlign: "center", color: "#333", marginBottom: 20}}>
        If you need to change it, please contact our support team but please be aware
        that we may ask for proof of identity or refuse your request.
      </Text>

      <Text
        style={{fontSize: 16, color: "blue", textAlign: "center"}}
        onPress={() => Linking.openURL("mailto:support@kelebek.com")}
      >
        support@kelebek.com
      </Text>
    </View>
  );
}
