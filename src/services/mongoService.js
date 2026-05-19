// URL-ul backend-ului — schimbă IP-ul cu IP-ul mașinii tale când testezi pe telefon
// Exemplu Android emulator: http://10.0.2.2:3001
// Exemplu dispozitiv fizic: http://192.168.x.x:3001
const BACKEND_URL = 'http://192.168.0.156:5000';

const api = async (path, options = {}) => {
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Eroare server');
    return data;
  } catch (err) {
    console.warn('[mongoService] Eroare:', err.message);
    throw err;
  }
};

export const mongoSaveLesson = (lesson) =>
  api('/api/lessons', { method: 'POST', body: JSON.stringify(lesson) });

export const mongoGetLessons = () => api('/api/lessons');

export const mongoGetLesson = (id) => api(`/api/lessons/${id}`);

export const mongoDeleteLesson = (id) =>
  api(`/api/lessons/${id}`, { method: 'DELETE' });

export const checkBackendHealth = () => api('/api/health');
