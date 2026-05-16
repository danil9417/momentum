/* ═══════════════════════════════════════════════════
   STATE.JS — глобальное состояние + seed-данные
   ═══════════════════════════════════════════════════ */

'use strict';

/* ═══════════════════════════════════════════════════
   ТЕМЫ
   ═══════════════════════════════════════════════════ */
const THEMES = {
  dark: {
    glassFill:   'rgba(40,40,46,0.46)',
    glassFillHi: 'rgba(48,48,56,0.66)',
    glassBorder: 'rgba(255,255,255,0.10)',
    glassShine:  'inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -1px 0 rgba(0,0,0,0.25)',
    text:    '#F5F4F0',
    muted:   'rgba(245,244,240,0.66)',
    dim:     'rgba(245,244,240,0.42)',
    dim2:    'rgba(255,255,255,0.10)',
    accent:  '#E8B16A',
    onAccent:'#1A130A',
    border:  'rgba(255,255,255,0.08)',
    border2: 'rgba(255,255,255,0.22)',
    iconBg:  'rgba(255,255,255,0.06)',
  },
  light: {
    glassFill:   'rgba(255,255,255,0.55)',
    glassFillHi: 'rgba(255,255,255,0.72)',
    glassBorder: 'rgba(255,255,255,0.85)',
    glassShine:  'inset 0 1px 0 rgba(255,255,255,0.85), inset 0 -1px 0 rgba(0,0,0,0.05)',
    text:    '#16140F',
    muted:   'rgba(22,20,15,0.66)',
    dim:     'rgba(22,20,15,0.40)',
    dim2:    'rgba(0,0,0,0.08)',
    accent:  '#B97A2D',
    onAccent:'#FFF7EC',
    border:  'rgba(0,0,0,0.06)',
    border2: 'rgba(0,0,0,0.20)',
    iconBg:  'rgba(255,255,255,0.50)',
  },
};

/* ═══════════════════════════════════════════════════
   SEED-ДАННЫЕ (первый запуск)
   ═══════════════════════════════════════════════════ */
const HABIT_SEEDS = [
  { id: 'h1', name: 'Тренировка',              category: 'health',  icon: 'dumbbell', frequency: 'daily',   linkedToWorkout: true,  bestStreak: 0 },
  { id: 'h2', name: 'Чтение 30 мин',           category: 'growth',  icon: 'book',     frequency: 'daily',   linkedToWorkout: false, bestStreak: 0 },
  { id: 'h3', name: 'Без соцсетей до полудня', category: 'work',    icon: 'phoneoff', frequency: 'weekdays',linkedToWorkout: false, bestStreak: 0 },
  { id: 'h4', name: 'Глубокая работа 2ч',      category: 'work',    icon: 'focus',    frequency: 'weekdays',linkedToWorkout: false, bestStreak: 0 },
  { id: 'h5', name: 'Прогулка',                category: 'health',  icon: 'walk',     frequency: 'daily',   linkedToWorkout: false, bestStreak: 0 },
  { id: 'h6', name: 'Английский',              category: 'growth',  icon: 'language', frequency: '5x',      linkedToWorkout: false, bestStreak: 0 },
  { id: 'h7', name: 'Отбой до 23:30',          category: 'sleep',   icon: 'moon',     frequency: 'daily',   linkedToWorkout: false, bestStreak: 0 },
  { id: 'h8', name: 'Медитация',               category: 'health',  icon: 'sparkle',  frequency: 'daily',   linkedToWorkout: false, bestStreak: 0 },
];

