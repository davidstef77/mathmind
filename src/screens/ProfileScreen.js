import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  TextInput, Alert, ActivityIndicator, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../theme';
import { getEarnedAchievements, saveEarnedAchievements, getLessons } from '../utils/storage';
import { ALL_ACHIEVEMENTS } from '../utils/achievements';
import AchievementModal from '../components/AchievementModal';

const CLASE = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const MATERII = ['Matematică', 'Fizică', 'Chimie', 'Informatică'];

const StatCard = ({ label, value, icon }) => (
  <View style={styles.statCard}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

export default function ProfileScreen({ navigation, route }) {
  const { user, logout, updateProfile, getAchievementsFromServer } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [clasa, setClasa] = useState(user?.clasa || '');
  const [materii, setMaterii] = useState(user?.materii || ['Matematică', 'Fizică']);
  const [saving, setSaving] = useState(false);
  const [earnedAchievements, setEarnedAchievements] = useState([]);
  const [lessonCount, setLessonCount] = useState(0);
  const [selectedAchievement, setSelectedAchievement] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      // Setează contorul de lecții
      const lessons = await getLessons();
      setLessonCount(lessons.length);

      // Preia din server (sursa de adevăr) + merge cu cache-ul local
      const [localIds, serverIds] = await Promise.all([
        getEarnedAchievements(),
        getAchievementsFromServer(),
      ]);
      const mergedIds = [...new Set([...localIds, ...serverIds])];
      if (mergedIds.length !== localIds.length) {
        await saveEarnedAchievements(mergedIds); // actualizează cache-ul local
      }
      const earned = ALL_ACHIEVEMENTS.filter(a => mergedIds.includes(a.id));
      setEarnedAchievements(earned);
    };
    loadData();
  }, []);

  const toggleMaterie = (m) =>
    setMaterii(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Numele este obligatoriu'); return; }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), clasa, materii });
      setEditing(false);
    } catch (e) {
      Alert.alert('Eroare', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Deconectare', 'Ești sigur că vrei să te deconectezi?', [
      { text: 'Anulează', style: 'cancel' },
      { text: 'Deconectare', style: 'destructive', onPress: logout },
    ]);
  };

  const initials = user?.name
    ?.split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '??';

  return (
    <LinearGradient colors={['#050A14', '#0D1526']} style={styles.root}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Înapoi</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profilul meu</Text>
          <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.editBtn}>
            <Text style={styles.editText}>{editing ? 'Anulează' : '✏️ Editează'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Avatar + Info */}
          <View style={styles.avatarSection}>
            <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </LinearGradient>
            {editing ? (
              <TextInput
                style={styles.nameInput}
                value={name}
                onChangeText={setName}
                placeholder="Numele tău"
                placeholderTextColor={colors.gray}
              />
            ) : (
              <Text style={styles.userName}>{user?.name}</Text>
            )}
            <Text style={styles.userEmail}>{user?.email}</Text>
            {user?.clasa && !editing && (
              <View style={styles.clasaBadge}>
                <Text style={styles.clasaBadgeText}>📚 Clasa a {user.clasa}-a</Text>
              </View>
            )}
          </View>

          {/* Statistici */}
          <View style={styles.statsRow}>
            <StatCard icon="🔥" label="Zile la rând" value={`${user?.streak || 0}`} />
            <StatCard icon="📓" label="Lecții salvate" value={lessonCount} />
            <StatCard icon="🏫" label="Clasa" value={user?.clasa ? `a ${user.clasa}-a` : '—'} />
            <StatCard icon="📅" label="Membru din" value={user?.createdAt ? new Date(user.createdAt).getFullYear() : '—'} />
          </View>

          {/* Realizări */}
          {earnedAchievements.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🏆 Realizări deblocate</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.achievementsRow}>
                {earnedAchievements.map(ach => (
                  <TouchableOpacity key={ach.id} activeOpacity={0.8} onPress={() => setSelectedAchievement(ach)}>
                    <View style={styles.achCard}>
                      <View style={styles.achImageWrap}>
                        <Image source={ach.image} style={styles.achImage} resizeMode="contain" />
                      </View>
                      <Text style={styles.achTitle}>{ach.title}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Editare clasă */}
          {editing && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📚 Clasa</Text>
              <View style={styles.chipRow}>
                {CLASE.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.chip, clasa === c && styles.chipActive]}
                    onPress={() => setClasa(clasa === c ? '' : c)}
                  >
                    <Text style={[styles.chipText, clasa === c && styles.chipTextActive]}>Clasa {c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Materii preferate */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⭐ Materii preferate</Text>
            <View style={styles.chipRow}>
              {MATERII.map(m => (
                <TouchableOpacity
                  key={m}
                  style={[styles.chip, materii.includes(m) && styles.chipActive]}
                  onPress={() => editing && toggleMaterie(m)}
                  disabled={!editing}
                >
                  <Text style={[styles.chipText, materii.includes(m) && styles.chipTextActive]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Butoane */}
          {editing ? (
            <TouchableOpacity onPress={handleSave} disabled={saving} style={styles.saveWrap}>
              <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.saveBtn}>
                {saving
                  ? <ActivityIndicator color={colors.white} />
                  : <Text style={styles.saveBtnText}>💾 Salvează modificările</Text>}
              </LinearGradient>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>🚪 Deconectare</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      {/* Modal pentru mărirea realizării */}
      <AchievementModal
        achievement={selectedAchievement}
        onClose={() => setSelectedAchievement(null)}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderBottomWidth: 1, borderColor: colors.border,
  },
  backBtn: { padding: spacing.sm },
  backText: { color: colors.primaryLight, fontWeight: '600' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: colors.white },
  editBtn: { padding: spacing.sm },
  editText: { color: colors.primaryLight, fontWeight: '600', fontSize: 13 },
  scroll: { padding: spacing.lg, gap: spacing.lg },
  avatarSection: { alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 32, fontWeight: '900', color: colors.white },
  userName: { fontSize: 24, fontWeight: '800', color: colors.white },
  nameInput: {
    fontSize: 22, fontWeight: '800', color: colors.white,
    borderBottomWidth: 2, borderColor: colors.primary,
    textAlign: 'center', paddingVertical: spacing.xs, minWidth: 200,
  },
  userEmail: { fontSize: 14, color: colors.gray },
  clasaBadge: {
    backgroundColor: 'rgba(10,132,255,0.15)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: 'rgba(10,132,255,0.3)',
  },
  clasaBadgeText: { color: colors.primaryLight, fontWeight: '700', fontSize: 13 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  statCard: {
    flexBasis: '45%', flexGrow: 1, backgroundColor: colors.card, borderRadius: radius.lg,
    padding: spacing.md, alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: colors.border,
  },
  statIcon: { fontSize: 22 },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.white },
  statLabel: { fontSize: 11, color: colors.gray, textAlign: 'center' },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.white },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.gray, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: colors.white },
  achievementsRow: { gap: spacing.md, paddingVertical: spacing.sm },
  achCard: { width: 140, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.sm, alignItems: 'center', gap: spacing.sm },
  achImageWrap: { width: '100%', height: 100, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  achImage: { width: 80, height: 80 },
  achTitle: { color: colors.white, fontWeight: '700', fontSize: 13, textAlign: 'center' },
  saveWrap: { borderRadius: radius.md, overflow: 'hidden' },
  saveBtn: { padding: spacing.md, alignItems: 'center' },
  saveBtnText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  logoutBtn: {
    padding: spacing.md, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.error,
    alignItems: 'center', marginBottom: spacing.xl,
  },
  logoutText: { color: colors.error, fontWeight: '700', fontSize: 15 },
});
