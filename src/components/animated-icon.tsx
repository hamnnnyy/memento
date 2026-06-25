import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

export function AnimatedSplashOverlay() {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 600,
      delay: 200,
      useNativeDriver: true,
    }).start();
  }, []);

  return <Animated.View style={[styles.overlay, { opacity }]} pointerEvents="none" />;
}

export function AnimatedIcon() {
  return null;
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#208AEF',
    zIndex: 1000,
  },
});
