/* ═══════════════════════════════════════════════════
   ROUTER.JS — рендер tab bar + переключение экранов
   ═══════════════════════════════════════════════════ */

'use strict';

const TABS = [
  { key: 'today',    label: 'Сегодня',    icon: 'home'    },
  { key: 'habits',   label: 'Привычки',   icon: 'list'    },
  { key: 'workouts', label: 'Тренировки', icon: 'barbell', primary: true },
  { key: 'insights', label: 'Статистика', icon: 'chart'   },
  { key: 'profile',  label: 'Профиль',    icon: 'user'    },
];

/* ── Рендер tab bar ── */
function renderTabBar() {
  const activeTab = AppState.tab;

  const bar = h('div', { className: 'glass glass-hi tab-bar' },
    ...TABS.map(t => {
      const active  = activeTab === t.key;
      const primary = t.primary;

      const iconEl = getIcon(t.icon, primary ? 24 : 20, 'currentColor', primary ? 1.9 : active ? 1.95 : 1.55);

      const btn = h('button', {
        className: 'tab-btn' + (primary ? ' primary' : active ? ' active' : ''),
        'aria-label': t.label,
        'aria-current': active ? 'page' : null,
        onclick: () => navigateTo(t.key),
      }, iconEl, h('span', {}, t.label));

      return btn;
    })
  );

  return bar;
}

/* ── Навигация ── */
function navigateTo(tab) {
  // Если мы в дочернем экране (habit detail, achievements) — выходим
  if (AppState.view !== null) {
    setState({ view: null, viewData: null });
  }
  // Если меняем таб во время активной тренировки — разрешаем
  setState({ tab });
}

function goBack() {
  setState({ view: null, viewData: null });
}

/* ── Главная функция рендера ── */
function renderCurrentScreen() {
  const { tab, view, workoutStage, onboarding } = AppState;

  // Онбординг
  if (onboarding) return renderOnboarding();

  // Дочерние экраны (поверх любого таба)
  if (view === 'habit_detail') return renderHabitDetail(AppState.viewData);
  if (view === 'achievements')    return renderAchievements();
  if (view === 'exercise_detail') return renderExerciseDetail(AppState.viewData);

  // Тренировка — своя навигация
  if (tab === 'workouts') {
    if (workoutStage === 'active')  return renderActiveWorkout();
    if (workoutStage === 'summary') return renderWorkoutSummary();
    return renderWorkoutsHome();
  }

  switch (tab) {
    case 'today':    return renderToday();
    case 'habits':   return renderHabits();
    case 'insights': return renderInsights();
    case 'profile':  return renderProfile();
    default:         return renderToday();
  }
}

/* ── Обновление DOM ── */
function render() {
  // Экран
  const sw = document.getElementById('screen-wrap');
  if (sw) {
    const screen = renderCurrentScreen();
    sw.innerHTML = '';
    sw.appendChild(screen);
    sw.scrollTop = 0;
  }

  // Tab bar — скрываем на дочерних экранах и активной тренировке
  const tw = document.getElementById('tab-bar-wrap');
  if (tw) {
    const hide = AppState.view || AppState.onboarding ||
                 (AppState.tab === 'workouts' && AppState.workoutStage !== 'home');
    if (hide) {
      tw.innerHTML = '';
    } else {
      tw.innerHTML = '';
      tw.appendChild(renderTabBar());
    }
  }

  // Таймер тренировки — запускаем тик-луп если нужно
  if (AppState.workoutStage === 'active' && AppState.activeSession && !AppState.activeSession.paused) {
    startWorkoutTickLoop();
  } else {
    stopWorkoutTickLoop();
  }
}
