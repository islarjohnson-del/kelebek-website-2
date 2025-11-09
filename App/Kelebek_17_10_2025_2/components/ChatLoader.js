import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";

const ChatLoader = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  // refs to control/start/stop
  const currentAnimRef = useRef(null);
  const stoppedRef = useRef(false);
  const startedRef = useRef(false);

  // track per-image load so we start only when all 3 are ready
  const [loaded, setLoaded] = useState([false, false, false]);
  const markLoaded = (index) =>
    setLoaded((prev) => {
      if (prev[index]) return prev;
      const next = [...prev];
      next[index] = true;
      return next;
    });

  // helper that returns a Promise so we can await the animation
  const animateTo = (dot, toValue, duration = 300) =>
    new Promise((resolve) => {
      if (stoppedRef.current) return resolve();
      const anim = Animated.timing(dot, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      });
      currentAnimRef.current = anim;
      anim.start(() => {
        if (currentAnimRef.current === anim) currentAnimRef.current = null;
        resolve();
      });
    });

  const animateBounce = async (dot) => {
    await animateTo(dot, -12, 300); // up
    await animateTo(dot, 0, 300);   // down
  };

  // start the sequential loop once all images are loaded
  useEffect(() => {
    if (!loaded.every(Boolean)) return;
    if (startedRef.current) return;

    startedRef.current = true;
    stoppedRef.current = false;

    (async function loop() {
      while (!stoppedRef.current) {
        await animateBounce(dot1);
        if (stoppedRef.current) break;
        await animateBounce(dot2);
        if (stoppedRef.current) break;
        await animateBounce(dot3);
        // loop restarts automatically
      }
    })();

    return () => {
      stoppedRef.current = true;
      if (currentAnimRef.current && typeof currentAnimRef.current.stop === "function") {
        currentAnimRef.current.stop();
      }
    };
  }, [loaded, dot1, dot2, dot3]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ translateY: dot1 }] }}>
        <Image
          source={require("../assets/images/ButterflyPlain.png")}
          style={styles.img}
          onLoad={() => markLoaded(0)}
        />
      </Animated.View>

      <Animated.View style={{ transform: [{ translateY: dot2 }] }}>
        <Image
          source={require("../assets/images/ButterflyPlain.png")}
          style={styles.img}
          onLoad={() => markLoaded(1)}
        />
      </Animated.View>

      <Animated.View style={{ transform: [{ translateY: dot3 }] }}>
        <Image
          source={require("../assets/images/ButterflyPlain.png")}
          style={styles.img}
          onLoad={() => markLoaded(2)}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    height: 50,
  },
  img: {
    width: 45,        // changed size
    height: 45,       // changed size
    marginHorizontal: 4,
    resizeMode: "contain",
  },
});

export default ChatLoader;
