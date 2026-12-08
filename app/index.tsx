import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { hydrateUser, getUser } from '@/store/userStore';

const SPLASH_DURATION_MS = 3000;
const FADE_IN_MS = 850;
const FADE_OUT_MS = 400;
const SPLASH_GRADIENT = ['#D4AF37', '#FFD700'] as const;

export default function Index() {
  const [opacity] = useState(() => new Animated.Value(0));
  const [screenOpacity] = useState(() => new Animated.Value(1));
  const [scale] = useState(() => new Animated.Value(0.6));

  useEffect(() => {
    // Fade-in + scale (логотип пайда болғанда дыбыс/дірілдеу)
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: FADE_IN_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 55,
        useNativeDriver: true,
      }),
    ]).start();

    // Дыбыс + дірілдеу
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

    // Сақталған сессияны параллельде оқимыз (splash уақытымен қатар жүреді).
    const hydration = hydrateUser();

    // 3 секундтан кейін fade-out + redirect
    const timeout = setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      hydration.then(() => {
        const user = getUser();
        const nextRoute =
          user.phone && user.role === 'driver'
            ? '/driver-order'
            : user.phone && user.role === 'passenger'
              ? '/order'
              : '/onboarding';

        Animated.timing(screenOpacity, {
          toValue: 0,
          duration: FADE_OUT_MS,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }).start(() => {
          router.replace(nextRoute);
        });
      });
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timeout);
  }, [opacity, scale, screenOpacity]);

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <LinearGradient
        colors={SPLASH_GRADIENT}
        start={{ x: 0.08, y: 0 }}
        end={{ x: 0.92, y: 1 }}
        style={styles.gradient}
      >
        <Animated.View
          style={[
            styles.content,
            { opacity, transform: [{ scale }] },
          ]}
        >
          <View style={styles.logoStage}>
            <View style={styles.logoGlow} />
            <Image
              source={require('@/assets/images/logo_splash.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <ActivityIndicator size="small" color="rgba(255,255,255,0.92)" style={styles.loader} />
        </Animated.View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', justifyContent: 'center' },
  logoStage: { width: 224, height: 224, alignItems: 'center', justifyContent: 'center' },
  logoGlow: {
    position: 'absolute',
    width: 216,
    height: 216,
    borderRadius: 108,
    backgroundColor: 'rgba(255,255,255,0.13)',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 34,
    elevation: 22,
  },
  logo: { width: 192, height: 192 },
  loader: { marginTop: 18 },
});
