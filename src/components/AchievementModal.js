import React, { useEffect, useRef } from 'react';
import {
  View, Text, Modal, Image, TouchableOpacity,
  StyleSheet, Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../theme';

const { width } = Dimensions.get('window');

export default function AchievementModal({ achievement, onClose }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!achievement) return;
    // Entrance animation
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
      ]),
      // Bounce the image
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, { toValue: -10, duration: 600, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: 0,   duration: 600, useNativeDriver: true }),
        ]),
        { iterations: 4 }
      ),
    ]).start();
  }, [achievement]);

  if (!achievement) return null;

  return (
    <Modal transparent animationType="none" visible={!!achievement} onRequestClose={onClose}>
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
          {/* Gradient header */}
          <LinearGradient colors={['#0A84FF', '#6B46C1']} style={styles.header}>
            <Text style={styles.newBadge}>🏆 REALIZARE NOUĂ!</Text>
          </LinearGradient>

          {/* Achievement image */}
          <Animated.Image
            source={achievement.image}
            style={[styles.image, { transform: [{ translateY: bounceAnim }] }]}
            resizeMode="contain"
          />

          {/* Info */}
          <View style={styles.body}>
            <Text style={styles.emoji}>{achievement.emoji}</Text>
            <Text style={styles.title}>{achievement.title}</Text>
            <Text style={styles.materie}>{achievement.materie} • {achievement.threshold} lecții</Text>
            <Text style={styles.description}>{achievement.description}</Text>
          </View>

          {/* CTA */}
          <TouchableOpacity onPress={onClose} style={styles.btnWrap}>
            <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.btn}>
              <Text style={styles.btnText}>Super! 🎉</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    width: width - spacing.lg * 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  newBadge: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 15,
    letterSpacing: 1,
  },
  image: {
    width: '100%',
    height: 200,
    marginTop: spacing.sm,
  },
  body: {
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  emoji: { fontSize: 36 },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.white,
    textAlign: 'center',
  },
  materie: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryLight,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  description: {
    fontSize: 14,
    color: colors.gray,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  btnWrap: { margin: spacing.lg, marginTop: 0, borderRadius: radius.md, overflow: 'hidden' },
  btn: { padding: spacing.md, alignItems: 'center' },
  btnText: { color: colors.white, fontWeight: '800', fontSize: 16 },
});