const EXERCISE_SEEDS = [
  { id: 'e1',  name: 'Жим штанги лёжа',            group: 'chest',     icon: 'barbell',  isCustom: false },
  { id: 'e2',  name: 'Жим гантелей',               group: 'chest',     icon: 'dumbbell', isCustom: false },
  { id: 'e3',  name: 'Разводка',                   group: 'chest',     icon: 'dumbbell', isCustom: false },
  { id: 'e4',  name: 'Подтягивания',               group: 'back',      icon: 'back',     isCustom: false },
  { id: 'e5',  name: 'Тяга штанги в наклоне',      group: 'back',      icon: 'barbell',  isCustom: false },
  { id: 'e6',  name: 'Становая тяга',              group: 'back',      icon: 'barbell',  isCustom: false },
  { id: 'e7',  name: 'Приседания со штангой',       group: 'legs',      icon: 'barbell',  isCustom: false },
  { id: 'e8',  name: 'Жим ногами',                 group: 'legs',      icon: 'legs',     isCustom: false },
  { id: 'e9',  name: 'Выпады',                     group: 'legs',      icon: 'legs',     isCustom: false },
  { id: 'e10', name: 'Жим стоя',                   group: 'shoulders', icon: 'barbell',  isCustom: false },
  { id: 'e11', name: 'Подъём гантелей в стороны',  group: 'shoulders', icon: 'dumbbell', isCustom: false },
  { id: 'e12', name: 'Подъём штанги на бицепс',    group: 'arms',      icon: 'barbell',  isCustom: false },
  { id: 'e13', name: 'Французский жим',            group: 'arms',      icon: 'barbell',  isCustom: false },
  { id: 'e14', name: 'Планка',                     group: 'core',      icon: 'core',     isCustom: false },
  { id: 'e15', name: 'Скручивания',                group: 'core',      icon: 'core',     isCustom: false },
  { id: 'e16', name: 'Бег',                        group: 'cardio',    icon: 'cardio',   isCustom: false },
  { id: 'e17', name: 'Велотренажёр',               group: 'cardio',    icon: 'cardio',   isCustom: false },
];

const PROGRAM_SEEDS = [
  { id: 'p1', name: 'Грудь + Трицепс',  exercises: ['e1','e2','e3','e13'], duration: 60, color: '#E8B16A' },
  { id: 'p2', name: 'Спина + Бицепс',   exercises: ['e5','e4','e6','e12'], duration: 70, color: '#C45A96' },
  { id: 'p3', name: 'Ноги',             exercises: ['e7','e8','e9'],       duration: 75, color: '#4C78C8' },
  { id: 'p4', name: 'Плечи + Кор',      exercises: ['e10','e11','e14'],    duration: 50, color: '#7A9F3F' },
  { id: 'p5', name: 'Пуш / Пулл / Леги',exercises: ['e1','e5','e7','e10'], duration: 80, color: '#9C7BC6' },
];

const ACHIEVEMENT_SEEDS = [
  { id: 'a1', name: 'Первая неделя',    desc: '7 дней подряд',           icon: 'calendar',  target: 7,  targetType: 'streak' },
  { id: 'a2', name: 'Месяц без срывов', desc: '30 дней подряд',          icon: 'shield',    target: 30, targetType: 'streak' },
  { id: 'a3', name: 'Сто дней',         desc: '100 дней подряд',         icon: 'mountain',  target: 100,targetType: 'streak' },
  { id: 'a4', name: 'Идеальная неделя', desc: 'Все привычки 7 дней',     icon: 'diamond',   target: 7,  targetType: 'perfect_week' },
  { id: 'a5', name: 'Ранняя пташка',    desc: '10 тренировок до 9:00',   icon: 'sunrise',   target: 10, targetType: 'early_workout' },
  { id: 'a6', name: 'Глубокий фокус',   desc: '25 дней глубокой работы', icon: 'brain',     target: 25, targetType: 'deep_work' },
];

const MUSCLE_GROUPS = [
  { key: 'chest',     label: 'Грудь',   color: '#E8B16A' },
  { key: 'back',      label: 'Спина',   color: '#C45A96' },
  { key: 'legs',      label: 'Ноги',    color: '#4C78C8' },
  { key: 'shoulders', label: 'Плечи',   color: '#7A9F3F' },
  { key: 'arms',      label: 'Руки',    color: '#D08A56' },
  { key: 'core',      label: 'Кор',     color: '#9C7BC6' },
  { key: 'cardio',    label: 'Кардио',  color: '#56A8A0' },
  { key: 'other',     label: 'Другое',  color: '#8B8B9A' },
];

const CAT_LABELS = {
  work: 'Работа', health: 'Здоровье', growth: 'Развитие', sleep: 'Сон',
};

/* ═══════════════════════════════════════════════════
   ГЛОБАЛЬНОЕ СОСТОЯНИЕ
   ═══════════════════════════════════════════════════ */
