import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, Animated, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../theme';

const CLASE = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [clasa, setClasa] = useState('');
  const [loading, setLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Completează toate câmpurile obligatorii');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Parola trebuie să aibă cel puțin 6 caractere');
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim().toLowerCase(), password, clasa);
    } catch (e) {
      Alert.alert('Eroare înregistrare', e.message);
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
            <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
              {/* Header */}
              <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                  <Text style={styles.backText}>← Înapoi</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.logoWrap}>
                <Text style={styles.logoEmoji}>🎓</Text>
                <Text style={styles.logoName}>Cont nou</Text>
                <Text style={styles.logoSub}>Creează-ți profilul de elev</Text>
              </View>

              <View style={styles.card}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>👤 Nume complet *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ion Popescu"
                    placeholderTextColor={colors.gray}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>📧 Email *</Text>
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
                  <Text style={styles.label}>🔒 Parolă *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Minim 6 caractere"
                    placeholderTextColor={colors.gray}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>

                {/* Selector clasă */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>📚 Clasa (opțional)</Text>
                  <View style={styles.clasaRow}>
                    {CLASE.map(c => (
                      <TouchableOpacity
                        key={c}
                        style={[styles.clasaBtn, clasa === c && styles.clasaBtnActive]}
                        onPress={() => setClasa(clasa === c ? '' : c)}
                      >
                        <Text style={[styles.clasaBtnText, clasa === c && styles.clasaBtnTextActive]}>
                          Clasa {c}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <TouchableOpacity onPress={handleRegister} disabled={loading} style={styles.btnWrap}>
                  <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.btn}>
                    <Text style={styles.btnText}>{loading ? 'Se creează contul...' : 'Creează cont →'}</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.goBack()}>
                  <Text style={styles.linkText}>Ai deja cont? <Text style={styles.linkAccent}>Conectează-te</Text></Text>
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
  content: { gap: spacing.lg },
  header: { flexDirection: 'row' },
  backBtn: { padding: spacing.sm },
  backText: { color: colors.primaryLight, fontWeight: '600', fontSize: 15 },
  logoWrap: { alignItems: 'center', gap: spacing.xs },
  logoEmoji: { fontSize: 52 },
  logoName: { fontSize: 30, fontWeight: '900', color: colors.white },
  logoSub: { fontSize: 13, color: colors.gray },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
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
  clasaRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  clasaBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  clasaBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  clasaBtnText: { color: colors.gray, fontWeight: '600', fontSize: 13 },
  clasaBtnTextActive: { color: colors.white },
  btnWrap: { borderRadius: radius.md, overflow: 'hidden' },
  btn: { padding: spacing.md, alignItems: 'center' },
  btnText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  linkBtn: { alignItems: 'center' },
  linkText: { color: colors.gray, fontSize: 14 },
  linkAccent: { color: colors.primaryLight, fontWeight: '700' },
});
