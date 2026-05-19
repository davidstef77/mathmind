import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Animated, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { saveApiKey } from '../utils/storage';
import { colors, spacing, radius } from '../theme';

export default function SetupScreen({ navigation }) {
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleContinue = async () => {
    if (!key.trim()) return Alert.alert('Atenție', 'Introdu cheia API Gemini.');
    setLoading(true);
    try {
      await saveApiKey(key.trim());
      navigation.replace('Home');
    } catch {
      Alert.alert('Eroare', 'Nu s-a putut salva cheia API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#050A14', '#0D1526', '#050A14']} style={styles.root}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.inner}>
          <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={styles.emoji}>🧠</Text>
            <Text style={styles.title}>MathMind</Text>
            <Text style={styles.subtitle}>Asistentul tău de matematică și fizică</Text>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>🔑 Configurare API</Text>
              <Text style={styles.cardDesc}>
                Ai nevoie de o cheie API Google Gemini gratuită.{'\n'}
                O poți obține la <Text style={styles.link}>aistudio.google.com</Text>
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Introdu cheia API Gemini..."
                placeholderTextColor={colors.gray}
                value={key}
                onChangeText={setKey}
                secureTextEntry
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.btn} onPress={handleContinue} disabled={loading}>
                <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.btnInner}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Continuă →</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.features}>
              {['📸 Fotografiază probleme', '💬 Explicații pas cu pas', '📓 Salvează lecții în Caiet', '🧪 Teste interactive'].map(f => (
                <Text key={f} style={styles.feature}>{f}</Text>
              ))}
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  inner: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  content: { alignItems: 'center' },
  emoji: { fontSize: 64, marginBottom: spacing.sm },
  title: { fontSize: 36, fontWeight: '800', color: colors.white, letterSpacing: 1 },
  subtitle: { fontSize: 14, color: colors.gray, marginTop: 4, marginBottom: spacing.xl },
  card: {
    width: '100%', backgroundColor: colors.card,
    borderRadius: radius.xl, padding: spacing.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: spacing.sm },
  cardDesc: { fontSize: 13, color: colors.gray, lineHeight: 20, marginBottom: spacing.md },
  link: { color: colors.primaryLight },
  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.md, color: colors.white, fontSize: 14,
    borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md,
  },
  btn: { borderRadius: radius.md, overflow: 'hidden' },
  btnInner: { padding: spacing.md, alignItems: 'center' },
  btnText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  features: { marginTop: spacing.xl, gap: spacing.sm },
  feature: { color: colors.gray, fontSize: 14, textAlign: 'center' },
});
