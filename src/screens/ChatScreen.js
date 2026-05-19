import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  TextInput, Image, Animated, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { analyzeImage, sendMessage, generateLesson } from '../services/geminiService';
import { saveLesson, getLessons, getEarnedAchievements, saveEarnedAchievements } from '../utils/storage';
import { checkNewAchievements } from '../utils/achievements';
import AchievementModal from '../components/AchievementModal';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../theme';

const TypingIndicator = () => {
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  useEffect(() => {
    dots.forEach((dot, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 200),
          Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    });
  }, []);
  return (
    <View style={typingStyles.row}>
      {dots.map((d, i) => (
        <Animated.View key={i} style={[typingStyles.dot, { opacity: d }]} />
      ))}
    </View>
  );
};
const typingStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4, padding: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primaryLight },
});

const FormattedMessage = ({ content, isUser }) => {
  if (isUser) {
    return <Text style={[bubStyles.text, bubStyles.userText]}>{content}</Text>;
  }

  // Căutăm formulele marcate cu [FORMULA]...[/FORMULA]
  const formulaRegex = /\[FORMULA\]([\s\S]*?)\[\/FORMULA\]/g;
  const blocks = [];
  let lastIndex = 0;
  let match;

  while ((match = formulaRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index).trim();
    if (textBefore) {
      blocks.push({ type: 'text', content: textBefore });
    }

    const formulaContent = match[1].trim();
    if (formulaContent) {
      blocks.push({ type: 'formula', content: formulaContent });
    }

    lastIndex = formulaRegex.lastIndex;
  }

  const textAfter = content.substring(lastIndex).trim();
  if (textAfter) {
    blocks.push({ type: 'text', content: textAfter });
  }

  // Dacă nu s-au găsit tag-uri [FORMULA], afișăm mesajul ca text simplu
  if (blocks.length === 0 && content) {
    blocks.push({ type: 'text', content: content.trim() });
  }

  return (
    <View>
      {blocks.map((block, i) =>
        block.type === 'formula' ? (
          <View key={i} style={bubStyles.formulaBox}>
            <Text style={bubStyles.formulaLabel}>∑ Formulă</Text>
            <Text style={bubStyles.formulaText}>{block.content}</Text>
          </View>
        ) : (
          <Text key={i} style={[bubStyles.text, bubStyles.aiText]}>{block.content}</Text>
        )
      )}
    </View>
  );
};

