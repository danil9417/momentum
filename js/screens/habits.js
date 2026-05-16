/* ═══════════════════════════════════════════════════
   HABITS.JS — экраны «Привычки» и детальный вид
   ═══════════════════════════════════════════════════ */

'use strict';

/* ════════════════════════════════════════
   СПИСОК ПРИВЫЧЕК
   ════════════════════════════════════════ */
function renderHabits() {
  const habits = AppState.habits;
  const byCat  = {};
  for (const cat of Object.keys(CAT_LABELS)) byCat[cat] = [];
  for (const h of habits) {
    if (byCat[h.category]) byCat[h.category].push(h);
    else byCat['work'].push(h);
  }

  const screen = h('div', { className: 'screen screen-anim' },
    /* Заголовок + кнопка «+» */
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '6px 6px 0' } },
      h('div', {},
        h('div', { className: 'screen-eyebrow' }, `${habits.length} активных`),
        h('div', { className: 'screen-title' }, 'Привычки'),
      ),
      glass({ hi: true, radius: 14, onClick: () => openHabitForm(null), style: { width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' } },
        getIcon('plus', 18, 'var(--text)', 1.8),
      ),
    ),

    /* Категории */
    ...Object.entries(byCat)
      .filter(([, arr]) => arr.length > 0)
      .map(([cat, arr]) => renderHabitCategory(cat, arr)),
  );
  return screen;
}

function renderHabitCategory(cat, habits) {
  const list = glass({ radius: 22, padding: '0', overflow: 'hidden' });
  habits.forEach((habit, i) => {
    if (i > 0) list.appendChild(h('div', { className: 'divider' }));
    list.appendChild(renderHabitListRow(habit));
  });

  return h('div', {},
    sectionLabel(CAT_LABELS[cat] || cat, String(habits.length)),
    list,
  );
}

function renderHabitListRow(habit) {
  const streak = calcStreak(habit.id);
  return h('div', {
    className: 'habit-list-row',
    onclick: () => setState({ view: 'habit_detail', viewData: habit.id }),
  },
    h('div', { className: 'cat-icon' },
      getIcon(habit.icon, 18, 'var(--muted)', 1.6),
    ),
    h('div', { style: { flex: '1', minWidth: '0' } },
      h('div', { style: { color: 'var(--text)', fontSize: '15.5px', fontWeight: '500', letterSpacing: '-0.1px' } }, habit.name),
      h('div', { style: { color: 'var(--dim)', fontSize: '12px', marginTop: '3px', fontVariantNumeric: 'tabular-nums' } },
        freqLabel(habit.frequency) + ' · лучший ' + (habit.bestStreak || 0),
      ),
    ),
    h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
      h('span', { className: 'habit-streak-big' }, String(streak)),
      h('span', { style: { color: 'var(--dim)', fontSize: '11px' } }, 'д'),
      h('button', {
        style: { width: '32px', height: '32px', background: 'none', border: 'none', display: 'flex',
          alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: '0' },
        onclick: e => { e.stopPropagation(); showHabitActions(habit); },
      }, getIcon('more', 18, 'var(--muted)', 1.6)),
    ),
  );
}

/* ════════════════════════════════════════
   ДЕТАЛЬНЫЙ ЭКРАН ПРИВЫЧКИ
   ════════════════════════════════════════ */
