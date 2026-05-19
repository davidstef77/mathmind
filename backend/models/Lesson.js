const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  titlu: { type: String, required: true },
  materie: { type: String, enum: ['Matematică', 'Fizică', 'Chimie', 'Informatică'], default: 'Matematică' },
  tip: String,
  rezumat: String,
  sectiuni: [
    {
      titlu: String,
      continut: String,
      formule: [String],
    },
  ],
  ceDeTinut: [String],
  test: {
    exercitii: [
      {
        dificultate: { type: String, enum: ['Ușor', 'Mediu', 'Dificil'] },
        enunt: String,
        raspunsCorect: String,
      },
    ],
  },
  savedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Lesson', LessonSchema);
