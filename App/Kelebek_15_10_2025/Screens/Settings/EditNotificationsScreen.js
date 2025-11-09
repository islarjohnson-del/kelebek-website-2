import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from "../../Information/ThemeContext";
import { auth, db } from "../../Information/firebase";

const NOTIFICATIONS_OPTIONS = ['Private Messages', 'Group Messages', 'Reminders'];

export default function EditNotificationsScreen({ navigation }) {
  const { isDarkMode } = useTheme();
  const [selectedNotifications, setSelectedNotifications] = useState({});
  const user = auth.currentUser;

  // Toggle individual notification
  const toggleNotification = (option) => {
    setSelectedNotifications((prev) => ({
      ...prev,
      [option]: !prev[option],
    }));
  };

  // Load notifications from Firestore or cache
  useEffect(() => {
    const loadNotifications = async () => {
      if (!user) return;

      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists() && snap.data().notifications) {
          setSelectedNotifications(snap.data().notifications);
          await AsyncStorage.setItem('cachedNotifications', JSON.stringify(snap.data().notifications));
        } else {
          const cached = await AsyncStorage.getItem('cachedNotifications');
          if (cached) setSelectedNotifications(JSON.parse(cached));
          else {
            // Default values
            const defaults = {
              'Private Messages': true,
              'Group Messages': true,
              'Reminders': true,
            };
            setSelectedNotifications(defaults);
          }
        }
      } catch (e) {
        console.error('Failed to load notifications', e);
      }
    };

    loadNotifications();

    // Request permissions
    Notifications.requestPermissionsAsync().then(({ status }) => {
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Enable notifications in settings to receive alerts.');
      }
    });
  }, [user]);

  // Save notifications to Firestore + cache
  const handleSave = async () => {
    if (!user) return;

    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { notifications: selectedNotifications });
      await AsyncStorage.setItem('cachedNotifications', JSON.stringify(selectedNotifications));

      // Optionally schedule reminders
      if (selectedNotifications['Reminders']) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "Reminder Test",
            body: "This is a test reminder notification.",
            sound: 'default',
          },
          trigger: { seconds: 5 },
        });
      }

      Alert.alert('Success', 'Notification preferences saved!');
      navigation.goBack();
    } catch (e) {
      console.error('Failed to save notifications', e);
      Alert.alert('Error', 'Could not save notification preferences.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]} edges={['left', 'right', 'bottom']}>
      <ScrollView>
        <Text style={{ fontSize: 18, marginBottom: 10, marginTop: 30, color: isDarkMode ? "#fff" : "#1f526b", fontWeight: 'bold', paddingHorizontal: 15 }}>
          Edit your notification settings
        </Text>
        <Text style={{ fontSize: 12, marginBottom: 30, color: isDarkMode ? "#fff" : "#1f526b", marginLeft: 2, paddingHorizontal: 15 }}>
          Toggle notifications on or off for messages, groups, and reminders
        </Text>

        <View style={{ flexDirection: 'column' , padding: 7}}>
          {NOTIFICATIONS_OPTIONS.map((option) => (
            <View key={option} style={{
              backgroundColor: isDarkMode ? "#1f526b" : "#b4cde3",
              paddingHorizontal: 15,
              borderColor: isDarkMode ? "#b4cde3" : "#8dadc7ff",
              borderWidth: 0.5,
              borderRadius: 10,
              marginBottom: 15,
              padding: 10,
              paddingVertical: 10,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <Text style={{ color: isDarkMode ? "#b4cde3" : "#10294f", fontWeight: 'bold', fontSize: 15 }}>
                {option}
              </Text>
              <Switch
                value={!!selectedNotifications[option]}
                onValueChange={() => toggleNotification(option)}
                trackColor={{ false: "#767577", true: "#ff8f19" }}
                thumbColor={selectedNotifications[option] ? "#ffffff" : "#f4f3f4"}
              />
            </View>
          ))}
        </View>

        <View style={{ marginTop: 15, padding: 7 }}>
        <TouchableOpacity
          onPress={handleSave}
          style={{
          backgroundColor: isDarkMode ? "#fff" : "#1f526b",
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 20,
          }}
          >
        <Text
            style={{
              fontSize: 14,
              fontWeight: "bold",
              color: isDarkMode ? "#1f526b" : "#fff",
            }}
            >
          Save
          </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'stretch', justifyContent: 'flex-start' },
});
