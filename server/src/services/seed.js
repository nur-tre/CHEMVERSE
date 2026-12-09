import bcrypt from 'bcryptjs';
import { User, Course, Topic, Quiz, Question, Achievement } from '../models/index.js';
import { env } from '../config/env.js';

const ACHIEVEMENTS = [
  { key: 'first-step', title: 'First Step', description: 'Complete your first topic', icon: 'Sparkles', xp: 20 },
  { key: 'quiz-rookie', title: 'Quiz Rookie', description: 'Finish your first quiz', icon: 'Target', xp: 25 },
  { key: 'sharp-mind', title: 'Sharp Mind', description: 'Score 80% or higher', icon: 'Brain', xp: 40 },
  { key: 'streak-3', title: 'Three in a Row', description: 'Study 3 days in a row', icon: 'Flame', xp: 50 },
  { key: 'lab-explorer', title: 'Lab Explorer', description: 'Open the 3D laboratory', icon: 'Atom', xp: 30 },
  { key: 'curious', title: 'Curious Chemist', description: 'Ask the AI tutor 5 questions', icon: 'MessageCircle', xp: 35 },
];

const COURSES = [
  {
    title: 'Atomic Structure', slug: 'atomic-structure', category: 'Atomic structure', icon: 'Atom', color: 'emerald', level: 'beginner', featured: true,
    topics: [
      { title: 'Atoms and Elements', slug: 'atoms-and-elements', simple: 'Everything around you is made of tiny particles called atoms. Think of atoms as the smallest Lego bricks of the universe.', detailed: 'An atom has a central nucleus made of protons and neutrons, with electrons moving around it in regions called shells. The number of protons determines which element it is — hydrogen has 1 proton, carbon has 6.', examples: ['Water is made of hydrogen and oxygen atoms', 'A diamond is pure carbon atoms arranged in a strong lattice'], formulas: ['Atomic number = number of protons', 'Mass number = protons + neutrons'], model: 'atom', modelData: { nucleus: 'proton + neutron', shells: [2, 8, 8] } },
      { title: 'Electron Shells', slug: 'electron-shells', simple: 'Electrons live in layers around the nucleus, like people sitting in rows at a stadium. The first row holds 2, the next holds 8.', detailed: 'Electrons fill the lowest energy shell first. Shell capacities follow 2n²: first shell 2, second 8, third 18. The outer shell determines how an atom reacts with others.', examples: ['Sodium has 1 outer electron, so it reacts easily', 'Neon has a full outer shell, so it is stable'], formulas: ['Shell capacity = 2n²'], model: 'atom', modelData: { shells: [2, 8, 1], element: 'Na' } },
    ],
  },
  {
    title: 'Periodic Table', slug: 'periodic-table', category: 'Periodic table', icon: 'Table2', color: 'teal', level: 'beginner', featured: true,
    topics: [
      { title: 'Reading the Periodic Table', slug: 'reading-periodic-table', simple: 'The periodic table is a map of all known elements. Each box tells you the element’s name, symbol and atomic number.', detailed: 'Rows are called periods and columns are groups. Elements in the same group behave similarly because they have the same number of outer electrons.', examples: ['Group 1 metals react strongly with water', 'Group 18 noble gases rarely react'], formulas: ['Groups = columns', 'Periods = rows'], model: 'none' },
      { title: 'Metals, Non-metals, Metalloids', slug: 'metals-nonmetals', simple: 'Metals are shiny and conduct electricity. Non-metals usually do not. Metalloids sit in between.', detailed: 'Metals lose electrons to form positive ions; non-metals gain electrons to form negative ions. This difference explains most chemical reactions.', examples: ['Copper wires conduct electricity', 'Sulfur is a brittle non-metal'], formulas: [], model: 'none' },
    ],
  },
  {
    title: 'Chemical Bonds', slug: 'chemical-bonds', category: 'Chemical bonds', icon: 'Link2', color: 'green', level: 'beginner',
    topics: [
      { title: 'Ionic and Covalent Bonds', slug: 'ionic-covalent', simple: 'Atoms bond by sharing or trading electrons. Trading makes ionic bonds; sharing makes covalent bonds.', detailed: 'Ionic bonds form between a metal and a non-metal through electron transfer, creating oppositely charged ions that attract. Covalent bonds form when two non-metals share electron pairs.', examples: ['Salt (NaCl) is ionic', 'Water (H₂O) is covalent'], formulas: ['NaCl = Na⁺ + Cl⁻'], model: 'molecule', modelData: { structure: 'NaCl lattice' } },
    ],
  },
  {
    title: 'Chemical Reactions', slug: 'chemical-reactions', category: 'Chemical reactions', icon: 'FlaskConical', color: 'lime', level: 'intermediate', featured: true,
    topics: [
      { title: 'What is a Reaction?', slug: 'what-is-reaction', simple: 'A chemical reaction is when substances change into new substances — like iron slowly turning into rust.', detailed: 'Reactants are the starting substances; products are what form. Bonds break and new bonds form, but atoms are never created or destroyed.', examples: ['Burning wood', 'Baking bread', 'Rusting iron'], formulas: ['Reactants → Products'], model: 'none' },
      { title: 'Balancing Equations', slug: 'balancing-equations', simple: 'Balancing means making sure both sides of an equation have the same number of each atom — like keeping score fair.', detailed: 'Add coefficients in front of formulas until atom counts match. Never change the small subscript numbers inside a formula.', examples: ['H₂ + O₂ → H₂O becomes 2H₂ + O₂ → 2H₂O'], formulas: ['2H₂ + O₂ → 2H₂O'], model: 'none' },
    ],
  },
  {
    title: 'Acids and Bases', slug: 'acids-bases', category: 'Acids and bases', icon: 'Droplets', color: 'cyan', level: 'intermediate',
    topics: [
      { title: 'The pH Scale', slug: 'ph-scale', simple: 'pH tells us how acidic or basic something is. Lemon juice is acidic, soap is basic, pure water is in the middle.', detailed: 'The pH scale runs 0–14. Below 7 is acidic, 7 is neutral, above 7 is basic (alkaline). Each step changes acidity by 10 times.', examples: ['Vinegar pH ≈ 3', 'Blood pH ≈ 7.4'], formulas: ['pH = −log[H⁺]'], model: 'none' },
    ],
  },
  {
    title: 'Organic Chemistry', slug: 'organic-chemistry', category: 'Organic chemistry', icon: 'Network', color: 'amber', level: 'advanced',
    topics: [
      { title: 'Carbon and Its Compounds', slug: 'carbon-compounds', simple: 'Organic chemistry is the chemistry of carbon — the element that builds living things.', detailed: 'Carbon can form four bonds, allowing long chains and rings. Hydrocarbons contain only carbon and hydrogen; functional groups give molecules their behavior.', examples: ['Methane CH₄', 'Ethanol C₂H₅OH'], formulas: ['CH₄', 'C₂H₅OH'], model: 'molecule', modelData: { structure: 'CH4 tetrahedron' } },
    ],
  },
  {
    title: 'Inorganic Chemistry', slug: 'inorganic-chemistry', category: 'Inorganic chemistry', icon: 'Gem', color: 'indigo', level: 'intermediate',
    topics: [
      { title: 'Salts and Crystal Structures', slug: 'salts-crystals', simple: 'Salts are made of positive and negative ions stacked in neat repeating patterns — tiny 3D grids.', detailed: 'Ionic compounds form crystal lattices because opposite charges attract in all directions. This gives salts high melting points and brittleness.', examples: ['Table salt', 'Calcium carbonate in marble'], formulas: ['NaCl', 'CaCO₃'], model: 'molecule', modelData: { structure: 'ionic lattice' } },
    ],
  },
  {
    title: 'Molecules', slug: 'molecules', category: 'Molecules', icon: 'Boxes', color: 'violet', level: 'beginner',
    topics: [
      { title: 'How Atoms Make Molecules', slug: 'how-molecules-form', simple: 'A molecule is a group of atoms stuck together — like a small team working as one unit.', detailed: 'Molecules form when atoms share electrons through covalent bonds. Their shape determines how they behave and interact with other molecules.', examples: ['O₂ is two oxygen atoms', 'H₂O is two hydrogen atoms and one oxygen'], formulas: ['H₂O', 'CO₂', 'O₂'], model: 'molecule', modelData: { structure: 'H2O bent' } },
    ],
  },
  {
    title: 'Chemical Equations', slug: 'chemical-equations', category: 'Chemical equations', icon: 'Sigma', color: 'rose', level: 'intermediate',
    topics: [
      { title: 'Writing Equations', slug: 'writing-equations', simple: 'A chemical equation is a sentence made of formulas that says what reacts and what is made.', detailed: 'Use the correct formulas, add coefficients to balance atoms, and include state symbols (s, l, g, aq) when useful.', examples: ['2H₂(g) + O₂(g) → 2H₂O(l)'], formulas: ['2H₂ + O₂ → 2H₂O'], model: 'none' },
    ],
  },
  {
    title: 'Solutions and Mixtures', slug: 'solutions-mixtures', category: 'Solutions and mixtures', icon: 'Beaker', color: 'sky', level: 'beginner',
    topics: [
      { title: 'Dissolving and Concentration', slug: 'dissolving', simple: 'When sugar disappears in tea, it has not vanished — its molecules spread out evenly. That is a solution.', detailed: 'A solute dissolves in a solvent. Concentration describes how much solute is dissolved in a given amount of solvent.', examples: ['Salt water', 'Sugar in tea', 'Air is a gas solution'], formulas: ['Concentration = mass of solute / volume of solution'], model: 'none' },
    ],
  },
];

