import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useEffect, useState } from "react";

// Create the context
export const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = await AsyncStorage.getItem("currentUser");
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (e) {
        console.error("Failed to load user", e);
      } finally {
        setLoading(false);
      }
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
       console.log("✅ Loaded user from storage:", parsedUser); 
        setUser(parsed);
      }

    };
    loadUser();
  }, []);

  const updateUser = async (updates) => {
    try {
      const newUser = { ...user, ...updates };
      setUser(newUser);
      await AsyncStorage.setItem("currentUser", JSON.stringify(newUser));
    } catch (e) {
      console.error("Failed to update user", e);
    }
  };

  return (
    <UserContext.Provider value={{ user, setUser, updateUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}
