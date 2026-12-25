import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';

import { LIGHT_COLORS } from '@/theme/colors';

const splashIcon = require('../../assets/splash-icon.png') as number;

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={splashIcon}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="TutorHub logo"
      />
      <Text style={styles.title}>TutorHub</Text>
      <Text style={styles.subtitle}>Campus Peer Tutoring</Text>
      <ActivityIndicator
        size="large"
        color="#F59E0B"
        style={styles.spinner}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: LIGHT_COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    width: 112,
    height: 112,
    marginBottom: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  subtitle: {
    fontSize: 15,
    color: '#D1D5F0',
    marginTop: 6,
  },
  spinner: {
    marginTop: 28,
  },
});