const QUIZ_TITLES = {
  'atomic-structure': { uz: 'Atom tuzilishi testi', ru: 'Тест по строению атома' },
  'chemical-reactions': { uz: 'Kimyoviy reaksiyalar testi', ru: 'Тест по химическим реакциям' },
  'acids-bases': { uz: 'Kislotalar va asoslar testi', ru: 'Тест по кислотам и основаниям' },
};

const QUIZ_BANK = {
  'atomic-structure': [
    {
      question: 'What is the center of an atom called?', options: ['Electron cloud', 'Nucleus', 'Shell', 'Molecule'], correctIndex: 1, explanation: 'The nucleus contains protons and neutrons.',
      i18n: {
        uz: { question: 'Atomning markazi nima deb ataladi?', options: ['Elektron buluti', 'Yadro', 'Qavat', 'Molekula'], explanation: 'Yadro proton va neytronlardan tashkil topgan.' },
        ru: { question: 'Как называется центр атома?', options: ['Электронное облако', 'Ядро', 'Оболочка', 'Молекула'], explanation: 'Ядро состоит из протонов и нейтронов.' },
      },
    },
    {
      question: 'The number of protons determines the element.', options: ['True', 'False'], correctIndex: 0, explanation: 'Atomic number = number of protons.', type: 'truefalse',
      i18n: {
        uz: { question: 'Protonlar soni elementni belgilaydi.', options: ['Toʻgʻri', 'Notoʻgʻri'], explanation: 'Atom raqami = protonlar soni.' },
        ru: { question: 'Число протонов определяет элемент.', options: ['Верно', 'Неверно'], explanation: 'Атомный номер = число протонов.' },
      },
    },
    {
      question: 'How many electrons fit in the first shell?', options: ['2', '8', '18', '32'], correctIndex: 0, explanation: 'First shell capacity = 2n² = 2.',
      i18n: {
        uz: { question: 'Birinchi qavatda nechta elektron joylashadi?', options: ['2', '8', '18', '32'], explanation: 'Birinchi qavat sigʻimi = 2n² = 2.' },
        ru: { question: 'Сколько электронов помещается в первой оболочке?', options: ['2', '8', '18', '32'], explanation: 'Вместимость первой оболочки = 2n² = 2.' },
      },
    },
    {
      question: 'Which particle has a negative charge?', options: ['Proton', 'Neutron', 'Electron', 'Nucleus'], correctIndex: 2, explanation: 'Electrons carry a negative charge.',
      i18n: {
        uz: { question: 'Qaysi zarracha manfiy zaryadga ega?', options: ['Proton', 'Neytron', 'Elektron', 'Yadro'], explanation: 'Elektron manfiy zaryadga ega.' },
        ru: { question: 'Какая частица имеет отрицательный заряд?', options: ['Протон', 'Нейтрон', 'Электрон', 'Ядро'], explanation: 'Электрон имеет отрицательный заряд.' },
      },
    },
  ],
  'chemical-reactions': [
    {
      question: 'What are the starting substances in a reaction called?', options: ['Products', 'Reactants', 'Catalysts', 'Solvents'], correctIndex: 1, explanation: 'Reactants start; products form.',
      i18n: {
        uz: { question: "Reaksiyadagi boshlangʻich moddalar nima deb ataladi?", options: ['Mahsulotlar', 'Reagentlar', 'Katalizatorlar', 'Erituvchilar'], explanation: "Reagentlar boshlanadi, mahsulotlar hosil boʻladi." },
        ru: { question: 'Как называются исходные вещества в реакции?', options: ['Продукты', 'Реагенты', 'Катализаторы', 'Растворители'], explanation: 'Реагенты вступают в реакцию, продукты образуются.' },
      },
    },
    {
      question: 'Atoms are destroyed during a chemical reaction.', options: ['True', 'False'], correctIndex: 1, explanation: 'Atoms are rearranged, never destroyed.', type: 'truefalse',
      i18n: {
        uz: { question: "Kimyoviy reaksiyada atomlar yoʻq boʻladi.", options: ['Toʻgʻri', 'Notoʻgʻri'], explanation: "Atomlar qayta tartiblanadi, yoʻq boʻlmaydi." },
        ru: { question: 'Атомы уничтожаются во время химической реакции.', options: ['Верно', 'Неверно'], explanation: 'Атомы перегруппируются, но не уничтожаются.' },
      },
    },
    {
      question: 'Balance: H₂ + O₂ → H₂O. What coefficient goes before H₂O?', options: ['1', '2', '3', '4'], correctIndex: 1, explanation: '2H₂ + O₂ → 2H₂O.',
      i18n: {
        uz: { question: "Muvozanatlang: H₂ + O₂ → H₂O. H₂O oldidagi koeffitsiyent qancha?", options: ['1', '2', '3', '4'], explanation: '2H₂ + O₂ → 2H₂O.' },
        ru: { question: 'Сбалансируйте: H₂ + O₂ → H₂O. Какой коэффициент перед H₂O?', options: ['1', '2', '3', '4'], explanation: '2H₂ + O₂ → 2H₂O.' },
      },
    },
  ],
  'acids-bases': [
    {
      question: 'What is the pH of pure water?', options: ['0', '5', '7', '14'], correctIndex: 2, explanation: 'Neutral water has pH 7.',
      i18n: {
        uz: { question: 'Sof suvning pH qiymati qancha?', options: ['0', '5', '7', '14'], explanation: 'Neytral suvning pH i 7.' },
        ru: { question: 'Каков pH чистой воды?', options: ['0', '5', '7', '14'], explanation: 'Нейтральная вода имеет pH 7.' },
      },
    },
    {
      question: 'Lemon juice is acidic.', options: ['True', 'False'], correctIndex: 0, explanation: 'Lemon juice has pH around 2–3.', type: 'truefalse',
      i18n: {
        uz: { question: 'Limon sharbati kislotali.', options: ['Toʻgʻri', 'Notoʻgʻri'], explanation: 'Limon sharbatining pH i taxminan 2–3.' },
        ru: { question: 'Лимонный сок кислый.', options: ['Верно', 'Неверно'], explanation: 'pH лимонного сока около 2–3.' },
      },
    },
  ],
};