function renderHabitDetail(habitId) {
  const habit  = AppState.habits.find(h => h.id === habitId);
  if (!habit) { goBack(); return renderHabits(); }

  const streak = calcStreak(habitId);
  const best   = habit.bestStreak || 0;
  const heatData = buildHeatmap(habitId, 365);
  const completedDays = heatData.filter(d => d.level > 0).length;
  const yearPct = Math.round(completedDays / 365 * 100);

  const screen = h('div', { className: 'screen screen-anim' },
    /* Шапка с кнопкой назад */
    h('div', { className: 'back-header' },
      iconPill('chevronL', goBack),
      h('div', { className: 'back-header-title' },
        h('div', { className: 'back-header-eyebrow' }, CAT_LABELS[habit.category] || ''),
        h('div', { className: 'back-header-name' }, habit.name),
      ),
      iconPill('more', () => showHabitActions(habit)),
    ),

    /* Стат-плитки */
    h('div', { className: 'stat-grid-3' },
      ...[
        { v: streak, l: 'Текущий', accent: true },
        { v: best,   l: 'Лучший' },
        { v: `${yearPct}%`, l: 'За год' },
      ].map(s => glass({ radius: 18, padding: '14px 14px' },
        h('div', { style: { fontFamily: 'var(--font-num)', fontSize: '28px', fontWeight: '500',
          color: s.accent ? 'var(--accent)' : 'var(--text)', letterSpacing: '-1px', lineHeight: '1',
          fontVariantNumeric: 'tabular-nums' } }, String(s.v)),
        h('div', { style: { color: 'var(--muted)', fontSize: '11.5px', marginTop: '6px' } }, s.l),
      )),
    ),

    /* Heatmap за год */
    renderYearHeatmap(heatData),

    /* 14 последних дней */
    renderLast14Days(habitId),
  );
  return screen;
}

/* ── Heatmap за год ── */
function renderYearHeatmap(heatData) {
  // Группируем по неделям (колонки)
  const weeks = [];
  let col = [];
  const firstDow = (heatData[0].date.getDay() + 6) % 7; // 0=Mon
  for (let i = 0; i < firstDow; i++) col.push(null);
  for (const d of heatData) {
    col.push(d);
    if (col.length === 7) { weeks.push(col); col = []; }
  }
  if (col.length) weeks.push(col);

  const MONTHS = ['Я','Ф','М','А','М','И','И','А','С','О','Н','Д'];

  const mapEl = h('div', { className: 'heatmap-wrap no-scrollbar' });
  for (const wk of weeks) {
    const colEl = h('div', { className: 'heatmap-col' });
    for (let di = 0; di < 7; di++) {
      const d = wk[di];
      if (!d) { colEl.appendChild(h('div', { style: { width: '8px', height: '8px' } })); continue; }
      colEl.appendChild(h('div', { className: `heatmap-cell lv${d.level}` }));
    }
    mapEl.appendChild(colEl);
  }

  return glass({ radius: 22, padding: '16px 14px 14px' },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px 12px' } },
      h('span', { style: { color: 'var(--text)', fontSize: '14px', fontWeight: '600' } }, 'Год'),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--dim)', fontSize: '11px' } },
        h('span', {}, 'меньше'),
        ...[0,1,2,3].map(l => h('div', { style: {
          width: '9px', height: '9px', borderRadius: '2px',
          background: l === 0 ? 'var(--dim2)'
            : l === 1 ? 'color-mix(in oklch, var(--accent) 28%, var(--dim2))'
            : l === 2 ? 'color-mix(in oklch, var(--accent) 55%, var(--dim2))'
            : 'var(--accent)',
        }})),
        h('span', {}, 'больше'),
      ),
    ),
    mapEl,
    h('div', { style: { display: 'flex', justifyContent: 'space-between', padding: '10px 2px 0', color: 'var(--dim)', fontSize: '10px', letterSpacing: '0.5px' } },
      ...MONTHS.map(m => h('span', {}, m)),
    ),
  );
}

/* ── Последние 14 дней ── */
function renderLast14Days(habitId) {
  const data = buildHeatmap(habitId, 14);
  const DAYS = ['П','В','С','Ч','П','С','В'];

  return h('div', {},
    sectionLabel('Последние 14 дней'),
    glass({ radius: 22, padding: '16px 18px' },
      h('div', { className: 'days-strip' },
        ...data.map((d, i) => {
          const isToday = i === 13;
          const dow = (d.date.getDay() + 6) % 7;
          return h('div', { className: 'day-cell' },
            h('div', { style: { color: 'var(--dim)', fontSize: '9.5px', letterSpacing: '0.3px' } }, DAYS[dow]),
            h('div', { className: `day-sq ${d.level > 0 ? 'done' : ''} ${isToday ? 'today' : ''}` }),
            h('div', { style: { color: 'var(--dim)', fontSize: '9.5px', fontVariantNumeric: 'tabular-nums' } }, d.date.getDate()),
          );
        }),
      ),
    ),
  );
}

