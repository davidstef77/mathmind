import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  mongoSaveLesson,
  mongoGetLessons,
  mongoGetLesson,
  mongoDeleteLesson,
} from '../services/mongoService';

const LESSONS_KEY = 'caiet_lessons';

// --- Sincronizare locală ---
const localSave = async (lessons) =>
  AsyncStorage.setItem(LESSONS_KEY, JSON.stringify(lessons));

const localGet = async () => {
  const data = await AsyncStorage.getItem(LESSONS_KEY);
  return data ? JSON.parse(data) : [];
};

// --- Lecții ---
export const saveLesson = async (lesson) => {
  const newLesson = { ...lesson, id: Date.now().toString(), savedAt: new Date().toISOString() };
  try {
    // Salvează în MongoDB
    const saved = await mongoSaveLesson(newLesson);
    // Sincronizează și local (offline cache)
    const local = await localGet();
    await localSave([saved, ...local.filter(l => l.id !== saved.id)]);
    return saved;
  } catch {
    // Fallback: salvează doar local dacă backend-ul nu e disponibil
    console.warn('[storage] Backend indisponibil, salvare locală.');
    const local = await localGet();
    await localSave([newLesson, ...local]);
    return newLesson;
  }
};

export const getLessons = async () => {
  try {
    const lessons = await mongoGetLessons();
    await localSave(lessons); // actualizează cache-ul local
    return lessons;
  } catch {
    console.warn('[storage] Backend indisponibil, date locale.');
    return localGet();
  }
};

export const getLesson = async (id) => {
  try {
    return await mongoGetLesson(id);
  } catch {
    const lessons = await localGet();
    return lessons.find(l => l.id === id);
  }
};

export const deleteLesson = async (id) => {
  try {
    await mongoDeleteLesson(id);
  } catch {
    console.warn('[storage] Ștergere locală (backend indisponibil).');
  }
  const lessons = await localGet();
  await localSave(lessons.filter(l => l.id !== id));
};

const DEFAULT_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

export const getApiKey = async () => {
  const stored = await AsyncStorage.getItem('gemini_api_key');
  return stored || DEFAULT_API_KEY;
};
export const saveApiKey = async (key) => AsyncStorage.setItem('gemini_api_key', key);

// --- Realizări ---
const ACH_KEY = 'earned_achievements';

export const getEarnedAchievements = async () => {
  const data = await AsyncStorage.getItem(ACH_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveEarnedAchievements = async (ids) => {
  await AsyncStorage.setItem(ACH_KEY, JSON.stringify(ids));
};
