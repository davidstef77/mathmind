// Definiția tuturor realizărilor disponibile
// b = Matematică (banane), p = Informatică (pinguini), c = Chimie (slime-uri), f = Fizică (extratereștri)

export const ACHIEVEMENTS = {
  'Matematică': [
    {
      id: 'mat_5',
      materie: 'Matematică',
      threshold: 5,
      title: 'Banana Rookie 🍌',
      description: 'Ai salvat 5 lecții de Matematică! Prima banană e pentru tine!',
      image: require('../assets/b1.png'),
      emoji: '🍌',
    },
    {
      id: 'mat_10',
      materie: 'Matematică',
      threshold: 10,
      title: 'Banana Master 🍌🍌',
      description: '10 lecții de Matematică! Ești un maestru al bananelor matematice!',
      image: require('../assets/b2.png'),
      emoji: '🍌',
    },
    {
      id: 'mat_20',
      materie: 'Matematică',
      threshold: 20,
      title: 'Banana Legend 👑🍌',
      description: '20 lecții de Matematică! Ești legendă — matematica e bananele tale!',
      image: require('../assets/b3.png'),
      emoji: '👑',
    },
  ],
  'Informatică': [
    {
      id: 'info_5',
      materie: 'Informatică',
      threshold: 5,
      title: 'Pinguin Debugger 🐧',
      description: '5 lecții de Informatică! Un pinguin mândru de tine!',
      image: require('../assets/p1.png'),
      emoji: '🐧',
    },
    {
      id: 'info_10',
      materie: 'Informatică',
      threshold: 10,
      title: 'Pinguin Hacker 🐧💻',
      description: '10 lecții! Pinguinii îți dau acces la serverul lor secret!',
      image: require('../assets/p2.png'),
      emoji: '💻',
    },
    {
      id: 'info_20',
      materie: 'Informatică',
      threshold: 20,
      title: 'Pinguin Overlord 🐧👑',
      description: '20 lecții de Info! Ești conducătorul suprem al pinguinilor programatori!',
      image: require('../assets/p3.png'),
      emoji: '👑',
    },
  ],
  'Chimie': [
    {
      id: 'chim_5',
      materie: 'Chimie',
      threshold: 5,
      title: 'Slime Apprentice 🟢',
      description: '5 lecții de Chimie! Primul tău slime a ieșit perfect!',
      image: require('../assets/c1.png'),
      emoji: '🧪',
    },
    {
      id: 'chim_10',
      materie: 'Chimie',
      threshold: 10,
      title: 'Slime Scientist 🔬',
      description: '10 lecții! Slime-ul tău e acum radioactiv (în mod pozitiv)!',
      image: require('../assets/c2.png'),
      emoji: '🔬',
    },
    {
      id: 'chim_20',
      materie: 'Chimie',
      threshold: 20,
      title: 'Slime God ☣️👑',
      description: '20 lecții de Chimie! Ai creat cel mai epic slime din univers!',
      image: require('../assets/c3.png'),
      emoji: '☣️',
    },
  ],
  'Fizică': [
    {
      id: 'fiz_5',
      materie: 'Fizică',
      threshold: 5,
      title: 'Alien Rookie 👽',
      description: '5 lecții de Fizică! Un extraterestru a observat progresul tău!',
      image: require('../assets/f1.png'),
      emoji: '👽',
    },
    {
      id: 'fiz_10',
      materie: 'Fizică',
      threshold: 10,
      title: 'Alien Engineer 🛸',
      description: '10 lecții! Extraterestrii te-au invitat să le repari nava!',
      image: require('../assets/f2.png'),
      emoji: '🛸',
    },
    {
      id: 'fiz_20',
      materie: 'Fizică',
      threshold: 20,
      title: 'Alien Overlord 👾👑',
      description: '20 lecții de Fizică! Conduci o flotă intergalactică de savanți!',
      image: require('../assets/f3.png'),
      emoji: '👾',
    },
  ],
};

// Returnează toate realizările ca array flat
export const ALL_ACHIEVEMENTS = Object.values(ACHIEVEMENTS).flat();

// Verifică ce realizări noi ar trebui deblocate
// lessons = array de lecții, existingIds = array de id-uri deja câștigate
export const checkNewAchievements = (lessons, existingIds = []) => {
  const newlyEarned = [];
  const subjects = ['Matematică', 'Informatică', 'Chimie', 'Fizică'];

  subjects.forEach(subject => {
    const count = lessons.filter(l => l.materie === subject).length;
    const subjectAchievements = ACHIEVEMENTS[subject] || [];

    subjectAchievements.forEach(ach => {
      if (count >= ach.threshold && !existingIds.includes(ach.id)) {
        newlyEarned.push(ach);
      }
    });
  });

  return newlyEarned;
};
