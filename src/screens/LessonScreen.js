import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getLesson, getApiKey } from '../utils/storage';
import { verifyAnswer } from '../services/geminiService';
import { colors, spacing, radius } from '../theme';

const DIFF_COLORS = { 'Ușor': '#34D399', 'Mediu': '#FBBF24', 'Dificil': '#F87171' };

const ExerciseCard = ({ ex, index, apiKey }) => {
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    try {
      const res = await verifyAnswer(ex.enunt, ex.raspunsCorect, answer, apiKey);
      setResult(res);
    } catch (e) {
      Alert.alert('Eroare', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={exStyles.card}>
      <View style={exStyles.header}>
        <View style={[exStyles.diffBadge, { backgroundColor: DIFF_COLORS[ex.dificultate] + '25', borderColor: DIFF_COLORS[ex.dificultate] }]}>
          <Text style={[exStyles.diffText, { color: DIFF_COLORS[ex.dificultate] }]}>{ex.dificultate}</Text>
        </View>
        <Text style={exStyles.num}>#{index + 1}</Text>
      </View>
      <Text style={exStyles.enunt}>{ex.enunt}</Text>
      <TextInput
        style={[exStyles.input, result && { borderColor: result.corect ? '#34D399' : '#F87171' }]}
        placeholder="Răspunsul tău..."
        placeholderTextColor={colors.gray}
        value={answer}
        onChangeText={setAnswer}
        editable={!result}
      />
      {result ? (
        <View style={[exStyles.feedback, { backgroundColor: result.corect ? '#34D39920' : '#F8717120' }]}>
          <Text style={[exStyles.feedbackEmoji]}>{result.corect ? '✅' : '❌'}</Text>
          <Text style={[exStyles.feedbackText, { color: result.corect ? '#34D399' : '#F87171' }]}>{result.feedback}</Text>
        </View>
      ) : (
        <TouchableOpacity style={exStyles.verifyBtn} onPress={verify} disabled={loading || !answer.trim()}>
          <LinearGradient colors={['#0A84FF', '#0060C7']} style={exStyles.verifyGrad}>
            {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={exStyles.verifyText}>Verifică răspunsul</Text>}
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
};

const exStyles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  diffBadge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, borderWidth: 1 },
  diffText: { fontSize: 12, fontWeight: '700' },
  num: { color: colors.gray, fontSize: 12 },
  enunt: { color: colors.white, fontSize: 14, lineHeight: 22, marginBottom: spacing.md },
  input: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, color: colors.white, fontSize: 14, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm },
  feedback: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md },
  feedbackEmoji: { fontSize: 20 },
  feedbackText: { fontSize: 13, flex: 1, fontWeight: '500' },
  verifyBtn: { borderRadius: radius.md, overflow: 'hidden' },
  verifyGrad: { padding: spacing.md, alignItems: 'center' },
  verifyText: { color: colors.white, fontWeight: '700' },
});

export default function LessonScreen({ route, navigation }) {
  const { lessonId } = route.params;
  const [lesson, setLesson] = useState(null);
  const [apiKey, setApiKey] = useState('');

  useEffect(() => {
    getLesson(lessonId).then(setLesson);
    getApiKey().then(k => setApiKey(k || ''));
  }, []);

  if (!lesson) return (
    <LinearGradient colors={['#050A14', '#0D1526']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.primary} size="large" />
    </LinearGradient>
  );

  const date = new Date(lesson.savedAt).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <LinearGradient colors={['#050A14', '#0D1526']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Înapoi</Text>
          </TouchableOpacity>
          <Text style={styles.headerLabel}>📓 Lecție</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {/* Title section */}
          <LinearGradient colors={['#0A84FF20', '#7C3AED10']} style={styles.titleCard}>
            <Text style={styles.materie}>{lesson.materie} • {lesson.tip}</Text>
            <Text style={styles.title}>{lesson.titlu}</Text>
            <Text style={styles.date}>{date}</Text>
            <Text style={styles.rezumat}>{lesson.rezumat}</Text>
          </LinearGradient>

          {/* Sections */}
          {lesson.sectiuni?.map((sec, i) => (
            <View key={i} style={styles.section}>
              <Text style={styles.secTitle}>📖 {sec.titlu}</Text>
              <Text style={styles.secContent}>{sec.continut}</Text>
              {sec.formule?.length > 0 && (
                <View style={styles.formulaeBox}>
                  <Text style={styles.formulaeLabel}>📐 Formule</Text>
                  {sec.formule.map((f, fi) => (
                    <View key={fi} style={styles.formula}>
                      <Text style={styles.formulaText}>{f}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}

          {/* De reținut */}
          {lesson.ceDeTinut?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.secTitle}>💡 De reținut</Text>
              {lesson.ceDeTinut.map((item, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Test */}
          {lesson.test?.exercitii?.length > 0 && (
            <View>
              <View style={styles.testHeader}>
                <Text style={styles.testTitle}>🧪 Test rapid</Text>
                <Text style={styles.testSub}>Încearcă să rezolvi singur!</Text>
              </View>
              {lesson.test.exercitii.map((ex, i) => (
                <ExerciseCard key={i} ex={ex} index={i} apiKey={apiKey} />
              ))}
            </View>
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.border },
  backBtn: { padding: spacing.sm },
  backText: { color: colors.primaryLight, fontWeight: '600' },
  headerLabel: { color: colors.gray, fontSize: 14 },
  content: { padding: spacing.md, gap: spacing.lg },
  titleCard: { borderRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, gap: spacing.sm },
  materie: { color: colors.primaryLight, fontSize: 13, fontWeight: '600' },
  title: { fontSize: 24, fontWeight: '800', color: colors.white, lineHeight: 32 },
  date: { color: colors.gray, fontSize: 12 },
  rezumat: { color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 22, marginTop: spacing.xs },
  section: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  secTitle: { fontSize: 16, fontWeight: '700', color: colors.white },
  secContent: { color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 22 },
  formulaeBox: { backgroundColor: 'rgba(10,132,255,0.08)', borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: 'rgba(10,132,255,0.2)' },
  formulaeLabel: { color: colors.primaryLight, fontSize: 13, fontWeight: '600' },
  formula: { backgroundColor: 'rgba(10,132,255,0.12)', borderRadius: radius.md, padding: spacing.sm },
  formulaText: { color: colors.primaryLight, fontSize: 15, fontWeight: '600', textAlign: 'center', letterSpacing: 0.5 },
  bulletRow: { flexDirection: 'row', gap: spacing.sm },
  bullet: { color: colors.primary, fontSize: 16, fontWeight: '800' },
  bulletText: { color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 22, flex: 1 },
  testHeader: { marginBottom: spacing.md },
  testTitle: { fontSize: 20, fontWeight: '800', color: colors.white },
  testSub: { color: colors.gray, fontSize: 14 },
});
