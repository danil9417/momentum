/* ═══════════════════════════════════════════════════
   APP.JS — точка входа, хелперы DOM, инициализация
   ═══════════════════════════════════════════════════ */

'use strict';

/* ════════════════════════════════════════
   DOM-ХЕЛПЕРЫ
   ════════════════════════════════════════ */

/* Создать HTML-элемент */
function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null) continue;
      if (k === 'style' && typeof v === 'object') {
        Object.assign(el.style, v);
      } else if (k === 'html') {
        el.innerHTML = v;
      } else if (k === 'className') {
        el.className = v;
      } else if (k.startsWith('on')) {
        el.addEventListener(k.slice(2).toLowerCase(), v);
      } else {
        try { el[k] = v; } catch (_) { el.setAttribute(k, v); }
      }
    }
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    if (child instanceof Node) {
      el.appendChild(child);
    } else {
      el.appendChild(document.createTextNode(String(child)));
    }
  }
  return el;
}

/* Создать SVG-элемент */
function svgEl(tag, attrs, ...children) {
  const NS = 'http://www.w3.org/2000/svg';
  const el = document.createElementNS(NS, tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else el.setAttribute(k, String(v));
    }
  }
  for (const child of children.flat(Infinity)) {
    if (child instanceof Node) el.appendChild(child);
  }
  return el;
}

/* ════════════════════════════════════════
   ИКОНКИ (SVG inline)
   ════════════════════════════════════════ */
const ICON_PATHS = {
  // Navigation
  home:     '<path d="M3 11.5L12 4l9 7.5V20a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1v-8.5z"/>',
  list:     '<path d="M4 6h16M4 12h16M4 18h10"/>',
  chart:    '<path d="M4 20V10M10 20V4M16 20v-6M22 20H2"/>',
  user:     '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  // Habits
  dumbbell: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',
  book:     '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-4 2V5z"/><path d="M4 19a2 2 0 002-2h13"/>',
  phoneoff: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 3l18 18"/>',
  focus:    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  walk:     '<circle cx="13" cy="4" r="1.5"/><path d="M9 21l2-7 3-3-2-4 4 2 2 4M7 13l3-2"/>',
  language: '<path d="M3 6h11M9 3v3M5 6c0 6 4 9 9 9M13 9c-1 4-4 7-9 7M14 21l4-9 4 9M16 18h4"/>',
  moon:     '<path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z"/>',
  sparkle:  '<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  // Achievements
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  shield:   '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>',
  mountain: '<path d="M3 19l6-10 4 6 3-4 5 8H3z"/>',
  diamond:  '<path d="M12 3l9 9-9 9-9-9 9-9zM7 12h10M12 7v10"/>',
  sunrise:  '<path d="M3 18h18M5 14a7 7 0 0114 0M12 3v3M5 8L3 6M19 8l2-2"/>',
  brain:    '<path d="M9 4a3 3 0 00-3 3v0a3 3 0 00-2 3v1a3 3 0 001 2.5V15a3 3 0 003 3h1a3 3 0 003-3V4H9zM15 4a3 3 0 013 3v0a3 3 0 012 3v1a3 3 0 01-1 2.5V15a3 3 0 01-3 3h-1a3 3 0 01-3-3V4h3z"/>',
  lock:     '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  // Settings
  bell:     '<path d="M6 16V10a6 6 0 0112 0v6l2 2H4l2-2zM10 20a2 2 0 004 0"/>',
  palette:  '<circle cx="7" cy="11" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="7" r="1.2" fill="currentColor" stroke="none"/><circle cx="17" cy="11" r="1.2" fill="currentColor" stroke="none"/><path d="M12 3a9 9 0 100 18 3 3 0 003-3 3 3 0 013-3h0a3 3 0 003-3 9 9 0 00-9-9z"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  upload:   '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
  clock:    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chevron:  '<path d="M9 6l6 6-6 6"/>',
  chevronL: '<path d="M15 6l-6 6 6 6"/>',
  check:    '<path d="M4 12.5l5 5L20 6"/>',
  plus:     '<path d="M12 5v14M5 12h14"/>',
  x:        '<path d="M6 6l12 12M18 6L6 18"/>',
  edit:     '<path d="M17 3a2.828 2.828 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
  flame:    '<path d="M12 3c.6 3 3.5 4.8 4.5 7.2.9 2.2.4 4.7-1.5 6.3-2 1.7-5 1.8-7 .2-1.9-1.5-2.6-4-1.7-6.2.6-1.5 1.7-2 1.7-3.5 0 1.5 1.4 2 2 3.3.4-2.6 1.4-4.6 2-7.3z"/>',
  // Workouts
  barbell:  '<path d="M2 12h2M20 12h2M5 8v8M19 8v8M8 7v10M16 7v10M8 12h8"/>',
  play:     '<path d="M7 4l13 8-13 8V4z"/>',
  pause:    '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  stop:     '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  timer:    '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6M12 5v-3"/>',
  trendUp:  '<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>',
  search:   '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
  more:     '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  // Muscle groups
  chest:    '<path d="M3 8a5 5 0 014.5-3h9A5 5 0 0121 8l-2 8a4 4 0 01-4 3 4 4 0 01-3-2 4 4 0 01-3 2 4 4 0 01-4-3L3 8z"/>',
  back:     '<path d="M4 5h16M5 5v14M19 5v14M9 5v14M15 5v14"/>',
  legs:     '<path d="M9 3v9l-3 8M15 3v9l3 8M9 12h6"/>',
  core:     '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/>',
  cardio:   '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
};