const MessageBubble = ({ msg, index }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(15)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, delay: 50, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 350, delay: 50, useNativeDriver: true }),
    ]).start();
  }, []);

  const isUser = msg.role === 'user';
  return (
    <Animated.View style={[
      bubStyles.wrap,
      isUser ? bubStyles.userWrap : bubStyles.aiWrap,
      { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
    ]}>
      {!isUser && (
        <View style={bubStyles.aiAvatarContainer}>
          <LinearGradient
            colors={['#0A84FF', '#7C3AED']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={bubStyles.aiAvatarGradient}
          >
            <Text style={bubStyles.avatar}>🧠</Text>
          </LinearGradient>
        </View>
      )}
      
      {isUser ? (
        <LinearGradient
          colors={['#0A84FF', '#0052D4']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[bubStyles.bubble, bubStyles.userBubble]}
        >
          {msg.image && <Image source={msg.image} style={bubStyles.img} />}
          {msg.imageUri && <Image source={{ uri: msg.imageUri }} style={bubStyles.img} />}
          {msg.content ? <FormattedMessage content={msg.content} isUser={isUser} /> : null}
        </LinearGradient>
      ) : (
        <View style={[bubStyles.bubble, bubStyles.aiBubble]}>
          {msg.image && <Image source={msg.image} style={bubStyles.img} />}
          {msg.imageUri && <Image source={{ uri: msg.imageUri }} style={bubStyles.img} />}
          {msg.content ? <FormattedMessage content={msg.content} isUser={isUser} /> : null}
        </View>
      )}
    </Animated.View>
  );
};
const bubStyles = StyleSheet.create({
  wrap: { 
    flexDirection: 'row', 
    marginVertical: spacing.xs, 
    paddingHorizontal: spacing.md, 
    gap: spacing.sm,
    alignItems: 'flex-end',
  },
  userWrap: { 
    justifyContent: 'flex-end' 
  },
  aiWrap: { 
    justifyContent: 'flex-start' 
  },
  aiAvatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 4,
  },
  aiAvatarGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: { 
    fontSize: 16,
  },
  bubble: { 
    maxWidth: '82%', 
    borderRadius: 20, 
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  userBubble: { 
    borderBottomRightRadius: 4, 
  },
  aiBubble: { 
    backgroundColor: colors.card, 
    borderBottomLeftRadius: 4, 
    borderWidth: 1, 
    borderColor: 'rgba(30, 45, 74, 0.5)',
  },
  img: { 
    width: 220, 
    height: 160, 
    borderRadius: radius.md, 
    marginBottom: spacing.sm,
    resizeMode: 'cover',
  },
  text: { 
    fontSize: 15, 
    lineHeight: 22,
  },
  userText: { 
    color: colors.white,
    fontWeight: '500',
  },
  aiText: { 
    color: 'rgba(255, 255, 255, 0.95)',
  },
  formulaBox: {
    marginVertical: spacing.xs,
    backgroundColor: 'rgba(10, 132, 255, 0.06)',
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(10, 132, 255, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  formulaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  formulaLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primaryLight,
    letterSpacing: 1.2,
  },
  formulaIcon: {
    fontSize: 11,
    opacity: 0.7,
  },
  formulaText: {
    fontSize: 15,
    color: '#58C6FF',
    fontWeight: '700',
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
});

export default function ChatScreen({ route, navigation }) {
  const { imageUri, problem, apiKey, userQuestion } = route.params;
  const { syncAchievements } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingLesson, setSavingLesson] = useState(false);
  const [unlockedAchievement, setUnlockedAchievement] = useState(null);
  const [savedLessonId, setSavedLessonId] = useState(null);
  const flatRef = useRef(null);

  useEffect(() => { startConversation(); }, []);

  const addMsg = (role, content, extra = {}) => {
    const msg = { id: Date.now().toString(), role, content, ...extra };
    setMessages(prev => [...prev, msg]);
    return msg;
  };

  const startConversation = async () => {
    setLoading(true);
    try {
      if (imageUri) {
        addMsg('user', userQuestion || '', { imageUri });
        const reply = await analyzeImage(imageUri, apiKey, userQuestion);
        addMsg('assistant', reply);
      } else {
        addMsg('user', problem);
        const reply = await sendMessage([], problem, apiKey);
        addMsg('assistant', reply);
      }
    } catch (e) {
      if (e.message && (e.message.toLowerCase().includes('quota') || e.message.toLowerCase().includes('429'))) {
        addMsg('assistant', 'Am atins limita de utilizare a API-ului! Te rog revino mai târziu.', { image: require('../assets/virus.png') });
      } else {
        Alert.alert('Eroare AI', e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    addMsg('user', userMsg);
    setLoading(true);
    try {
      const history = messages.map(m => ({ role: m.role, content: m.content || '[imagine]' }));
      const reply = await sendMessage(history, userMsg, apiKey);
      addMsg('assistant', reply);
    } catch (e) {
      if (e.message && (e.message.toLowerCase().includes('quota') || e.message.toLowerCase().includes('429'))) {
        addMsg('assistant', 'Am atins limita de utilizare a API-ului! Te rog revino mai târziu.', { image: require('../assets/virus.png') });
      } else {
        Alert.alert('Eroare', e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateLesson = async () => {
    setSavingLesson(true);
    try {
      const history = messages.map(m => ({ role: m.role, content: m.content || '[imagine]' }));
      const lesson = await generateLesson(history, apiKey);
      const saved = await saveLesson(lesson);
      
      const allLessons = await getLessons();
      const earnedIds = await getEarnedAchievements();
      const newAchievements = checkNewAchievements(allLessons, earnedIds);

      if (newAchievements.length > 0) {
        const newIds = newAchievements.map(a => a.id);
        setSavedLessonId(saved.id);
        setUnlockedAchievement(newAchievements[0]);
        const updatedIds = [...earnedIds, ...newIds];
        await saveEarnedAchievements(updatedIds);       // salvare locală
        syncAchievements(newIds);                       // sincronizare MongoDB (async, nu blochează UI)
      } else {
        Alert.alert('✅ Lecție salvată!', `"${lesson.titlu}" a fost adăugată în Caiet.`, [
          { text: 'Deschide Lecția', onPress: () => navigation.navigate('Lesson', { lessonId: saved.id }) },
          { text: 'OK' },
        ]);
      }
    } catch (e) {
      Alert.alert('Eroare', 'Nu s-a putut genera lecția: ' + e.message);
    } finally {
      setSavingLesson(false);
    }
  };

  const handleCloseAchievement = () => {
    setUnlockedAchievement(null);
    if (savedLessonId) {
      Alert.alert('✅ Lecție salvată!', 'Lecția a fost adăugată în Caiet.', [
        { text: 'Deschide Lecția', onPress: () => navigation.navigate('Lesson', { lessonId: savedLessonId }) },
        { text: 'OK' },
      ]);
    }
  };

  return (
    <LinearGradient colors={['#050A14', '#0D1526']} style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtnContainer}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>🧠 MathMind</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Asistent AI</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            onPress={handleGenerateLesson} 
            disabled={savingLesson || messages.length < 2} 
            style={[
              styles.lessonBtn, 
              (messages.length >= 2 && !savingLesson) ? styles.lessonBtnActive : styles.lessonBtnDisabled
            ]}
          >
            {savingLesson ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={[
                styles.lessonBtnText,
                (messages.length >= 2 && !savingLesson) ? styles.lessonBtnTextActive : styles.lessonBtnTextDisabled
              ]}>📓 Salvează</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <KeyboardAvoidingView style={styles.kav} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
          <FlatList
            ref={flatRef}
            data={messages}
            keyExtractor={m => m.id}
            renderItem={({ item, index }) => <MessageBubble msg={item} index={index} />}
            onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
            contentContainerStyle={{ paddingVertical: spacing.md }}
            ListFooterComponent={loading ? (
              <View style={styles.typingWrap}>
                <View style={bubStyles.aiAvatarContainer}>
                  <LinearGradient
                    colors={['#0A84FF', '#7C3AED']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={bubStyles.aiAvatarGradient}
                  >
                    <Text style={bubStyles.avatar}>🧠</Text>
                  </LinearGradient>
                </View>
                <View style={styles.typingBubble}><TypingIndicator /></View>
              </View>
            ) : null}
          />

          {/* Input bar */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              placeholder="Pune o întrebare..."
              placeholderTextColor="rgba(142, 156, 192, 0.6)"
              value={input}
              onChangeText={setInput}
              multiline
            />
            <TouchableOpacity 
              onPress={handleSend} 
              disabled={loading || !input.trim()} 
              style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
            >
              <LinearGradient 
                colors={(!input.trim() || loading) ? ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.05)'] : ['#0A84FF', '#7C3AED']} 
                style={styles.sendGrad}
              >
                <Text style={[styles.sendIcon, (!input.trim() || loading) && styles.sendIconDisabled]}>↑</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <AchievementModal 
        achievement={unlockedAchievement} 
        onClose={handleCloseAchievement} 
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: spacing.md, 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderColor: 'rgba(30, 45, 74, 0.4)',
    backgroundColor: '#050A14',
  },
  backBtnContainer: { 
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  backText: { 
    color: colors.white, 
    fontWeight: '700',
    fontSize: 16,
    marginTop: -2,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: { 
    fontSize: 16, 
    fontWeight: '800', 
    color: colors.white,
    letterSpacing: 0.5,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  statusText: {
    fontSize: 11,
    color: colors.gray,
    fontWeight: '500',
  },
  lessonBtn: { 
    paddingHorizontal: 12, 
    paddingVertical: 8,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  lessonBtnActive: {
    backgroundColor: 'rgba(10, 132, 255, 0.15)',
    borderColor: 'rgba(10, 132, 255, 0.4)',
  },
  lessonBtnDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  lessonBtnText: { 
    fontWeight: '700', 
    fontSize: 12, 
  },
  lessonBtnTextActive: {
    color: colors.primaryLight,
  },
  lessonBtnTextDisabled: {
    color: 'rgba(255, 255, 255, 0.25)',
  },
  kav: { flex: 1 },
  typingWrap: { 
    flexDirection: 'row', 
    alignItems: 'flex-end', 
    paddingHorizontal: spacing.md, 
    gap: spacing.sm, 
    marginVertical: spacing.xs,
  },
  typingBubble: { 
    backgroundColor: colors.card, 
    borderRadius: 20, 
    borderBottomLeftRadius: 4, 
    borderWidth: 1, 
    borderColor: 'rgba(30, 45, 74, 0.5)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
  },
  inputBar: { 
    flexDirection: 'row', 
    gap: spacing.sm, 
    paddingHorizontal: spacing.md, 
    paddingVertical: 12, 
    borderTopWidth: 1, 
    borderColor: 'rgba(30, 45, 74, 0.4)', 
    backgroundColor: '#050A14', 
    alignItems: 'flex-end',
  },
  input: { 
    flex: 1, 
    backgroundColor: colors.surface, 
    borderRadius: radius.lg, 
    paddingHorizontal: spacing.md, 
    paddingVertical: 10, 
    color: colors.white, 
    fontSize: 15, 
    maxHeight: 120, 
    borderWidth: 1, 
    borderColor: 'rgba(30, 45, 74, 0.6)', 
  },
  sendBtn: { 
    borderRadius: 22, 
    overflow: 'hidden',
    shadowColor: '#0A84FF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  sendBtnDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  sendGrad: { 
    width: 44, 
    height: 44, 
    alignItems: 'center', 
    justifyContent: 'center',
  },
  sendIcon: { 
    color: colors.white, 
    fontSize: 22, 
    fontWeight: '800',
    marginTop: -2,
  },
  sendIconDisabled: {
    color: 'rgba(255, 255, 255, 0.15)',
  },
});
