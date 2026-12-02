export const UI_LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'uz', label: 'Oʻzbekcha', flag: '🇺🇿' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
];

const en = {
  dashboard: 'Dashboard', chunmai: 'ChunmadimAI', camera: 'AI Camera', voice: 'AI Voice', academy: 'Language Academy',
  grammar: 'Grammar Checker', speaking: 'Speaking Practice', pronunciation: 'Pronunciation Coach', vocabulary: 'Vocabulary Trainer',
  quiz: 'AI Quiz Generator', homework: 'Homework Manager', planner: 'Study Planner', library: 'Digital Library',
  notes: 'Personal Notes', progress: 'Learning Progress', profile: 'Profile', notifications: 'Notifications',
  admin: 'Admin Panel', logout: 'Log in', signOut: 'Log out', login: 'Log in', register: 'Sign up',
  welcome: 'Welcome back', goodDay: 'Your learning space', overview: 'Overview', recent: 'Recent activity',
  send: 'Send', generate: 'Generate', save: 'Save', delete: 'Delete', cancel: 'Cancel', edit: 'Edit',
  loading: 'Loading...', noData: 'Nothing here yet', search: 'Search', all: 'All', today: 'Today',
  subjects: 'Subjects', level: 'Level', topic: 'Topic', submit: 'Submit', result: 'Result', history: 'History',
  start: 'Start', continue: 'Continue', viewAll: 'View all', darkMode: 'Dark mode', lightMode: 'Light mode',
  email: 'Email', password: 'Password', fullName: 'Full name', confirmPassword: 'Confirm password',
  haveAccount: 'Already have an account?', noAccount: "Don't have an account?", verifyTitle: 'Verify your email',
  verificationHint: 'Enter the 6-digit code sent to your email', verify: 'Verify email', resend: 'Resend code',
  forgot: 'Forgot password?', resetPassword: 'Reset password', newPassword: 'New password',
  aiUnavailable: 'AI is unavailable — GEMINI_API_KEY is not configured on the server.',
  quickActions: 'Quick actions', askAnything: 'Ask anything...', askChunmai: 'Ask ChunmadimAI',
};

const uz = {
  dashboard: 'Boshqaruv paneli', chunmai: 'ChunmadimAI', camera: 'AI Kamera', voice: 'AI Ovoz', academy: 'Til akademiyasi',
  grammar: 'Grammatika tekshiruvi', speaking: 'Gapirish amaliyoti', pronunciation: 'Talaffuz murabbiyi', vocabulary: 'Lugʻat mashqi',
  quiz: 'AI Test yaratish', homework: 'Vazifalar', planner: 'Oʻqish rejasi', library: 'Kutubxona',
  notes: 'Shaxsiy eslatmalar', progress: 'Oʻqish natijalari', profile: 'Profil', notifications: 'Bildirishnomalar',
  admin: 'Admin paneli', logout: 'Chiqish', signOut: 'Chiqish', login: 'Kirish', register: 'Roʻyxatdan oʻtish',
  welcome: 'Xush kelibsiz', goodDay: 'Sizning oʻqish maydoningiz', overview: 'Umumiy', recent: 'Soʻnggi faoliyat',
  send: 'Yuborish', generate: 'Yaratish', save: 'Saqlash', delete: 'Oʻchirish', cancel: 'Bekor qilish', edit: 'Tahrirlash',
  loading: 'Yuklanmoqda...', noData: 'Hozircha maʼlumot yoʻq', search: 'Qidirish', all: 'Barchasi', today: 'Bugun',
  subjects: 'Fanlar', level: 'Daraja', topic: 'Mavzu', submit: 'Yuborish', result: 'Natija', history: 'Tarix',
  start: 'Boshlash', continue: 'Davom etish', viewAll: 'Hammasini koʻrish', darkMode: 'Qorongʻu rejim', lightMode: 'Yorugʻ rejim',
  email: 'Elektron pochta', password: 'Parol', fullName: 'Toʻliq ism', confirmPassword: 'Parolni tasdiqlang',
  haveAccount: 'Allaqachon hisobingiz bormi?', noAccount: 'Hisobingiz yoʻqmi?', verifyTitle: 'Pochtangizni tasdiqlang',
  verificationHint: 'Pochtaga yuborilgan 6 xonali kodni kiriting', verify: 'Tasdiqlash', resend: 'Kodni qayta yuborish',
  forgot: 'Parolni unutdingizmi?', resetPassword: 'Parolni tiklash', newPassword: 'Yangi parol',
  aiUnavailable: 'AI ishlamayapti — serverda GEMINI_API_KEY sozlanmagan.',
  quickActions: 'Tezkor harakatlar', askAnything: 'Savolingizni yozing...', askChunmai: 'ChunmadimAI ga soʻrang',
};

const ru = {
  dashboard: 'Панель', chunmai: 'ChunmadimAI', camera: 'AI Камера', voice: 'AI Голос', academy: 'Языковая академия',
  grammar: 'Проверка грамматики', speaking: 'Практика речи', pronunciation: 'Тренер произношения', vocabulary: 'Тренажёр слов',
  quiz: 'AI Генератор тестов', homework: 'Домашние задания', planner: 'План обучения', library: 'Библиотека',
  notes: 'Заметки', progress: 'Прогресс', profile: 'Профиль', notifications: 'Уведомления',
  admin: 'Админ-панель', logout: 'Выйти', signOut: 'Выйти', login: 'Войти', register: 'Регистрация',
  welcome: 'С возвращением', goodDay: 'Ваше пространство обучения', overview: 'Обзор', recent: 'Недавняя активность',
  send: 'Отправить', generate: 'Создать', save: 'Сохранить', delete: 'Удалить', cancel: 'Отмена', edit: 'Изменить',
  loading: 'Загрузка...', noData: 'Пока пусто', search: 'Поиск', all: 'Все', today: 'Сегодня',
  subjects: 'Предметы', level: 'Уровень', topic: 'Тема', submit: 'Отправить', result: 'Результат', history: 'История',
  start: 'Начать', continue: 'Продолжить', viewAll: 'Смотреть все', darkMode: 'Тёмная тема', lightMode: 'Светлая тема',
  email: 'Эл. почта', password: 'Пароль', fullName: 'Имя', confirmPassword: 'Подтвердите пароль',
  haveAccount: 'Уже есть аккаунт?', noAccount: 'Нет аккаунта?', verifyTitle: 'Подтвердите почту',
  verificationHint: 'Введите 6-значный код из письма', verify: 'Подтвердить', resend: 'Отправить код снова',
  forgot: 'Забыли пароль?', resetPassword: 'Сброс пароля', newPassword: 'Новый пароль',
  aiUnavailable: 'AI недоступен — на сервере не задан GEMINI_API_KEY.',
  quickActions: 'Быстрые действия', askAnything: 'Задайте вопрос...', askChunmai: 'Спросите ChunmadimAI',
};

const dictionaries = { en, uz, ru };

export const translate = (lang, key) => dictionaries[lang]?.[key] ?? en[key] ?? key;