/* ════════════════════════════════════════
   HABIT CRUD — форма, действия, удаление
   ════════════════════════════════════════ */
const HABIT_ICONS = [
  'dumbbell', 'walk', 'barbell', 'book', 'language', 'brain',
  'moon', 'sparkle', 'sunrise', 'flame', 'focus', 'phoneoff',
  'clock', 'chart', 'calendar', 'shield',
];

const HABIT_CATS = [
  { key: 'health', label: 'Здоровье' },
  { key: 'work',   label: 'Работа'   },
  { key: 'growth', label: 'Развитие' },
  { key: 'sleep',  label: 'Сон'      },
];

const HABIT_FREQS = [
  { key: 'daily',    label: 'Ежедневно' },
  { key: 'weekdays', label: 'Будни'     },
  { key: '5x',       label: '5 раз'     },
];

function openHabitForm(habit) {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  const editing = !!habit;
  let nameVal  = habit ? habit.name      : '';
  let catVal   = habit ? habit.category  : 'health';
  let iconVal  = habit ? habit.icon      : 'dumbbell';
  let freqVal  = habit ? habit.frequency : 'daily';

  const nameInput = h('input', {
    type: 'text', placeholder: 'Например: Чтение 30 минут', value: nameVal, maxLength: 50,
    style: { width: '100%', background: 'transparent', border: 'none', outline: 'none',
      color: 'var(--text)', fontSize: '15px', padding: '0', fontFamily: 'inherit' },
    oninput: e => { nameVal = e.target.value; },
  });

  /* Категория */
  const catRow = h('div', { className: 'seg-ctrl' });
  function renderCatBtns() {
    catRow.innerHTML = '';
    HABIT_CATS.forEach(c => {
      const btn = h('button', {
        className: 'seg-btn' + (catVal === c.key ? ' active' : ''),
        onclick: () => { catVal = c.key; renderCatBtns(); },
      }, c.label);
      catRow.appendChild(btn);
    });
  }
  renderCatBtns();

  /* Иконка */
  const iconGrid = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '8px' } });
  function renderIconGrid() {
    iconGrid.innerHTML = '';
    HABIT_ICONS.forEach(ic => {
      const sel = ic === iconVal;
      iconGrid.appendChild(h('button', {
        style: { width: '100%', aspectRatio: '1', borderRadius: '12px', border: 'none', cursor: 'pointer',
          background: sel ? 'var(--accent)' : 'var(--icon-bg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 150ms' },
        onclick: () => { iconVal = ic; renderIconGrid(); },
      }, getIcon(ic, 18, sel ? 'var(--on-accent)' : 'var(--muted)', 1.6)));
    });
  }
  renderIconGrid();

  /* Частота */
  const freqRow = h('div', { className: 'seg-ctrl' });
  function renderFreqBtns() {
    freqRow.innerHTML = '';
    HABIT_FREQS.forEach(f => {
      const btn = h('button', {
        className: 'seg-btn' + (freqVal === f.key ? ' active' : ''),
        onclick: () => { freqVal = f.key; renderFreqBtns(); },
      }, f.label);
      freqRow.appendChild(btn);
    });
  }
  renderFreqBtns();

  const sheet = h('div', { className: 'glass', style: { borderRadius: '22px 22px 0 0', overflow: 'hidden', padding: '0', maxHeight: '90dvh', overflowY: 'auto' } },
    h('div', { style: { padding: '12px 20px 0' } },
      h('div', { style: { width: '36px', height: '4px', borderRadius: '2px', background: 'var(--dim2)', margin: '0 auto 16px' } }),
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' } },
        h('div', { style: { color: 'var(--text)', fontSize: '18px', fontWeight: '600', letterSpacing: '-0.3px' } },
          editing ? 'Редактировать' : 'Новая привычка'),
        iconPill('x', () => { ov.innerHTML = ''; }),
      ),
    ),
    glass({ radius: 16, padding: '0', overflow: 'hidden', style: { margin: '0 16px' } },
      h('div', { style: { padding: '14px 16px' } },
        h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '8px' } }, 'Название'),
        nameInput,
      ),
    ),
    h('div', { style: { padding: '16px 16px 0' } },
      h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '8px' } }, 'Категория'),
      catRow,
    ),
    h('div', { style: { padding: '16px 16px 0' } },
      h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '10px' } }, 'Иконка'),
      iconGrid,
    ),
    h('div', { style: { padding: '16px 16px 0' } },
      h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '8px' } }, 'Частота'),
      freqRow,
    ),
    h('div', { style: { display: 'flex', gap: '10px', padding: '16px',
      paddingBottom: 'max(16px, calc(env(safe-area-inset-bottom) + 16px))' } },
      h('button', {
        style: { flex: '1', padding: '14px', borderRadius: '14px', background: 'var(--glass-fill)',
          border: '0.5px solid var(--glass-border)', color: 'var(--muted)', fontSize: '15px',
          fontWeight: '500', fontFamily: 'inherit', cursor: 'pointer' },
        onclick: () => { ov.innerHTML = ''; },
      }, 'Отмена'),
      h('button', {
        className: 'btn-accent', style: { flex: '2', margin: '0' },
        onclick: () => saveHabitForm({ name: nameVal, category: catVal, icon: iconVal, frequency: freqVal }, editing ? habit : null),
      }, editing ? 'Сохранить' : 'Создать'),
    ),
  );

  const wrap = h('div', {
    style: { position: 'absolute', inset: '0', background: 'rgba(0,0,0,0.55)',
      backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' },
    onclick: e => { if (e.target === wrap) ov.innerHTML = ''; },
  }, sheet);

  ov.innerHTML = '';
  ov.appendChild(wrap);
  setTimeout(() => nameInput.focus(), 150);
}

