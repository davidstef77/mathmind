import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal,
  TextInput, Animated, Alert, Platform, Image, KeyboardAvoidingView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getApiKey } from '../utils/storage';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../theme';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [textModal, setTextModal] = useState(false);
  const [problemText, setProblemText] = useState('');
  const [apiKey, setApiKey] = useState('');
  // Modal pentru întrebare după foto
  const [pendingImage, setPendingImage] = useState(null);
  const [questionModal, setQuestionModal] = useState(false);
  const [imageQuestion, setImageQuestion] = useState('');
  const cameraRef = useRef(null);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const modalAnim = useRef(new Animated.Value(400)).current;
  const topBarAnim = useRef(new Animated.Value(0)).current;
  const questionModalAnim = useRef(new Animated.Value(400)).current;

  useEffect(() => {
    getApiKey().then(k => { if (!k) navigation.replace('Setup'); else setApiKey(k); });

    // Pulse loop for camera button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    // Top bar fade in
    Animated.timing(topBarAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const openModal = () => {
    setTextModal(true);
    Animated.spring(modalAnim, { toValue: 0, useNativeDriver: true, tension: 80 }).start();
  };

  const closeModal = () => {
    Animated.timing(modalAnim, { toValue: 400, duration: 250, useNativeDriver: true }).start(() => setTextModal(false));
  };

  const takePhoto = async () => {
    if (!permission?.granted) { await requestPermission(); return; }
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      setPendingImage(photo.uri);
      openQuestionModal();
    } catch (e) {
      Alert.alert('Eroare', 'Nu s-a putut face poza.');
    }
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permisiune necesară', 'Acordă acces la galerie.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,   // ✂️ Crop nativ iOS/Android
    });
    if (!result.canceled) {
      setPendingImage(result.assets[0].uri);
      openQuestionModal();
    }
  };

  const openQuestionModal = () => {
    setQuestionModal(true);
    Animated.spring(questionModalAnim, { toValue: 0, useNativeDriver: true, tension: 80 }).start();
  };

  const closeQuestionModal = () => {
    Animated.timing(questionModalAnim, { toValue: 400, duration: 250, useNativeDriver: true })
      .start(() => { setQuestionModal(false); setImageQuestion(''); setPendingImage(null); });
  };

  const submitImageQuestion = () => {
    if (!pendingImage) return;
    const q = imageQuestion.trim() || null;
    closeQuestionModal();
    setTimeout(() => navigation.navigate('Chat', { imageUri: pendingImage, userQuestion: q, apiKey }), 300);
    setImageQuestion('');
  };

  const submitText = () => {
    if (!problemText.trim()) return;
    closeModal();
    setTimeout(() => navigation.navigate('Chat', { problem: problemText, apiKey }), 300);
    setProblemText('');
  };

  if (!permission) return <View style={styles.root} />;

  return (
    <View style={styles.root}>
      {/* Camera */}
      {permission.granted ? (
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.noCamera]}>
          <Text style={styles.noCamText}>📷</Text>
          <Text style={styles.noCamLabel}>Camera necesită permisiune</Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Acordă permisiune</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Dark gradient overlays */}
      <LinearGradient colors={['rgba(5,10,20,0.85)', 'transparent']} style={styles.topGrad} />
      <LinearGradient colors={['transparent', 'rgba(5,10,20,0.95)']} style={styles.botGrad} />

      {/* Top bar */}
      <Animated.View style={[styles.topBar, { opacity: topBarAnim }]}>
        <SafeAreaView edges={['top']}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.appName}>🧠 MathMind</Text>
              <Text style={styles.appSub}>AI Tutor</Text>
            </View>
            <TouchableOpacity style={styles.caietBtn} onPress={() => navigation.navigate('Caiet')}>
              <Text style={styles.caietIcon}>📓</Text>
              <Text style={styles.caietLabel}>Caiet</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.profileBtn}>
              <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.profileGrad}>
                <Text style={styles.profileInitials}>
                  {user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '👤'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>

      {/* Bottom controls */}
      <View style={styles.bottomPanel}>
        <View style={styles.hint}>
          <Text style={styles.hintText}>Fotografiază o problemă sau introdu textul</Text>
        </View>
        <View style={styles.controls}>
          {/* Gallery button */}
          <TouchableOpacity style={styles.sideBtn} onPress={pickFromGallery}>
            <View style={styles.sideBtnInner}>
              <Text style={styles.sideBtnIcon}>🖼️</Text>
            </View>
            <Text style={styles.sideBtnLabel}>Galerie</Text>
          </TouchableOpacity>

          {/* Camera capture button */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity onPress={takePhoto} activeOpacity={0.8}>
              <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.captureBtn}>
                <View style={styles.captureInner} />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Text input button */}
          <TouchableOpacity style={styles.sideBtn} onPress={openModal}>
            <View style={styles.sideBtnInner}>
              <Text style={styles.sideBtnIcon}>✏️</Text>
            </View>
            <Text style={styles.sideBtnLabel}>Text</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal întrebare după foto */}
      <Modal visible={questionModal} transparent animationType="none" onRequestClose={closeQuestionModal}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeQuestionModal}>
            <Animated.View style={[styles.modalSheet, { transform: [{ translateY: questionModalAnim }] }]}>
              <TouchableOpacity activeOpacity={1}>
                <View style={styles.modalHandle} />
                <Text style={styles.modalTitle}>📷 Imaginea ta</Text>
                <Text style={styles.modalSub}>Ai o întrebare specifică? Lasă gol pentru analiză generală.</Text>
                {pendingImage && (
                  <Image source={{ uri: pendingImage }} style={styles.imagePreview} resizeMode="cover" />
                )}
                <TextInput
                  style={styles.modalInput}
                  placeholder="Ex: Cum rezolv exercițiul 3? Ce formulă folosesc?"
                  placeholderTextColor={colors.gray}
                  value={imageQuestion}
                  onChangeText={setImageQuestion}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  autoFocus
                />
                <View style={styles.modalBtns}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={closeQuestionModal}>
                    <Text style={styles.cancelText}>Anulează</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.submitBtn} onPress={submitImageQuestion}>
                    <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.submitGrad}>
                      <Text style={styles.submitText}>Analizează →</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </Modal>

      {/* Text input modal */}
      <Modal visible={textModal} transparent animationType="none" onRequestClose={closeModal}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeModal}>
            <Animated.View
              style={[styles.modalSheet, { transform: [{ translateY: modalAnim }] }]}
            >
              <TouchableOpacity activeOpacity={1}>
                <View style={styles.modalHandle} />
                <Text style={styles.modalTitle}>✏️ Scrie problema</Text>
                <Text style={styles.modalSub}>Introdu problema de matematică sau fizică</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Ex: Rezolvă ecuația x² - 5x + 6 = 0"
                  placeholderTextColor={colors.gray}
                  value={problemText}
                  onChangeText={setProblemText}
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                  autoFocus
                />
                <View style={styles.modalBtns}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={closeModal}>
                    <Text style={styles.cancelText}>Anulează</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.submitBtn} onPress={submitText}>
                    <LinearGradient colors={['#0A84FF', '#0060C7']} style={styles.submitGrad}>
                      <Text style={styles.submitText}>Analizează →</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  noCamera: { backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  noCamText: { fontSize: 64 },
  noCamLabel: { color: colors.gray, fontSize: 16, marginTop: spacing.sm },
  permBtn: { marginTop: spacing.md, backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: radius.full },
  permBtnText: { color: colors.white, fontWeight: '700' },
  topGrad: { position: 'absolute', top: 0, left: 0, right: 0, height: 180 },
  botGrad: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 260 },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  appName: { color: colors.white, fontSize: 22, fontWeight: '800' },
  appSub: { color: colors.gray, fontSize: 12 },
  caietBtn: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.lg, padding: spacing.sm, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  caietIcon: { fontSize: 22 },
  caietLabel: { color: colors.white, fontSize: 11, fontWeight: '600' },
  profileBtn: { borderRadius: radius.full, overflow: 'hidden' },
  profileGrad: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  profileInitials: { color: colors.white, fontWeight: '900', fontSize: 15 },
  bottomPanel: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: Platform.OS === 'ios' ? 40 : 24, paddingTop: spacing.lg },
  hint: { alignItems: 'center', marginBottom: spacing.lg },
  hintText: { color: 'rgba(255,255,255,0.6)', fontSize: 13 },
  controls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 32 },
  sideBtn: { alignItems: 'center', gap: spacing.xs },
  sideBtnInner: { width: 58, height: 58, borderRadius: radius.full, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  sideBtnIcon: { fontSize: 24 },
  sideBtnLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  captureBtn: { width: 80, height: 80, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  captureInner: { width: 68, height: 68, borderRadius: radius.full, backgroundColor: 'rgba(255,255,255,0.95)' },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalSheet: { backgroundColor: colors.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: spacing.lg, borderTopWidth: 1, borderColor: colors.border },
  modalHandle: { width: 40, height: 4, backgroundColor: colors.grayDark, borderRadius: 2, alignSelf: 'center', marginBottom: spacing.lg },
  modalTitle: { fontSize: 22, fontWeight: '800', color: colors.white, marginBottom: spacing.xs },
  modalSub: { fontSize: 14, color: colors.gray, marginBottom: spacing.md },
  modalInput: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, color: colors.white, fontSize: 15, borderWidth: 1, borderColor: colors.border, minHeight: 80, marginBottom: spacing.md },
  imagePreview: { width: '100%', height: 160, borderRadius: radius.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  modalBtns: { flexDirection: 'row', gap: spacing.sm },
  cancelBtn: { flex: 1, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  cancelText: { color: colors.gray, fontWeight: '600' },
  submitBtn: { flex: 2, borderRadius: radius.md, overflow: 'hidden' },
  submitGrad: { padding: spacing.md, alignItems: 'center' },
  submitText: { color: colors.white, fontWeight: '700', fontSize: 16 },
});
