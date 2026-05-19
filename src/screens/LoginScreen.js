import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, Animated, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Completează toate câmpurile');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (e) {
      Alert.alert('Eroare autentificare', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#050A14', '#0D1526']} style={styles.root}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              {/* Logo */}
              <View style={styles.logoWrap}>
                <Text style={styles.logoEmoji}>🧠</Text>
                <Text style={styles.logoName}>MathMind</Text>
                <Text style={styles.logoSub}>AI Tutor pentru Matematică & Fizică</Text>
              </View>

              {/* Card */}
              <View style={styles.card}>
                <Text style={styles.title}>Bun venit înapoi!</Text>
                <Text style={styles.subtitle}>Autentifică-te pentru a continua</Text>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>📧 Email</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="elev@scoala.ro"
                    placeholderTextColor={colors.gray}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>🔒 Parolă</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Minim 6 caractere"
                    placeholderTextColor={colors.gray}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>

                <TouchableOpacity onPress={handleLogin} disabled={loading} style={styles.btnWrap}>
                  <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.btn}>
                    <Text style={styles.btnText}>{loading ? 'Se conectează...' : 'Intră în cont →'}</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <View style={styles.divider}>
                  <View style={styles.line} />
                  <Text style={styles.dividerText}>sau</Text>
                  <View style={styles.line} />
                </View>

                <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate('Register')}>
                  <Text style={styles.linkText}>Nu ai cont? <Text style={styles.linkAccent}>Înregistrează-te</Text></Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  content: { gap: spacing.xl },
  logoWrap: { alignItems: 'center', gap: spacing.xs },
  logoEmoji: { fontSize: 64 },
  logoName: { fontSize: 36, fontWeight: '900', color: colors.white, letterSpacing: -1 },
  logoSub: { fontSize: 13, color: colors.gray, textAlign: 'center' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.white },
  subtitle: { fontSize: 14, color: colors.gray, marginTop: -spacing.sm },
  inputGroup: { gap: spacing.xs },
  label: { fontSize: 13, fontWeight: '600', color: colors.gray },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.white,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnWrap: { borderRadius: radius.md, overflow: 'hidden' },
  btn: { padding: spacing.md, alignItems: 'center' },
  btnText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.gray, fontSize: 13 },
  linkBtn: { alignItems: 'center' },
  linkText: { color: colors.gray, fontSize: 14 },
  linkAccent: { color: colors.primaryLight, fontWeight: '700' },
});
