import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, onSnapshot } from "firebase/firestore";
import React, { createContext, useEffect, useState } from "react";
import { auth, db } from "../Information/firebase";

export const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        // Try loading from local storage first (faster startup)
        const savedUser = await AsyncStorage.getItem("currentUser");
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          console.log("✅ Loaded user from storage:", parsed);
          setUser(parsed);
        }

        // Then, if logged in, set up a Firestore listener for live updates
        const currentUser = auth.currentUser;
        if (currentUser) {
          const userRef = doc(db, "users", currentUser.uid);

          // ✅ Real-time updates from Firestore
          const unsub = onSnapshot(userRef, async (snap) => {
            if (snap.exists()) {
              const userData = { id: currentUser.uid, ...snap.data() };
              console.log("🔄 Synced latest user data from Firestore:", userData);
              setUser(userData);
              await AsyncStorage.setItem("currentUser", JSON.stringify(userData));
            }
          });

          return () => unsub(); // Clean up listener
        }
      } catch (e) {
        console.error("❌ Failed to load user:", e);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // ✅ Allows other parts of the app to update user state (like EditProfile)
  const updateUser = async (updates) => {
    try {
      const newUser = { ...user, ...updates };
      setUser(newUser);
      await AsyncStorage.setItem("currentUser", JSON.stringify(newUser));
    } catch (e) {
      console.error("❌ Failed to update user:", e);
    }
  };

  return (
    <UserContext.Provider value={{ user, setUser, updateUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}
