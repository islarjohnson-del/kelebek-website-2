// App.js
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Asset } from "expo-asset";
import { Image } from "expo-image";
import * as Notifications from "expo-notifications";
import * as ScreenOrientation from "expo-screen-orientation";
import * as SplashScreen from "expo-splash-screen";
import { useContext, useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ThemeProvider, useTheme } from "./Information/ThemeContext";

import "./Information/firebase";
import { UserContext, UserProvider } from "./Information/UserContext";
import { navigationRef } from "./navigationRef";

import "react-native-gesture-handler";
import "react-native-reanimated";
import "./global.css";

// Screens
import AgreePoliciesScreen from "./Screens/AgreePoliciesScreen";
import BlockedScreen from "./Screens/BlockedScreen";
import ForgotPasswordScreen from "./Screens/ForgotPasswordScreen";
import LoginScreen from "./Screens/LoginScreen";
import ParentVerifyScreen from "./Screens/ParentVerifyScreen";
import SignUpScreen from "./Screens/SignUpScreen";
import VerifyScreen from "./Screens/VerifyScreen";
import WelcomeScreen from "./Screens/WelcomeScreen";

import ChatRoom from "./Screens/ChatRoom";
import ProfileScreen from "./Screens/ProfileScreen";

import HomeScreen from "./Screens/HomeScreen";
import MessagesScreen from "./Screens/MessagesScreen";
import RealmsScreen from "./Screens/RealmsScreen";
import SettingsScreen from "./Screens/SettingsScreen";

import DeleteAccountScreen from "./Screens/Settings/DeleteAccountScreen";
import EditAgeScreen from "./Screens/Settings/EditAgeScreen";
import EditBackgroundScreen from "./Screens/Settings/EditBackgroundScreen";
import EditContactScreen from "./Screens/Settings/EditContactScreen";
import EditDisplayScreen from "./Screens/Settings/EditDisplayScreen";
import EditInterestsScreen from "./Screens/Settings/EditInterestsScreen";
import EditNameScreen from "./Screens/Settings/EditNameScreen";
import EditNotificationsScreen from "./Screens/Settings/EditNotificationsScreen";
import EditPasswordScreen from "./Screens/Settings/EditPasswordScreen";
import EditPrivacyScreen from "./Screens/Settings/EditPrivacyScreen";
import EditProfileScreen from "./Screens/Settings/EditProfileScreen";
import EditPronounsScreen from "./Screens/Settings/EditPronounsScreen";
import EditUserScreen from "./Screens/Settings/EditUserScreen";
import HelpScreen from "./Screens/Settings/HelpScreen";
import LogOutScreen from "./Screens/Settings/LogOutScreen";
import PoliciesScreen from "./Screens/Settings/PoliciesScreen";
import ReportBugsScreen from "./Screens/Settings/ReportBugsScreen";
import SuggestionsScreen from "./Screens/Settings/SuggestionsScreen";
import UserSearchScreen from "./Screens/UserSearchScreen";


import { doc, getDoc } from "firebase/firestore";
import { db } from "./Information/firebase";

SplashScreen.preventAutoHideAsync();

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();
const MessagesStack = createNativeStackNavigator();

const TAB_ICONS = {
  Home: {
    focused: require("./assets/images/HomeB.png"),
    unfocused: require("./assets/images/Home.png"),
  },
  Realms: {
    focused: require("./assets/images/RealmsB.png"),
    unfocused: require("./assets/images/Realms.png"),
  },
  Messages: {
    focused: require("./assets/images/MessagesB.png"),
    unfocused: require("./assets/images/Messages.png"),
  },
  Settings: {
    focused: require("./assets/images/SettingsB.png"),
    unfocused: require("./assets/images/Settings.png"),
  },
};

