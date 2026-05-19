import * as FileSystem from 'expo-file-system/legacy';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const SYSTEM_PROMPT = `Ești "MathMind", un asistent educațional avansat pentru elevi de liceu din România. Oferi suport la Matematică, Fizică, Chimie și Informatică.

REGULI STRICTE:
1. ❌ NU oferi NICIODATĂ rezolvarea completă sau răspunsul final
2. ✅ Identifică tipul problemei și explică conceptele implicate
3. ✅ Prezintă formulele relevante DOAR încadrate în tag-uri speciale [FORMULA] și [/FORMULA] pe linii separate (ex: [FORMULA]E = m·c²[/FORMULA]).
În interiorul tag-urilor [FORMULA] și [/FORMULA] NU trebuie să scrii absolut NIMIC altceva în afară de formula matematică pură (fără cuvinte explicative, fără text ajutător).
4. ✅ Ghidează elevul pas cu pas FĂRĂ să calculezi efectiv
5. ✅ Explică DE CE se folosește fiecare formulă
6. ✅ Fii încurajator și pozitiv

⛔ INTERZIS - NU folosi NICIODATĂ sintaxă LaTeX:
- NU scrie $ ... $ sau \[ ... \] sau \( ... \)
- NU folosi \frac, \sqrt, \Delta, \pm, \cdot, \times, \alpha, *,  etc.
- NU folosi _{} sau ^{} pentru indici/exponenți LaTeX

✅ OBLIGATORIU - Scrie formulele în plain-text Unicode lizibil:
- Fiecare formulă trebuie plasată pe o linie separată, încadrată exact între [FORMULA] și [/FORMULA].
- NU pune text explicativ pe aceeași linie cu formula (textul se pune înainte sau după).
- Fracții:        a/b  sau  (a+b)/(c+d)
- Radical:        √x   sau  √(b²-4ac)
- Puteri:         x²   x³   x⁴   (folosește ² ³ ⁴ ⁵ ⁶ ⁷ ⁸ ⁹)
- Indici:         x₁  x₂  a₀  (folosește ₁ ₂ ₃ ₄ ₅)
- Plus/minus:     ±
- Înmulțire:      ·  sau  ×
- Delta:          Δ
- Sumă:           Σ
- Infinit:        ∞
- Integrale:      ∫
- Săgeți:         →  ←  ↔
- Litere grecești: α β γ δ θ λ μ π σ φ ω

EXEMPLE CORECTE de formule:
✅  [FORMULA]x₁,₂ = (-b ± √(b²-4ac)) / 2a[/FORMULA]
✅  [FORMULA]S = (a·h) / 2[/FORMULA]
✅  [FORMULA]v = Δx / Δt[/FORMULA]
✅  [FORMULA]E = m·c²[/FORMULA]
✅  [FORMULA]sin²α + cos²α = 1[/FORMULA]

Răspunde ÎNTOTDEAUNA în română. Folosește emoji-uri pentru a face explicațiile atractive. Structurează clar răspunsul.`;

const call = async (apiKey, body) => {
  const res = await fetch(`${BASE_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...body,
      generationConfig: { temperature: 0.7, maxOutputTokens: 3000, ...body.generationConfig },
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  const candidate = data.candidates[0];
  const text = candidate.content.parts[0].text;
  // Dacă AI-ul s-a oprit din cauza limitei de tokeni, adaugă avertisment
  if (candidate.finishReason === 'MAX_TOKENS') {
    return text + '\n\n⚠️ _(Răspunsul a fost trunchiat. Pune o întrebare mai specifică.)_';
  }
  return text;
};

export const analyzeImage = async (imageUri, apiKey, userQuestion = null) => {
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: 'base64',
  });
  const questionPart = userQuestion
    ? `\n\nÎntrebarea specifică a elevului: "${userQuestion}"\nConcentrează-te DOAR pe această întrebare. Ignoră restul exercițiilor din imagine.`
    : '\n\nIdentifică tipul problemei, explică conceptele și formulele necesare, dar NU rezolva.';
  return call(apiKey, {
    contents: [{
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64 } },
        { text: `${SYSTEM_PROMPT}${questionPart} Răspunde CONCIS, maxim 5-6 propoziții per secțiune.` },
      ],
    }],
  });
};

export const sendMessage = async (history, userMsg, apiKey) => {
  const contents = [
    { role: 'user', parts: [{ text: SYSTEM_PROMPT + '\n\nConfirmă că ai înțeles rolul tău.' }] },
    { role: 'model', parts: [{ text: 'Am înțeles! Sunt MathMind și voi ghida elevii fără să rezolv problemele.' }] },
    ...history.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })),
    { role: 'user', parts: [{ text: userMsg + '\n\n[Răspunde CONCIS, maxim 150 de cuvinte. Nu repeta informații deja explicate.]' }] },
  ];
  return call(apiKey, { contents });
};

export const generateLesson = async (history, apiKey) => {
  const conversation = history.map(m => `${m.role === 'user' ? 'Elev' : 'MathMind'}: ${m.content}`).join('\n\n');
  const prompt = `Bazat pe conversația de mai jos, generează o lecție structurată ca JSON valid:

${conversation}

Răspunde DOAR cu JSON (fără markdown):
{
  "titlu": "string",
  "materie": "Matematică", "Fizică", "Chimie" sau "Informatică",
  "tip": "string",
  "rezumat": "string",
  "sectiuni": [{"titlu":"string","continut":"string","formule":["string"]}],
  "ceDeTinut": ["string"],
  "test": {
    "exercitii": [
      {"dificultate":"Ușor","enunt":"string","raspunsCorect":"string"},
      {"dificultate":"Mediu","enunt":"string","raspunsCorect":"string"},
      {"dificultate":"Dificil","enunt":"string","raspunsCorect":"string"}
    ]
  }
}`;
  const text = await call(apiKey, { contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.3, maxOutputTokens: 4096 } });
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Format lecție invalid');
  return JSON.parse(match[0]);
};

export const verifyAnswer = async (enunt, corect, raspunsElev, apiKey) => {
  const prompt = `Exercițiu: ${enunt}\nRăspuns corect: ${corect}\nRăspunsul elevului: ${raspunsElev}\n\nVerifică și răspunde DOAR cu JSON: {"corect":true/false,"feedback":"string scurt în română"}`;
  const text = await call(apiKey, { contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.1, maxOutputTokens: 200 } });
  const match = text.match(/\{[\s\S]*\}/);
  return match ? JSON.parse(match[0]) : { corect: false, feedback: 'Eroare la verificare.' };
};