async function saveHabitForm(data, existingHabit) {
  if (!data.name.trim()) {
    showToast({ icon: 'x', title: 'Введите название', body: 'Поле не может быть пустым' });
    return;
  }
  const ov = document.getElementById('overlay-wrap');
  const habit = {
    id:              existingHabit ? existingHabit.id : uid(),
    name:            data.name.trim(),
    category:        data.category || 'health',
    icon:            data.icon || 'dumbbell',
    frequency:       data.frequency || 'daily',
    linkedToWorkout: existingHabit ? !!existingHabit.linkedToWorkout : false,
    bestStreak:      existingHabit ? (existingHabit.bestStreak || 0) : 0,
  };
  await DB.putHabit(habit);
  if (existingHabit) {
    AppState.habits = AppState.habits.map(h => h.id === habit.id ? habit : h);
    showToast({ icon: 'check', title: 'Сохранено', body: habit.name });
    if (ov) ov.innerHTML = '';
    setState({ view: 'habit_detail', viewData: habit.id });
  } else {
    AppState.habits = [...AppState.habits, habit];
    showToast({ icon: 'check', title: 'Привычка создана', body: habit.name });
    if (ov) ov.innerHTML = '';
    setState({ tab: 'habits' });
  }
}

function showHabitActions(habit) {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  const sheet = h('div', {
    style: { position: 'absolute', inset: '0', background: 'rgba(0,0,0,0.45)',
      backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
      display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
      padding: '0 12px', paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom) + 12px))' },
    onclick: e => { if (e.target === sheet) ov.innerHTML = ''; },
  },
    glass({ radius: 22, padding: '0', overflow: 'hidden', style: { marginBottom: '10px' } },
      h('div', { style: { padding: '14px 16px 12px', borderBottom: '0.5px solid var(--glass-border)', textAlign: 'center' } },
        h('div', { style: { color: 'var(--text)', fontWeight: '500', fontSize: '14px' } }, habit.name),
        h('div', { style: { color: 'var(--dim)', fontSize: '11.5px', marginTop: '2px' } }, CAT_LABELS[habit.category] || habit.category),
      ),
      h('button', {
        style: { width: '100%', padding: '16px', background: 'none', border: 'none',
          color: 'var(--text)', fontSize: '15px', fontWeight: '500', fontFamily: 'inherit', cursor: 'pointer' },
        onclick: () => { ov.innerHTML = ''; openHabitForm(habit); },
      }, 'Редактировать'),
      h('div', { className: 'divider' }),
      h('button', {
        style: { width: '100%', padding: '16px', background: 'none', border: 'none',
          color: '#f87171', fontSize: '15px', fontWeight: '500', fontFamily: 'inherit', cursor: 'pointer' },
        onclick: () => confirmDeleteHabit(habit),
      }, 'Удалить'),
    ),
    glass({ radius: 22, padding: '0', overflow: 'hidden' },
      h('button', {
        style: { width: '100%', padding: '16px', background: 'none', border: 'none',
          color: 'var(--accent)', fontSize: '15px', fontWeight: '600', fontFamily: 'inherit', cursor: 'pointer' },
        onclick: () => { ov.innerHTML = ''; },
      }, 'Отмена'),
    ),
  );

  ov.innerHTML = '';
  ov.appendChild(sheet);
}

