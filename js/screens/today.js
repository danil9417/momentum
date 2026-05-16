/* ═══════════════════════════════════════════════════
   TODAY.JS — экран «Сегодня»
   ═══════════════════════════════════════════════════ */

'use strict';

function renderToday() {
  const today    = todayStr();
  const habits   = AppState.habits;
  const doneCount = habits.filter(h => {
    const d = AppState.completions[h.id];
    return d && d.has(today);
  }).length;
  const total = habits.length;
  const pct   = total > 0 ? Math.round(doneCount / total * 100) : 0;

  /* ── Заголовок ── */
  const dateLabel = formatRussianDate(new Date());
  const greeting  = getGreeting();

  const header = h('div', { style: { padding: '8px 6px 0' } },
    h('div', { className: 'screen-eyebrow' }, dateLabel),
    h('div', { style: { color: 'var(--text)', fontSize: '30px', fontWeight: '600', marginTop: '6px', letterSpacing: '-0.5px', lineHeight: '1.2' } },
      greeting + ',', h('br'), AppState.settings.userName || 'Пользователь',
    ),
  );

  /* ── Карточка стрика ── */
  const maxStreak = habits.reduce((mx, h) => Math.max(mx, calcStreak(h.id)), 0);
  const bestEver  = habits.reduce((mx, h) => Math.max(mx, h.bestStreak || 0), 0);

  const streakCard = glass({
    hi: true, radius: 26, padding: '22px 22px 20px',
    background: `linear-gradient(135deg, color-mix(in oklch, var(--accent) 22%, var(--glass-fill-hi)), var(--glass-fill-hi))`,
    overflow: 'hidden',
    style: { position: 'relative' },
  },
    h('div', { className: 'streak-glow' }),
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' } },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
        getIcon('flame', 16, 'var(--accent)', 1.7),
        h('span', { style: { color: 'var(--muted)', fontSize: '12.5px', letterSpacing: '0.2px' } }, 'Текущий стрик'),
      ),
      h('span', { style: { color: 'var(--dim)', fontSize: '12.5px', fontVariantNumeric: 'tabular-nums' } },
        `лучший · ${bestEver}`
      ),
    ),
    h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '14px', position: 'relative' } },
      h('span', { className: 'streak-num' }, String(maxStreak)),
      h('span', { style: { color: 'var(--muted)', fontSize: '14px', paddingBottom: '8px' } }, 'дня подряд'),
    ),
    renderSparkline(),
  );

  /* ── Список привычек ── */
  const listCard = glass({ radius: 22, padding: '0', overflow: 'hidden' });
  habits.forEach(habit => {
    listCard.appendChild(renderTodayHabitRow(habit, today));
  });

  /* ── Прогресс дня ── */
  const progressSection = h('div', { style: { padding: '0 6px' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' } },
      h('span', { style: { color: 'var(--muted)', fontSize: '12.5px' } }, 'Выполнено сегодня'),
      h('span', { style: { color: 'var(--text)', fontSize: '12.5px', fontVariantNumeric: 'tabular-nums', fontWeight: '500' } },
        `${pct}%`
      ),
    ),
    h('div', { className: 'progress-bar-track' },
      h('div', { className: 'progress-bar-fill', style: { width: `${pct}%` } }),
    ),
  );

  const screen = h('div', { className: 'screen screen-anim' },
    header,
    streakCard,
    h('div', {},
      sectionLabel('Сегодня', `${doneCount} / ${total}`),
      listCard,
    ),
    progressSection,
  );

  return screen;
}

/* ── Строка привычки ── */
function renderTodayHabitRow(habit, today) {
  const done  = AppState.completions[habit.id]?.has(today) || false;
  const week  = calcWeek(habit.id);
  const streak = calcStreak(habit.id);

  const row = h('div', { className: 'habit-row' },
    /* Чекбокс */
    h('button', {
      className: 'habit-check' + (done ? ' done' : ''),
      'aria-label': done ? 'Отметить невыполненной' : 'Отметить выполненной',
      onclick: () => toggleHabitToday(habit.id),
    }, done ? getIcon('check', 14, 'var(--on-accent)', 2.4) : null),

    /* Иконка категории */
    h('div', { className: 'cat-icon', style: { width: '34px', height: '34px' } },
      getIcon(habit.icon, 17, 'var(--muted)', 1.6),
    ),

    /* Название + неделя */
    h('div', {
      style: { flex: '1', cursor: 'pointer', minWidth: '0' },
      onclick: () => setState({ view: 'habit_detail', viewData: habit.id }),
    },
      h('div', { className: 'habit-name' + (done ? ' done' : '') }, habit.name),
      h('div', { className: 'habit-meta' },
        h('div', { className: 'week-dots' },
          ...week.map(v => h('div', { className: 'week-dot ' + (v ? 'done' : 'pending') })),
        ),
        h('span', { className: 'habit-streak-label' }, `· ${streak}д`),
      ),
    ),
  );
  return row;
}

/* ── Спарклайн (30 баров) ── */
function renderSparkline() {
  const bars = h('div', { className: 'sparkline' });
  for (let i = 0; i < 30; i++) {
    const ht  = 6 + ((i * 31) % 16);
    const filled = i > 4;
    const bar = h('div', { className: 'spark-bar', style: {
      height: `${ht}px`,
      opacity: filled ? String(0.45 + (i / 30) * 0.55) : '0.35',
      background: filled ? 'var(--accent)' : 'var(--dim2)',
    }});
    bars.appendChild(bar);
  }
  return bars;
}

/* ── Тоггл привычки ── */
async function toggleHabitToday(habitId) {
  const today = todayStr();
  const comp  = AppState.completions[habitId] || new Set();
  const done  = !comp.has(today);

  // Обновляем состояние
  const newComp = new Set(comp);
  if (done) newComp.add(today); else newComp.delete(today);
  AppState.completions[habitId] = newComp;

  // Пересчитываем bestStreak
  const habit    = AppState.habits.find(h => h.id === habitId);
  const newStreak = calcStreak(habitId);
  if (habit && newStreak > (habit.bestStreak || 0)) {
    habit.bestStreak = newStreak;
    await DB.putHabit(habit);
  }

  // Сохраняем в DB
  await DB.setCompletion(habitId, today, done);

  // Проверяем стрик-тосты
  if (done) {
    const allDone = AppState.habits.every(h => AppState.completions[h.id]?.has(today));
    if (allDone) {
      showToast({ icon: 'diamond', title: 'Идеальный день', body: 'Все привычки выполнены' });
    } else if (newStreak > 0 && (newStreak === 7 || newStreak === 30 || newStreak === 100)) {
      showToast({ icon: 'flame', title: `${newStreak} дней подряд`, body: habit?.name || '' });
    }
  }

  render();
  setTimeout(runAchievementCheck, 100);
}

/* ── Вспомогательные функции ── */
function getGreeting() {
  const h = new Date().getHours();
  if (h < 6)  return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 17) return 'Добрый день';
  return 'Добрый вечер';
}

function formatRussianDate(d) {
  const days   = ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
  const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
}