// preload icons before rendering navigator
async function preloadAssets() {
  const images = [
    TAB_ICONS.Home.focused,
    TAB_ICONS.Home.unfocused,
    TAB_ICONS.Realms.focused,
    TAB_ICONS.Realms.unfocused,
    TAB_ICONS.Messages.focused,
    TAB_ICONS.Messages.unfocused,
    TAB_ICONS.Settings.focused,
    TAB_ICONS.Settings.unfocused,
  ];
  const cache = images.map((img) => Asset.fromModule(img).downloadAsync());
  await Promise.all(cache);
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
function MessagesStackScreen() {
  return (
    <MessagesStack.Navigator>
      <MessagesStack.Screen
        name="MessagesHome" // internal name, avoids warning
        component={MessagesScreen}
        options={{
          headerShown: false,
        }}
      />
      <MessagesStack.Screen
        name="UserSearch"
        component={UserSearchScreen}
        options={{
          title: "Search Users",
          // Set the back button text when returning to MessagesHome
          headerBackTitle: "Messages",
        }}
      />
    </MessagesStack.Navigator>
  );
}


function SettingsStackScreen() {
  const { isDarkMode } = useTheme();
  return (
    <SettingsStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: isDarkMode ? "#929191ff" : "#b7b7b7",
          borderBottomColor: "#1f526b",
          borderBottomWidth: 4,
        },
        headerTintColor: "#10294f",
        headerTitleStyle: { fontWeight: "bold" },
        headerBackTitle: "Settings", 
      }}
    >
      <SettingsStack.Screen
        name="SettingsHome" 
        component={SettingsScreen}
        options={{ headerShown: false }}
      />
      <SettingsStack.Screen name="EditNameScreen" component={EditNameScreen} options={{ title: "Name" }} />
      <SettingsStack.Screen name="EditBackgroundScreen" component={EditBackgroundScreen} options={{ title: "Profile Background" }} />
      <SettingsStack.Screen name="EditNotificationsScreen" component={EditNotificationsScreen} options={{ title: "Notifications" }} />
      <SettingsStack.Screen name="EditUserScreen" component={EditUserScreen} options={{ title: "Username" }} />
      <SettingsStack.Screen name="EditProfileScreen" component={EditProfileScreen} options={{ title: "Profile Picture" }} />
      <SettingsStack.Screen name="EditPronounsScreen" component={EditPronounsScreen} options={{ title: "Pronouns" }} />
      <SettingsStack.Screen name="EditPrivacyScreen" component={EditPrivacyScreen} options={{ title: "Privacy" }} />
      <SettingsStack.Screen name="EditInterestsScreen" component={EditInterestsScreen} options={{ title: "Interests" }} />
      <SettingsStack.Screen name="EditDisplayScreen" component={EditDisplayScreen} options={{ title: "Display" }} />
      <SettingsStack.Screen name="EditContactScreen" component={EditContactScreen} options={{ title: "Contact" }} />
      <SettingsStack.Screen name="EditPasswordScreen" component={EditPasswordScreen} options={{ title: "Password" }} />
      <SettingsStack.Screen name="EditAgeScreen" component={EditAgeScreen} options={{ title: "Age" }} />
      <SettingsStack.Screen name="ReportBugsScreen" component={ReportBugsScreen} options={{ title: "Report Bugs" }} />
      <SettingsStack.Screen name="SuggestionsScreen" component={SuggestionsScreen} options={{ title: "Suggest a Feature" }} />
      <SettingsStack.Screen name="HelpScreen" component={HelpScreen} options={{ title: "Help" }} />
      <SettingsStack.Screen name="PoliciesScreen" component={PoliciesScreen} options={{ title: "Policies" }} />
      <SettingsStack.Screen name="LogOutScreen" component={LogOutScreen} options={{ title: "Log Out" }} />
      <SettingsStack.Screen name="DeleteAccountScreen" component={DeleteAccountScreen} options={{ title: "Delete Account" }} />
    </SettingsStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        lazy: true,
        tabBarIcon: ({ focused }) => {
          const icon = focused
            ? TAB_ICONS[route.name]?.focused
            : TAB_ICONS[route.name]?.unfocused;

          return (
            <Image
              source={icon}
              style={{ width: 30, height: 30 }}
              transition={0}
              contentFit="contain"
            />
          );
        },
        tabBarStyle: {
          backgroundColor: "#1f526b",
          height: 90,
          borderTopColor: "#b4cde3",
          borderTopWidth: 4,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          marginTop: 4,
          fontWeight: "bold",
        },
        tabBarActiveTintColor: "#ffffff",
        tabBarInactiveTintColor: "#e2dedb",
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Realms" component={RealmsScreen} />
      <Tab.Screen name="Messages" component={MessagesStackScreen} />
      <Tab.Screen name="Settings" component={SettingsStackScreen} />
      

    </Tab.Navigator>
  );
}