function confirmDeleteHabit(habit) {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  const dialog = h('div', {
    style: { position: 'absolute', inset: '0', background: 'rgba(0,0,0,0.55)',
      backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },
  },
    glass({ radius: 22, padding: '22px 20px' },
      h('div', { style: { color: 'var(--text)', fontSize: '16px', fontWeight: '600',
        letterSpacing: '-0.2px', marginBottom: '10px' } },
        `Удалить «${habit.name}»?`),
      h('div', { style: { color: 'var(--muted)', fontSize: '13.5px', lineHeight: '1.55' } },
        'История выполнений этой привычки будет удалена безвозвратно.'),
      h('div', { style: { display: 'flex', gap: '10px', marginTop: '20px' } },
        h('button', {
          style: { flex: '1', padding: '13px', borderRadius: '14px', background: 'var(--glass-fill)',
            border: '0.5px solid var(--glass-border)', color: 'var(--muted)', fontSize: '14px',
            fontWeight: '500', fontFamily: 'inherit', cursor: 'pointer' },
          onclick: () => showHabitActions(habit),
        }, 'Назад'),
        h('button', {
          style: { flex: '1', padding: '13px', borderRadius: '14px',
            background: 'rgba(248,113,113,0.18)', border: '0.5px solid rgba(248,113,113,0.35)',
            color: '#f87171', fontSize: '14px', fontWeight: '600', fontFamily: 'inherit', cursor: 'pointer' },
          onclick: async () => {
            if (ov) ov.innerHTML = '';
            await DB.deleteHabit(habit.id);
            const dates = AppState.completions[habit.id];
            if (dates) {
              for (const d of dates) await DB.setCompletion(habit.id, d, false);
              delete AppState.completions[habit.id];
            }
            AppState.habits = AppState.habits.filter(h => h.id !== habit.id);
            showToast({ icon: 'x', title: 'Удалено', body: habit.name });
            setState({ view: null, viewData: null, tab: 'habits' });
          },
        }, 'Удалить'),
      ),
    ),
  );

  ov.innerHTML = '';
  ov.appendChild(dialog);
}

/* ── Подпись частоты ── */
function freqLabel(freq) {
  switch (freq) {
    case 'daily':    return 'Ежедневно';
    case 'weekdays': return 'Будни';
    case '5x':       return '5 раз в неделю';
    default:         return freq || 'Ежедневно';
  }
}
