import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import * as Notifications from 'expo-notifications';
import { doc, getDoc } from "firebase/firestore";
import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from "../Information/ThemeContext";
import { blurhash } from "../Information/common";
import { auth, db } from "../Information/firebase";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function HomeScreen({ navigation }) {
  const [pressedCount, setPressedCount] = useState(0);
  const { isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();
  const [scheduledIds, setScheduledIds] = useState([]);
  const [remindersEnabled, setRemindersEnabled] = useState(false);

  const user = auth.currentUser;

  // Load reminders setting from Firestore or cache
  const loadRemindersSetting = async () => {
    if (!user) return;

    try {
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);

      if (snap.exists() && snap.data().notifications?.Reminders !== undefined) {
        setRemindersEnabled(!!snap.data().notifications.Reminders);
        await AsyncStorage.setItem('cachedNotifications', JSON.stringify(snap.data().notifications));
      } else {
        const cached = await AsyncStorage.getItem('cachedNotifications');
        if (cached) setRemindersEnabled(!!JSON.parse(cached).Reminders);
        else setRemindersEnabled(true);
      }
    } catch (e) {
      console.error('Failed to load reminders', e);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRemindersSetting();
    }, [user])
  );

  useEffect(() => {
    (async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        alert('You need to enable notifications in settings.');
      }
    })();
  }, []);

  const scheduleReminder = async () => {
    const now = new Date();
    const trigger = new Date(now);
    trigger.setHours(20);
    trigger.setMinutes(0);
    trigger.setSeconds(0);

    if (trigger <= now) trigger.setDate(trigger.getDate() + 1);

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Reminder",
        body: "This is your 8 PM reminder.",
        sound: "default",
      },
      trigger,
    });

    return [id];
  };

  const cancelReminders = async (ids) => {
    for (let id of ids) await Notifications.cancelScheduledNotificationAsync(id);
  };

  const handleNotifyPress = async () => {
    if (!remindersEnabled) {
      Alert.alert(
        "Reminders Disabled",
        "You must enable reminders in settings first.",
        [
          {
            text: "Go to Settings",
            onPress: () =>
              navigation.navigate("Settings", {
                screen: "EditNotificationsScreen",
              }),
          },
          { text: "Cancel", style: "cancel" },
        ]
      );
      return;
    }

    if (pressedCount === 0) {
      const ids = await scheduleReminder();
      setScheduledIds(ids);
      setPressedCount(1);
    } else {
      await cancelReminders(scheduledIds);
      setScheduledIds([]);
      setPressedCount(0);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={{
        width: '100%',
        height: 95 + insets.top,
        paddingTop: insets.top,
        backgroundColor: isDarkMode ? "#929191ff" : "#b7b7b7",
        borderBottomColor: "#1f526b",
        borderBottomWidth: 4,
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        flexDirection: 'row',
      }}>
        <View style={{ alignItems: 'flex-start' }}>
          <Text style={{ fontSize: 25, fontWeight: 'bold', color: '#10294f' }}>On tonight: 8pm:</Text>
          <Text style={{ fontSize: 15, marginTop: 5, marginLeft: 25, color: '#10294f' }}>• Study Help</Text>
          <Text style={{ fontSize: 15, marginTop: 0, marginLeft: 25, color: '#10294f' }}>• Fashion and Design</Text>
        </View>

        <View style={{ alignItems: 'center', marginEnd: 5 }}>
          <TouchableOpacity
            onPress={handleNotifyPress}
            activeOpacity={0.7}
            style={{ alignItems: 'center' }}
          >
          <Image
            style={{ width: 90, height: 65 }}
            source={require("../assets/images/ButterflyOrangeB.png")}
            placeholder={blurhash}
            transition={250}
          />
          </TouchableOpacity>
          <Text style={{ marginTop: 0.1, marginEnd: 5, color: '#222222' }}>
            {pressedCount === 0 ? 'Notify Me' : 'Cancel'}
          </Text>
        </View>
      </View>

      <SafeAreaView
        style={[styles.content, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
        edges={['bottom', 'left', 'right']} >

        {/* Recommended Realms */}
        <View style={{ marginTop: 45 }}>
          <Text style={[styles.sectionTitle, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
            Recommended Realms
          </Text>
          <ScrollView showsHorizontalScrollIndicator={false} horizontal style={{ marginTop: 10 }}>
            <RealmBox isDarkMode={isDarkMode} title="General" active="12" 
              
              image={require('../assets/images/General.png')} />
            <RealmBox isDarkMode={isDarkMode} title="Celebrities" active="10" image={require('../assets/images/Celeb.png')} />
            <RealmBox isDarkMode={isDarkMode} title="Art" active="8" image={require('../assets/images/Art.png')} />
            <RealmBox isDarkMode={isDarkMode} title="Gaming" active="3" image={require('../assets/images/Gaming.png')} />
            <RealmBox isDarkMode={isDarkMode} title="Fashion" active="6" image={require('../assets/images/Fashion.png')} />
            <RealmBox isDarkMode={isDarkMode} title="Books" active="6" image={require('../assets/images/Books.png')} />
          </ScrollView>
          <View style={{ marginTop: 5, alignItems: 'flex-end' }}>
            <TouchableOpacity onPress={() => navigation.navigate('Realms')}>
              <Text style={[styles.viewAllText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recommended Friends */}
        <View style={{ marginTop: 40 }}>
          <Text style={[styles.sectionTitle, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
            Recommended Friends
          </Text>
          <ScrollView showsHorizontalScrollIndicator={false} horizontal style={{ marginTop: 10 }}>
            <FriendBox isDarkMode={isDarkMode} user="Mia" image={require('../assets/images/Profile.png')} interests="6" friends="7" />
            <FriendBox isDarkMode={isDarkMode} user="John" image={require('../assets/images/Profile.png')} interests="1" friends="1" />
            <FriendBox isDarkMode={isDarkMode} user="Alex" image={require('../assets/images/Profile.png')} interests="2" friends="4" />
          </ScrollView>
          <View style={{ marginTop: 5, alignItems: 'flex-end' }}>
            <TouchableOpacity onPress={() => navigation.navigate('Messages')}>
              <Text style={[styles.viewAllText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>
        </View>

      </SafeAreaView>
    </View>
  );
}

export const RealmBox = ({ title, active, image, isDarkMode }) => (
  <View style={{
    width: 150,
    height: 200,
    backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3",
    borderColor: isDarkMode ? "#b4cde3" : "#1f526b",
    borderWidth: 4,
    borderRadius: 10,
    marginLeft: 13,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15
  }}>
    <Text style={{ color: isDarkMode ? "#fff" : "#1f526b", fontSize: 22, fontWeight: 'bold' }}>
      {title}
    </Text>
    <Image
      style={{ width: 142, height: 90 }}
      source={image}
      placeholder={blurhash}
      transition={200}
    />
    <Text style={{ color: isDarkMode ? "#fff" : "#1f526b", fontSize: 20, fontWeight: 'bold' }}>Join</Text>
    <Text style={{ color: isDarkMode ? "#e6e6e6" : "#000", fontSize: 14 }}>
      {active} active
    </Text>
  </View>
);

export const FriendBox = ({ user, image, interests, friends, isDarkMode }) => (
  <View style={{
    width: 150,
    height: 200,
    backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3",
    borderColor: isDarkMode ? "#b4cde3" : "#1f526b",
    borderWidth: 4,
    borderRadius: 10,
    marginLeft: 13,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15
  }}>
    <Text style={{ color: isDarkMode ? "#fff" : "#1f526b", fontSize: 25, fontWeight: 'bold' }}>
      {user}
    </Text>
    <Image source={image} style={{ width: 80, height: 80 }} placeholder={blurhash} transition={300}/>
    <Text style={{ color: isDarkMode ? "#fff" : "#1f526b", fontSize: 18, fontWeight: 'bold' }}>Message</Text>
    <Text style={{ color: isDarkMode ? "#e6e6e6" : "#000", fontSize: 10.5 }}>
      {interests} interests in common
    </Text>
    <Text style={{ color: isDarkMode ? "#e6e6e6" : "#000", fontSize: 10.5 }}>
      {friends} friends in common
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#b7b7b7' },
  content: { flex: 1, backgroundColor: '#fff' },
  sectionTitle: { fontSize: 30, fontWeight: 'bold', marginLeft: 10 },
  viewAllText: { fontSize: 18, marginEnd: 10, marginTop: 6 },
});