export const seed = async () => {
  const admin = await User.findOne({ email: env.adminEmail });
  if (!admin) {
    await User.create({ fullName: 'CHEMVERSE Admin', email: env.adminEmail, password: await bcrypt.hash(env.adminPassword, 12), role: 'admin', emailVerified: true, phoneVerified: true });
    console.log('[CHEMVERSE] Admin created');
  }
  for (const a of ACHIEVEMENTS) await Achievement.findOneAndUpdate({ key: a.key }, { $setOnInsert: a }, { upsert: true });

  for (const [i, c] of COURSES.entries()) {
    const course = await Course.findOneAndUpdate({ slug: c.slug }, { $setOnInsert: { ...c, topics: undefined, order: i } }, { upsert: true, new: true });
    for (const [j, t] of c.topics.entries()) {
      await Topic.findOneAndUpdate({ slug: t.slug }, {
        $setOnInsert: {
          course: course._id, title: t.title, slug: t.slug, order: j,
          summary: t.simple.slice(0, 140), simpleExplanation: t.simple, detailedExplanation: t.detailed,
          realLifeExamples: t.examples, formulas: t.formulas,
          modelType: t.model || 'none', modelData: t.modelData || {},
          demonstration: t.detailed.slice(0, 200),
        },
      }, { upsert: true });
    }
    if (QUIZ_BANK[c.slug]) {
      const quiz = await Quiz.findOneAndUpdate({ title: `${c.title} Check`, course: course._id }, { $set: { timeLimit: 600, i18n: QUIZ_TITLES[c.slug] || {} }, $setOnInsert: { title: `${c.title} Check`, course: course._id, difficulty: 'easy' } }, { upsert: true, new: true });
      for (const q of QUIZ_BANK[c.slug]) {
        const exists = await Question.findOne({ quiz: quiz._id, question: q.question });
        if (exists) await Question.updateOne({ _id: exists._id }, { $set: { i18n: q.i18n || {} } });
        else await Question.create({ quiz: quiz._id, type: q.type || 'mcq', question: q.question, options: q.options, correctIndex: q.correctIndex, explanation: q.explanation, points: 10, i18n: q.i18n || {} });
      }
    }
  }
  console.log('[CHEMVERSE] Content seeded');
};