function getIcon(name, size = 22, color = 'currentColor', sw = 1.6) {
  const paths = ICON_PATHS[name] || '';
  const span = document.createElement('span');
  span.style.cssText = 'display:flex;align-items:center;justify-content:center;flex-shrink:0;';
  span.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" `
    + `stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">`
    + paths + `</svg>`;
  return span;
}

/* ════════════════════════════════════════
   GLASS-КАРТОЧКА
   ════════════════════════════════════════ */
function glass(opts, ...children) {
  const el = h('div', {
    className: 'glass' + (opts.hi ? ' glass-hi' : ''),
    style: {
      borderRadius: `${opts.radius || 22}px`,
      padding: opts.padding || undefined,
      overflow: opts.overflow || undefined,
      background: opts.background || undefined,
      cursor: opts.onClick ? 'pointer' : undefined,
      ...opts.style,
    },
  }, ...children);
  if (opts.onClick) el.addEventListener('click', opts.onClick);
  return el;
}

/* ════════════════════════════════════════
   SECTION LABEL
   ════════════════════════════════════════ */
function sectionLabel(left, right) {
  return h('div', { className: 'section-label' },
    h('span', {}, left),
    right ? h('span', { style: { fontVariantNumeric: 'tabular-nums' } }, right) : null,
  );
}

/* ════════════════════════════════════════
   ICON PILL (кнопка-квадрат с иконкой)
   ════════════════════════════════════════ */