function AppContent() {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);
  const { user, setUser } = useContext(UserContext);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const initApp = async () => {
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
        await preloadAssets();

        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== "granted") {
          alert("Enable notifications in settings!");
        }

        const storedUid = await AsyncStorage.getItem("currentUserUid");
        if (storedUid) {
          const docRef = doc(db, "users", storedUid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUser({ uid: storedUid, ...docSnap.data() });
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }

        const stored = await AsyncStorage.getItem("birthData");
        if (stored) {
          const { status } = JSON.parse(stored);
          setStatus(status);
        } else {
          setStatus("allowed");
        }

        const welcomeFlag = await AsyncStorage.getItem("hasSeenWelcome");
        setHasSeenWelcome(welcomeFlag === "true");
      } catch (e) {
        console.error("Init error", e);
        setUser(null);
        setStatus("allowed");
      } finally {
        setLoading(false);
        SplashScreen.hideAsync();
      }
    };

    initApp();
  }, []);

  if (loading || status === null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  let initialRoute;
  if (status === "blocked") {
    initialRoute = "BlockedScreen";
  } else if (user) {
    if (user.agreedToPolicies) {
      initialRoute = "Main";
    } else {
      initialRoute = "AgreePoliciesScreen";
    }
  } else {
    initialRoute = "Welcome";
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator
          screenOptions={{ headerShown: false }}
          initialRouteName={initialRoute}
        >
          <Stack.Screen name="BlockedScreen" component={BlockedScreen} />
          <Stack.Screen name="AgreePoliciesScreen" component={AgreePoliciesScreen} />
          <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />
          <Stack.Screen name="VerifyScreen" component={VerifyScreen} />
          <Stack.Screen name="ParentVerifyScreen" component={ParentVerifyScreen} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen
            name="UserSearch"
            component={UserSearchScreen}
            options={{ title: "Search Users", headerShown: true }}
          />
          <Stack.Screen
            name="ProfileScreen"
            component={ProfileScreen}
            options={({ navigation }) => ({
              title: "Profile",
              headerShown: true,
              headerStyle: {
                backgroundColor: isDarkMode ? "#929191ff" : "#b7b7b7",
                borderBottomColor: "#1f526b",
                borderBottomWidth: 4,
              },
              headerTintColor: "#10294f",
              headerTitleStyle: { fontWeight: "bold" },
              headerBackTitle: "Back", 
            })}
          />


 <Stack.Screen
  name="ChatRoom"
  component={ChatRoom}
  options={({ route, navigation }) => {
    const item = route.params?.item || {};
    const chatName = item.name?.trim() || "Chat";
    const chatImage = item.image || require("./assets/images/ProfileB.png");

    return {
      headerShown: true,
      headerStyle: { backgroundColor: isDarkMode ? "#929191ff" : "#b7b7b7" },
      headerTintColor: "#10294f",
      headerBackTitle: "Chats",
      headerTitleAlign: "left",
      headerTitleContainerStyle: { flex: 1, alignItems: "flex-start" },

      // 👇 Make the header title tappable
      headerTitle: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate("ProfileScreen", { user: item })}
          style={{ flexDirection: "row", alignItems: "center" }}
          activeOpacity={0.7}
        >
          <Image
            source={typeof chatImage === "string" ? { uri: chatImage } : chatImage}
            style={{ width: 35, height: 35, borderRadius: 50 }}
          />
          <Text style={{ marginLeft: 10, fontWeight: "bold", fontSize: 16 }}>
            {chatName}
          </Text>
        </TouchableOpacity>
      ),

      headerRight: () => (
        <View style={{ flexDirection: "row", alignItems: "center", marginRight: 10 }}>
          <TouchableOpacity
            style={{ marginHorizontal: 8 }}
            onPress={() => console.log("Voice call to", item?.id)}
          >
            <Ionicons name="call-outline" size={24} color="#10294f" />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ marginHorizontal: 8 }}
            onPress={() => console.log("Video call to", item?.id)}
          >
            <Ionicons name="videocam-outline" size={24} color="#10294f" />
          </TouchableOpacity>
        </View>
      ),
    };
  }}
  />


        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );

}

export default function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </ThemeProvider>
  );
}
