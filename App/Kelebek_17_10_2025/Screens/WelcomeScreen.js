import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { blurhash } from "../Information/common";

export default function WelcomeScreen() {
  const navigation = useNavigation();

  const handleSeenWelcome = async (nextScreen) => {
    try {
      await AsyncStorage.setItem("hasSeenWelcome", "true");
    } catch (e) {
      console.error("Failed to set welcome flag", e);
    }
    navigation.navigate(nextScreen);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#b4cde3" }}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#b4cde3",
        }}
      >
        <Text
          style={{ fontWeight: "bold", fontSize: 35, color: "#10294f" }}
        >
          Let's Get Started!
        </Text>

        <View
          style={{
            marginTop: 175,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Image
            source={require("../assets/images/ButterflyGif.gif")}
            style={{ width: 400, height: 250, marginTop: 20 }}
            placeholder={blurhash}
            transition={200}
          />
        </View>

        {/* Sign Up button */}
        <View>
          <TouchableOpacity
            onPress={() => handleSeenWelcome("SignUp")}
            style={{
              marginTop: 150,
              backgroundColor: "#1f526b",
              width: 350,
              height: 50,
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text
              style={{ fontWeight: "bold", fontSize: 20, color: "#fff" }}
            >
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>

        {/* Login link */}
        <View
          style={{
            marginTop: 15,
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text>Already have an account?</Text>
          <TouchableOpacity onPress={() => handleSeenWelcome("Login")}>
            <Text style={{ fontWeight: "bold", color: "#10294f" }}>
              {" "}
              Login
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