const AppState = {
  /* Тема */
  theme: 'dark',

  /* Навигация */
  tab:   'today',   // today | habits | workouts | insights | profile
  view:  null,      // null | 'habit_detail' | 'achievements'
  viewData: null,   // данные для дочернего экрана

  /* Данные (загружаются из DB) */
  habits:       [],
  completions:  {},   // {habitId: Set<dateStr>}
  workouts:     [],
  exercises:    [],   // библиотека упражнений
  achievements: [],

  /* Настройки */
  settings: {
    restTimer:     90,
    notifications: true,
    startDate:     null,
    userName:      'Пользователь',
  },

  /* Тренировка */
  workoutStage: 'home',  // home | active | summary
  activeSession: null,   // {programId, programName, startTs, pausedAt, totalPausedMs, exercises}
  sessionPrs:   [],      // PR'ы текущей тренировки

  /* Инсайты */
  insightsMode: 'habits',
  exerciseProgressIdx: 0,

  /* Библиотека (оверлей) */
  libraryOpen: false,

  /* Ачивки (временный просмотр) */
  achievementsOpen: false,

  /* Онбординг */
  onboarding: false,
  onboardingStep: 0,
  onboardingName: '',
  onboardingSelected: new Set(),
};

/* ── Подписчики ── */
const _listeners = new Set();

function subscribe(fn) {
  _listeners.add(fn);
  return () => _listeners.delete(fn);
}

function notify() {
  _listeners.forEach(fn => fn(AppState));
}

function setState(patch) {
  Object.assign(AppState, patch);
  notify();
}

/* ── Токены текущей темы ── */
function T() {
  return THEMES[AppState.theme];
}

/* ── Утилиты дат ── */
function dateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
function todayStr() { return dateStr(new Date()); }
function yesterday() {
  const d = new Date(); d.setDate(d.getDate() - 1); return dateStr(d);
}

/* ── Расчёт стрика для привычки ── */
function calcStreak(habitId) {
  const dates = AppState.completions[habitId];
  if (!dates || dates.size === 0) return 0;
  let streak = 0;
  const d = new Date();
  // Если сегодня ещё не отмечена — начинаем считать со вчера
  if (!dates.has(dateStr(d))) d.setDate(d.getDate() - 1);
  while (dates.has(dateStr(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/* ── Данные недели (7 последних дней, Mon→Sun) ── */
function calcWeek(habitId) {
  const dates = AppState.completions[habitId];
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    result.push(dates && dates.has(dateStr(d)) ? 1 : 0);
  }
  return result;
}

/* ── Данные для heatmap за N дней ── */
function buildHeatmap(habitId, days = 365) {
  const dates = AppState.completions[habitId] || new Set();
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = dateStr(d);
    const done = dates.has(ds);
    // level 0..3 по частоте (для 1-в-день привычки просто 0 или 3)
    result.push({ date: d, dateStr: ds, level: done ? 3 : 0 });
  }
  return result;
}

/* ── Лучший стрик за всё время ── */
function calcBestStreak(habitId) {
  const dates = AppState.completions[habitId];
  if (!dates || dates.size === 0) return 0;
  const sorted = [...dates].sort();
  let best = 1, cur = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    prev.setDate(prev.getDate() + 1);
    if (dateStr(prev) === sorted[i]) {
      cur++;
      if (cur > best) best = cur;
    } else {
      cur = 1;
    }
  }
  return best;
}

/* ── PR по упражнению из истории тренировок ── */
function calcPRs() {
  const prs = {}; // {exerciseId: {weight, reps, date}}
  for (const w of AppState.workouts) {
    for (const ex of (w.exercises || [])) {
      for (const s of (ex.sets || [])) {
        if (!s.done || !s.weight || !s.reps) continue;
        const vol = Number(s.weight) * Number(s.reps);
        if (!prs[ex.id] || vol > prs[ex.id].volume) {
          prs[ex.id] = { weight: Number(s.weight), reps: Number(s.reps), volume: vol, date: w.date };
        }
      }
    }
  }
  return prs;
}

/* ── Форматирование времени тренировки ── */
function fmtTime(sec) {
  const h  = Math.floor(sec / 3600);
  const m  = Math.floor((sec % 3600) / 60);
  const s  = sec % 60;
  const p  = n => String(n).padStart(2, '0');
  return `${p(h)}:${p(m)}:${p(s)}`;
}

/* ── Форматирование короткой даты ── */
function fmtDate(dateString) {
  const months = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
  const [, m, d] = dateString.split('-').map(Number);
  return `${d} ${months[m - 1]}`;
}

/* ── Генерация уникального ID ── */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ── Применение темы к DOM ── */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme === 'light' ? 'light' : '';
  const meta = document.getElementById('theme-color-meta');
  if (meta) meta.content = theme === 'light' ? '#F0EDE6' : '#0B0B0D';
}
