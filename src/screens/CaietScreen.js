import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Alert, RefreshControl, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getLessons, deleteLesson } from '../utils/storage';
import { colors, spacing, radius } from '../theme';

const FILTERS = ['Toate', 'Matematică', 'Fizică', 'Chimie', 'Informatică'];

const MATERIE_CONFIG = {
  'Matematică': { colors: ['#0A84FF', '#0060C7'], emoji: '📐', badge: 'rgba(10,132,255,0.18)', text: '#4DA6FF' },
  'Fizică':     { colors: ['#7C3AED', '#5B21B6'], emoji: '⚡', badge: 'rgba(124,58,237,0.18)', text: '#A78BFA' },
  'Chimie':     { colors: ['#059669', '#047857'], emoji: '🧪', badge: 'rgba(5,150,105,0.18)',  text: '#34D399' },
  'Informatică':{ colors: ['#D97706', '#B45309'], emoji: '💻', badge: 'rgba(217,119,6,0.18)',  text: '#FBBF24' },
};

const DEFAULT_CONFIG = { colors: ['#0A84FF', '#0060C7'], emoji: '📚', badge: 'rgba(10,132,255,0.18)', text: '#4DA6FF' };

const FilterChip = ({ label, active, onPress }) => {
  const cfg = MATERIE_CONFIG[label];
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={styles.chipWrap}>
      {active ? (
        <LinearGradient
          colors={cfg?.colors || ['#0A84FF', '#0060C7']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.chipActive}
        >
          <Text style={styles.chipTextActive}>
            {cfg?.emoji ? `${cfg.emoji} ` : ''}{label}
          </Text>
        </LinearGradient>
      ) : (
        <View style={styles.chipInactive}>
          <Text style={styles.chipTextInactive}>
            {cfg?.emoji ? `${cfg.emoji} ` : ''}{label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const LessonCard = ({ lesson, onPress, onDelete }) => {
  const cfg = MATERIE_CONFIG[lesson.materie] || DEFAULT_CONFIG;
  const date = new Date(lesson.savedAt).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long' });

  return (
    <TouchableOpacity onPress={onPress} onLongPress={onDelete} activeOpacity={0.85} style={styles.card}>
      <View style={styles.cardInner}>
        <LinearGradient colors={cfg.colors} style={styles.cardAccent} />
        <View style={styles.cardContent}>
          <View style={styles.cardTop}>
            <View style={[styles.badge, { backgroundColor: cfg.badge }]}>
              <Text style={[styles.badgeText, { color: cfg.text }]}>{cfg.emoji} {lesson.materie}</Text>
            </View>
            <Text style={styles.date}>{date}</Text>
          </View>
          <Text style={styles.cardTitle} numberOfLines={2}>{lesson.titlu}</Text>
          <Text style={styles.cardTip} numberOfLines={1}>📌 {lesson.tip}</Text>
          <Text style={styles.cardPreview} numberOfLines={2}>{lesson.rezumat}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function CaietScreen({ navigation }) {
  const [lessons, setLessons]       = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Toate');

  const load = async () => {
    const data = await getLessons();
    setLessons(data);
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const handleDelete = (id, title) => {
    Alert.alert('Șterge lecția', `Vrei să ștergi "${title}"?`, [
      { text: 'Anulează', style: 'cancel' },
      { text: 'Șterge', style: 'destructive', onPress: async () => { await deleteLesson(id); load(); } },
    ]);
  };

  const filtered = activeFilter === 'Toate'
    ? lessons
    : lessons.filter(l => l.materie === activeFilter);

  const countLabel = activeFilter === 'Toate'
    ? `${lessons.length} lecții`
    : `${filtered.length} / ${lessons.length}`;

  return (
    <LinearGradient colors={['#050A14', '#0D1526']} style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top']}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Înapoi</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>📓 Caietul Meu</Text>
          <Text style={styles.count}>{countLabel}</Text>
        </View>

        {/* Filter bar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBar}
          style={styles.filterScroll}
        >
          {FILTERS.map(f => (
            <FilterChip
              key={f}
              label={f}
              active={activeFilter === f}
              onPress={() => setActiveFilter(f)}
            />
          ))}
        </ScrollView>

        {/* Content */}
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>
              {activeFilter === 'Toate' ? '📓' : (MATERIE_CONFIG[activeFilter]?.emoji || '📚')}
            </Text>
            <Text style={styles.emptyTitle}>
              {activeFilter === 'Toate' ? 'Caiet gol' : `Nicio lecție de ${activeFilter}`}
            </Text>
            <Text style={styles.emptySub}>
              {activeFilter === 'Toate'
                ? 'Discută cu MathMind și salvează lecții\napăsând butonul "📓 Salvează" din chat.'
                : `Nu ai salvat încă lecții de ${activeFilter}.\nÎncepe o conversație despre această materie!`}
            </Text>
            <TouchableOpacity style={styles.startBtn} onPress={() => navigation.navigate('Home')}>
              <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.startGrad}>
                <Text style={styles.startText}>Începe o conversație</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={l => l.id}
            renderItem={({ item }) => (
              <LessonCard
                lesson={item}
                onPress={() => navigation.navigate('Lesson', { lessonId: item.id })}
                onDelete={() => handleDelete(item.id, item.titlu)}
              />
            )}
            contentContainerStyle={styles.list}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },

  // Header
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.border },
  backBtn: { padding: spacing.sm },
  backText: { color: colors.primaryLight, fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.white },
  count: { color: colors.gray, fontSize: 13 },

  // Filter bar
  filterScroll: { maxHeight: 60, borderBottomWidth: 1, borderColor: colors.border },
  filterBar: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, gap: spacing.sm, alignItems: 'center' },
  chipWrap: { borderRadius: radius.full, overflow: 'hidden' },
  chipActive: { paddingHorizontal: spacing.md, paddingVertical: 7, borderRadius: radius.full },
  chipInactive: { paddingHorizontal: spacing.md, paddingVertical: 7, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipTextActive: { color: colors.white, fontWeight: '700', fontSize: 13 },
  chipTextInactive: { color: colors.gray, fontWeight: '600', fontSize: 13 },

  // List
  list: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
  card: { borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  cardInner: { flexDirection: 'row' },
  cardAccent: { width: 5 },
  cardContent: { flex: 1, padding: spacing.md, gap: spacing.xs },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full },
  badgeText: { fontSize: 12, fontWeight: '700' },
  date: { color: colors.gray, fontSize: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.white, lineHeight: 22 },
  cardTip: { fontSize: 12, color: colors.gray },
  cardPreview: { fontSize: 13, color: 'rgba(255,255,255,0.5)', lineHeight: 18 },

  // Empty
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyEmoji: { fontSize: 72, marginBottom: spacing.md },
  emptyTitle: { fontSize: 24, fontWeight: '800', color: colors.white, marginBottom: spacing.sm },
  emptySub: { fontSize: 14, color: colors.gray, textAlign: 'center', lineHeight: 22, marginBottom: spacing.xl },
  startBtn: { borderRadius: radius.lg, overflow: 'hidden' },
  startGrad: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  startText: { color: colors.white, fontWeight: '700', fontSize: 16 },
});