function iconPill(iconName, onClick, opts = {}) {
  const size   = opts.size || 40;
  const radius = opts.radius || 14;
  const icoSz  = opts.iconSize || 18;
  const icoSw  = opts.strokeWidth || 1.85;
  return glass(
    { hi: true, radius, onClick, style: { width: `${size}px`, height: `${size}px`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0' } },
    getIcon(iconName, icoSz, 'var(--text)', icoSw),
  );
}

/* ════════════════════════════════════════
   ОНБОРДИНГ
   ════════════════════════════════════════ */
const OB_HABITS = [
  { id: 'h1', name: 'Тренировка',              category: 'health', icon: 'dumbbell', frequency: 'daily',    linkedToWorkout: true,  bestStreak: 0 },
  { id: 'h2', name: 'Чтение 30 мин',           category: 'growth', icon: 'book',     frequency: 'daily',    linkedToWorkout: false, bestStreak: 0 },
  { id: 'h3', name: 'Без соцсетей до полудня', category: 'work',   icon: 'phoneoff', frequency: 'weekdays', linkedToWorkout: false, bestStreak: 0 },
  { id: 'h4', name: 'Глубокая работа 2ч',      category: 'work',   icon: 'focus',    frequency: 'weekdays', linkedToWorkout: false, bestStreak: 0 },
  { id: 'h5', name: 'Прогулка',                category: 'health', icon: 'walk',     frequency: 'daily',    linkedToWorkout: false, bestStreak: 0 },
  { id: 'h9', name: 'Подъём до 7 утра',        category: 'sleep',  icon: 'sunrise',  frequency: 'daily',    linkedToWorkout: false, bestStreak: 0 },
];

function renderObScreen0() {
  const nameVal = AppState.onboardingName || '';

  const logoMark = h('div', {
    style: {
      width: '72px', height: '72px', borderRadius: '22px',
      background: 'var(--accent)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', marginBottom: '40px',
    },
  }, h('span', { style: { fontSize: '36px', fontWeight: '800', color: 'var(--on-accent)', letterSpacing: '-2px' } }, 'M'));

  const nextBtn = h('button', {
    className: 'btn-accent',
    style: { opacity: nameVal.length >= 2 ? '1' : '0.4', pointerEvents: nameVal.length >= 2 ? 'auto' : 'none' },
    onclick: () => { if (AppState.onboardingName.length >= 2) setState({ onboardingStep: 1 }); },
  }, 'Дальше →');

  const nameInput = h('input', {
    type: 'text', placeholder: 'Ваше имя', value: nameVal, maxLength: 32,
    style: {
      width: '100%', padding: '16px 20px', fontSize: '17px', fontWeight: '500',
      background: 'var(--glass-fill)', border: '1.5px solid var(--glass-border)',
      borderRadius: '16px', color: 'var(--text)', outline: 'none',
      boxSizing: 'border-box', WebkitAppearance: 'none',
    },
    onInput: e => {
      const v = e.target.value;
      AppState.onboardingName = v;
      nextBtn.style.opacity       = v.length >= 2 ? '1' : '0.4';
      nextBtn.style.pointerEvents = v.length >= 2 ? 'auto' : 'none';
    },
  });

  return h('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'center' } },
    logoMark,
    h('div', { style: { fontSize: '40px', fontWeight: '700', color: 'var(--text)', letterSpacing: '-1.5px', lineHeight: '1.1', marginBottom: '12px' } }, 'Привет.'),
    h('div', { style: { fontSize: '16px', color: 'var(--muted)', lineHeight: '1.6', marginBottom: '40px' } },
      'Momentum поможет выстроить привычки, прогресс в тренировках и достигать целей. Как вас зовут?',
    ),
    nameInput,
    h('div', { style: { height: '16px' } }),
    nextBtn,
  );
}

function renderObScreen1() {
  const name = AppState.onboardingName.trim() || 'вы';
  const features = [
    { icon: 'check',   color: '#7A9F3F', title: 'Привычки',   desc: 'Стрики, хитмап и детальная статистика для каждой привычки' },
    { icon: 'barbell', color: '#E8B16A', title: 'Тренировки', desc: 'Программы, рабочие веса, PR и история каждой сессии' },
    { icon: 'chart',   color: '#C45A96', title: 'Аналитика',  desc: 'Прогресс по упражнениям, распределение нагрузки и инсайты' },
  ];

  return h('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'center' } },
    h('div', { style: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', letterSpacing: '-1px', lineHeight: '1.2', marginBottom: '4px' } },
      `${name},`,
    ),
    h('div', { style: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', letterSpacing: '-1px', lineHeight: '1.2', marginBottom: '32px' } },
      'вот что ты можешь делать',
    ),
    ...features.map(f =>
      glass({ radius: 18, padding: '16px 20px', style: { marginBottom: '12px' } },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '16px' } },
          h('div', {
            style: {
              width: '44px', height: '44px', borderRadius: '14px',
              background: f.color + '22', display: 'flex', alignItems: 'center',
              justifyContent: 'center', flexShrink: '0',
            },
          }, getIcon(f.icon, 20, f.color, 1.8)),
          h('div', {},
            h('div', { style: { fontSize: '15px', fontWeight: '600', color: 'var(--text)', marginBottom: '3px' } }, f.title),
            h('div', { style: { fontSize: '13px', color: 'var(--muted)', lineHeight: '1.4' } }, f.desc),
          ),
        ),
      )
    ),
    h('button', {
      className: 'btn-accent', style: { marginTop: '24px' },
      onclick: () => setState({ onboardingStep: 2 }),
    }, 'Дальше →'),
  );
}

function renderObScreen2() {
  const selected = AppState.onboardingSelected;

  const list = glass({ radius: 22, padding: '0', overflow: 'hidden' });
  OB_HABITS.forEach((habit, i) => {
    const sel = selected.has(habit.id);
    const row = h('div', {
      style: {
        display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px',
        cursor: 'pointer', borderTop: i > 0 ? '0.5px solid var(--glass-border)' : 'none',
      },
      onclick: () => {
        const s = new Set(AppState.onboardingSelected);
        if (s.has(habit.id)) s.delete(habit.id); else s.add(habit.id);
        setState({ onboardingSelected: s });
      },
    },
      h('div', {
        style: {
          width: '24px', height: '24px', borderRadius: '50%',
          border: `1.5px solid ${sel ? 'var(--accent)' : 'var(--border2)'}`,
          background: sel ? 'var(--accent)' : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0',
        },
      }, sel ? getIcon('check', 13, 'var(--on-accent)', 2.4) : null),
      getIcon(habit.icon, 16, 'var(--muted)', 1.6),
      h('div', { style: { color: 'var(--text)', fontSize: '15px', fontWeight: '500' } }, habit.name),
    );
    list.appendChild(row);
  });

  return h('div', { style: { flex: '1', display: 'flex', flexDirection: 'column' } },
    h('div', { style: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', letterSpacing: '-1px', marginBottom: '8px' } }, 'Выбери привычки'),
    h('div', { style: { fontSize: '14px', color: 'var(--muted)', marginBottom: '24px' } }, 'Начни с тех, что кажутся важными. Добавить ещё можно позже.'),
    list,
    h('div', { style: { flex: '1', minHeight: '20px' } }),
    h('div', { style: { display: 'flex', gap: '12px' } },
      h('button', {
        style: {
          flex: '1', padding: '16px', background: 'transparent', border: 'none',
          color: 'var(--muted)', fontSize: '16px', fontWeight: '500', cursor: 'pointer',
        },
        onclick: () => finishOnboarding(true),
      }, 'Пропустить'),
      h('button', {
        className: 'btn-accent', style: { flex: '2' },
        onclick: () => finishOnboarding(false),
      }, 'Готово'),
    ),
  );
}

function renderOnboarding() {
  const step = AppState.onboardingStep;
  let touchStartX = 0;

  const dots = h('div', { style: { display: 'flex', gap: '6px', justifyContent: 'center', paddingBottom: '32px' } },
    ...[0, 1, 2].map(i =>
      h('div', {
        style: {
          height: '6px', borderRadius: '3px',
          width: i === step ? '20px' : '6px',
          background: i === step ? 'var(--accent)' : 'var(--dim2)',
          transition: 'all 0.25s ease',
        },
      })
    )
  );

  const screenContent = step === 0 ? renderObScreen0()
    : step === 1 ? renderObScreen1()
    : renderObScreen2();

  const wrap = h('div', {
    style: {
      position: 'fixed', inset: '0', zIndex: '10',
      display: 'flex', flexDirection: 'column',
      padding: `max(60px, calc(var(--sat) + 48px)) 24px max(40px, calc(var(--sab) + 32px))`,
      boxSizing: 'border-box', overflowY: 'auto',
    },
  }, dots, screenContent);

  wrap.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (dx < -60 && step < 2) {
      if (step === 0 && AppState.onboardingName.length < 2) return;
      setState({ onboardingStep: step + 1 });
    } else if (dx > 60 && step > 0) {
      setState({ onboardingStep: step - 1 });
    }
  }, { passive: true });

  return wrap;
}

async function finishOnboarding(skipHabits = false) {
  const name = AppState.onboardingName.trim() || 'Пользователь';

  if (!skipHabits) {
    const selected = [...AppState.onboardingSelected];
    const habitsToSave = OB_HABITS.filter(ob => selected.includes(ob.id));
    await Promise.all(habitsToSave.map(ob => DB.putHabit(ob)));
    AppState.habits = habitsToSave;
  } else {
    AppState.habits = [];
  }

  await DB.setSetting('onboardingCompleted', true);
  await DB.setSetting('startDate', todayStr());
  await DB.setSetting('userName', name);

  AppState.settings.userName  = name;
  AppState.settings.startDate = todayStr();
  AppState.completions = {};

  const freshAch = ACHIEVEMENT_SEEDS.map(a => ({ ...a, progress: 0, unlocked: false, unlockedDate: null }));
  await Promise.all(freshAch.map(a => DB.putAchievement(a)));
  AppState.achievements = freshAch;

  setState({ onboarding: false, tab: 'today' });
}

/* ════════════════════════════════════════
   ИНИЦИАЛИЗАЦИЯ
   ════════════════════════════════════════ */
async function init() {
  try {
    await dbOpen();

    // Читаем все данные параллельно
    const [settings, habits, allComps, workouts, exercises, achievements] = await Promise.all([
      DB.getAllSettings(),
      DB.getHabits(),
      DB.getAllCompletions(),
      DB.getWorkouts(),
      DB.getExercises(),
      DB.getAchievements(),
    ]);

    // Настройки
    AppState.settings = {
      restTimer:     90,
      notifications: true,
      startDate:     null,
      userName:      'Пользователь',
      ...settings,
    };
    AppState.theme = settings.theme || 'dark';
    applyTheme(AppState.theme);

    // Habits
    AppState.habits = habits;

    // Completions → Map<habitId, Set<dateStr>>
    const compMap = {};
    for (const [hid, dates] of Object.entries(allComps)) {
      compMap[hid] = new Set(dates);
    }
    AppState.completions = compMap;

    // Workouts
    AppState.workouts = workouts;

    // Exercises (если пусто — заполняем seed'ами)
    if (exercises.length === 0) {
      await Promise.all(EXERCISE_SEEDS.map(e => DB.putExercise(e)));
      AppState.exercises = [...EXERCISE_SEEDS];
    } else {
      AppState.exercises = exercises;
    }

    // Achievements (если пусто — заполняем seed'ами)
    if (achievements.length === 0) {
      const fresh = ACHIEVEMENT_SEEDS.map(a => ({ ...a, progress: 0, unlocked: false, unlockedDate: null }));
      await Promise.all(fresh.map(a => DB.putAchievement(a)));
      AppState.achievements = fresh;
    } else {
      AppState.achievements = achievements;
    }

    // Восстановление активной сессии
    const savedSession = settings.activeSession;
    if (savedSession) {
      AppState.activeSession = savedSession;
      AppState.workoutStage  = 'active';
      AppState.tab           = 'workouts';
    }

    // Первый запуск — онбординг
    if (!settings.onboardingCompleted && habits.length === 0) {
      setState({ onboarding: true, onboardingStep: 0 });
      return;
    }

    // Подписываемся на состояние → рендер
    subscribe(render);
    render();

    // Проверяем ачивки в фоне
    setTimeout(runAchievementCheck, 800);

  } catch (err) {
    console.error('Init failed:', err);
    // Фолбек — показываем онбординг
    setState({ onboarding: true, onboardingStep: 0 });
  }
}

// Запуск
document.addEventListener('DOMContentLoaded', () => {
  // Подписка ещё до init, чтобы онбординг мог рендериться
  subscribe(render);
  init();
});

// При возврате в приложение — обновляем elapsed таймера
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && AppState.workoutStage === 'active') {
    const el = document.querySelector('.workout-timer');
    if (el && AppState.activeSession) {
      el.textContent = fmtTime(getElapsedSec(AppState.activeSession));
    }
    if (AppState.activeSession && !AppState.activeSession.paused) {
      startWorkoutTickLoop();
    }
  }
});
