/* ═══════════════════════════════════════════════════
   WORKOUTS.JS — Тренировки: главная / активная / сводка / библиотека
   ═══════════════════════════════════════════════════ */

'use strict';

/* ════════════════════════════════════════
   WORKOUTS HOME
   ════════════════════════════════════════ */
function renderWorkoutsHome() {
  const workouts = AppState.workouts;

  // Статистика этой недели
  const weekStart = getWeekStart();
  const thisWeek  = workouts.filter(w => w.date >= weekStart);
  const weekStats = {
    count:   thisWeek.length,
    tonnage: thisWeek.reduce((s, w) => s + (w.totalVolume || 0), 0),
    minutes: thisWeek.reduce((s, w) => s + Math.round((w.duration || 0) / 60), 0),
    streak:  calcWeekStreak(workouts),
  };

  const screen = h('div', { className: 'screen screen-anim' },
    h('div', { className: 'screen-header' },
      h('div', { className: 'screen-eyebrow' }, formatRussianDate(new Date())),
      h('div', { className: 'screen-title' }, 'Тренировки'),
    ),

    /* Герой — кнопка старта */
    glass({ hi: true, radius: 26, padding: '22px', overflow: 'hidden',
      background: `linear-gradient(140deg, color-mix(in oklch, var(--accent) 28%, var(--glass-fill-hi)), var(--glass-fill-hi))`,
      style: { position: 'relative' },
    },
      h('div', { style: { position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%',
        background: 'radial-gradient(closest-side, color-mix(in oklch, var(--accent) 42%, transparent), transparent)',
        filter: 'blur(10px)', pointerEvents: 'none' } }),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' } },
        getIcon('barbell', 16, 'var(--accent)', 1.7),
        h('span', { style: { color: 'var(--muted)', fontSize: '12.5px', letterSpacing: '0.4px', textTransform: 'uppercase' } },
          'Начать тренировку'),
      ),
      h('div', { style: { marginTop: '14px', color: 'var(--text)', fontSize: '22px', fontWeight: '600',
        letterSpacing: '-0.3px', lineHeight: '1.25', position: 'relative' } },
        'Свободная тренировка ', h('br'), 'или выбери программу',
      ),
      h('button', { className: 'btn-accent', style: { marginTop: '18px', position: 'relative' },
        onclick: () => startWorkout(null),
      },
        getIcon('play', 16, 'var(--on-accent)', 2),
        'Начать',
      ),
    ),

    /* Горизонтальный скролл программ */
    h('div', {},
      sectionLabel('Программы'),
      h('div', { className: 'programs-scroll no-scrollbar' },
        ...PROGRAM_SEEDS.map(p => renderProgramCard(p)),
        renderCustomProgramCard(),
      ),
    ),

    /* Эта неделя */
    h('div', {},
      sectionLabel('Эта неделя'),
      glass({ radius: 22, padding: '18px 20px' },
        h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' } },
          statCell('Тренировок', weekStats.count, '', true),
          statCell('Тоннаж', (weekStats.tonnage / 1000).toFixed(1), 'т'),
          statCell('Время', Math.floor(weekStats.minutes / 60), `ч ${weekStats.minutes % 60}м`, false, true),
          statCell('Стрик недель', weekStats.streak, ''),
        ),
      ),
    ),

    /* Последние тренировки */
    workouts.length > 0 ? h('div', {},
      sectionLabel('Последние тренировки'),
      glass({ radius: 22, padding: '0', overflow: 'hidden' },
        ...workouts.slice(0, 5).map((w, i, arr) => renderRecentRow(w, i === arr.length - 1)),
      ),
    ) : null,
  );

  return screen;
}

function renderProgramCard(p) {
  return h('button', {
    style: { background: 'none', border: 'none', padding: '0', cursor: 'pointer', flexShrink: '0', scrollSnapAlign: 'start' },
    onclick: () => startWorkout(p.id),
  },
    glass({ radius: 18, padding: '14px',
      background: `linear-gradient(160deg, color-mix(in oklch, ${p.color} 18%, var(--glass-fill)), var(--glass-fill))`,
      style: { width: '152px', height: '124px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
    },
      h('div', { style: { width: '30px', height: '30px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: `color-mix(in oklch, ${p.color} 22%, transparent)`,
        border: `0.5px solid color-mix(in oklch, ${p.color} 40%, transparent)`,
        color: p.color } },
        getIcon('barbell', 15, p.color, 1.7),
      ),
      h('div', {},
        h('div', { style: { color: 'var(--text)', fontSize: '13.5px', fontWeight: '600', letterSpacing: '-0.1px', lineHeight: '1.2' } }, p.name),
        h('div', { style: { color: 'var(--muted)', fontSize: '11px', marginTop: '4px', fontVariantNumeric: 'tabular-nums' } },
          `${p.exercises.length} упр · ~${p.duration} мин`,
        ),
      ),
    ),
  );
}

function renderCustomProgramCard() {
  return h('button', {
    style: { background: 'none', border: 'none', padding: '0', cursor: 'pointer', flexShrink: '0', scrollSnapAlign: 'start' },
    onclick: () => startWorkout(null),
  },
    glass({ radius: 18,
      style: { width: '152px', height: '124px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: '8px', border: '1px dashed var(--border2)' },
    },
      h('div', { style: { width: '32px', height: '32px', borderRadius: '50%', background: 'var(--icon-bg)', color: 'var(--muted)',
        display: 'flex', alignItems: 'center', justifyContent: 'center' } },
        getIcon('plus', 16, 'var(--muted)', 1.8),
      ),
      h('div', { style: { color: 'var(--muted)', fontSize: '12.5px' } }, 'Своя программа'),
    ),
  );
}

function renderRecentRow(w, isLast) {
  const [, , day] = (w.date || '').split('-').map(Number);
  const dayOfWeek = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][new Date(w.date).getDay()];

  return h('div', { className: 'recent-row', onclick: () => showWorkoutDetail(w) },
    h('div', { className: 'recent-date-badge' },
      h('span', { style: { fontSize: '9px', letterSpacing: '0.5px', color: 'var(--dim)' } }, dayOfWeek),
      h('span', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--text)', fontVariantNumeric: 'tabular-nums', marginTop: '1px' } }, day || ''),
    ),
    h('div', { style: { flex: '1', minWidth: '0' } },
      h('div', { style: { color: 'var(--text)', fontSize: '14.5px', fontWeight: '500', letterSpacing: '-0.1px' } }, w.programName || 'Тренировка'),
      h('div', { style: { color: 'var(--dim)', fontSize: '11.5px', marginTop: '3px', fontVariantNumeric: 'tabular-nums' } },
        `${w.duration ? Math.round(w.duration/60) : 0} мин · ${(w.exercises||[]).length} упр · ${(w.totalVolume||0).toLocaleString('ru-RU')} кг`,
      ),
    ),
    getIcon('chevron', 14, 'var(--dim)', 1.6),
  );
}

function showWorkoutDetail(workout) {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  const exercises = workout.exercises || [];
  const durationMin = workout.duration ? Math.round(workout.duration / 60) : 0;

  const content = h('div', {
    style: { flex: '1', overflowY: 'auto', padding: `max(60px, calc(var(--sat) + 44px)) 18px max(32px, calc(var(--sab) + 24px))`,
      display: 'flex', flexDirection: 'column', gap: '0' },
  },
    h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' } },
      h('div', {},
        h('div', { style: { color: 'var(--dim)', fontSize: '12px', letterSpacing: '0.3px', textTransform: 'uppercase', marginBottom: '4px' } },
          workout.date ? fmtDate(workout.date) : ''),
        h('div', { style: { color: 'var(--text)', fontSize: '22px', fontWeight: '600', letterSpacing: '-0.4px' } },
          workout.programName || 'Тренировка'),
      ),
      iconPill('x', () => { ov.innerHTML = ''; }),
    ),
    glass({ radius: 22, padding: '16px 18px', style: { marginBottom: '4px' } },
      h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' } },
        summarySmallStat(durationMin ? `${durationMin}м` : '—', 'Длит.'),
        summarySmallStat(String(exercises.length), 'Упр.'),
        summarySmallStat(workout.totalVolume ? `${(workout.totalVolume/1000).toFixed(1)}т` : '0', 'Тоннаж'),
      ),
    ),
    sectionLabel('Упражнения', 'нажмите для деталей'),
    glass({ radius: 22, padding: '0', overflow: 'hidden' },
      ...exercises.map((ex, i) => {
        const exId    = ex.id || ex.exerciseId;
        const doneSets = (ex.sets || []).filter(s => s.done);
        const maxW    = doneSets.length ? Math.max(...doneSets.map(s => parseFloat(s.weight) || 0)) : 0;
        const grp     = MUSCLE_GROUPS.find(g => g.key === ex.group) || { color: '#8B8B9A', label: 'Другое' };

        return h('div', {
          style: { display: 'flex', alignItems: 'center', gap: '12px', padding: '13px 16px',
            borderTop: i > 0 ? '0.5px solid var(--glass-border)' : 'none', cursor: 'pointer' },
          onclick: () => { ov.innerHTML = ''; openExerciseDetail(exId); },
        },
          h('div', { style: { width: '32px', height: '32px', borderRadius: '9px', flexShrink: '0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `color-mix(in oklch, ${grp.color} 18%, transparent)`,
            border: `0.5px solid color-mix(in oklch, ${grp.color} 32%, transparent)` } },
            getIcon(ex.icon || 'barbell', 15, grp.color, 1.6),
          ),
          h('div', { style: { flex: '1', minWidth: '0' } },
            h('div', { style: { color: 'var(--text)', fontSize: '14.5px', fontWeight: '500',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, ex.name),
            h('div', { style: { color: 'var(--dim)', fontSize: '11.5px', marginTop: '2px',
              fontVariantNumeric: 'tabular-nums' } },
              `${doneSets.length} подх · ${maxW > 0 ? maxW + ' кг макс' : 'без данных'}`),
          ),
          getIcon('chevron', 13, 'var(--dim)', 1.6),
        );
      }),
    ),
  );

  const overlay = h('div', {
    style: { position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column',
      background: 'rgba(0,0,0,0.45)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)' },
    onclick: e => { if (e.target === overlay) ov.innerHTML = ''; },
  }, content);

  ov.innerHTML = '';
  ov.appendChild(overlay);
}

function statCell(label, value, unit, accent, small) {
  return h('div', {},
    h('div', { style: { color: 'var(--dim)', fontSize: '11px', letterSpacing: '0.4px', textTransform: 'uppercase' } }, label),
    h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '6px' } },
      h('span', { style: { fontFamily: 'var(--font-num)', fontSize: small ? '22px' : '28px', fontWeight: '500',
        color: accent ? 'var(--accent)' : 'var(--text)', letterSpacing: '-0.8px', lineHeight: '1',
        fontVariantNumeric: 'tabular-nums' } }, String(value)),
      unit ? h('span', { style: { color: 'var(--muted)', fontSize: '12px' } }, unit) : null,
    ),
  );
}

/* ════════════════════════════════════════
   СТАРТ ТРЕНИРОВКИ
   ════════════════════════════════════════ */
function startWorkout(programId) {
  const program = programId ? PROGRAM_SEEDS.find(p => p.id === programId) : null;
  const exIds   = program ? program.exercises : ['e1'];
  const exDefs  = AppState.exercises;

  const exercises = exIds.map(eid => {
    const ex = exDefs.find(e => e.id === eid) || { id: eid, name: eid, group: 'chest', icon: 'barbell' };
    return {
      ...ex,
      sets: [
        { weight: '', reps: '', done: false },
        { weight: '', reps: '', done: false },
        { weight: '', reps: '', done: false },
      ],
    };
  });

  const session = {
    programId,
    programName: program ? program.name : 'Свободная тренировка',
    startTs:     Date.now(),
    startTime:   new Date().toISOString(),
    pausedAt:    null,
    totalPausedMs: 0,
    paused:      false,
    exercises,
  };

  AppState.activeSession = session;
  saveSession();
  setState({ workoutStage: 'active', tab: 'workouts' });
}

/* ════════════════════════════════════════
   АКТИВНАЯ ТРЕНИРОВКА
   ════════════════════════════════════════ */
function renderActiveWorkout() {
  const session  = AppState.activeSession;
  if (!session) { setState({ workoutStage: 'home' }); return renderWorkoutsHome(); }

  const paused   = session.paused;
  const elapsed  = getElapsedSec(session);

  const statusDot  = h('div', { className: 'status-dot' + (paused ? ' paused' : '') });
  const statusText = h('span', {}, paused ? 'На паузе' : 'Тренировка идёт');
  const timerEl    = h('div', { className: 'workout-timer' }, fmtTime(elapsed));

  // Сохраняем refs для обновления без перерисовки
  setTimeout(() => attachWorkoutTimerEl(timerEl, statusDot, statusText), 0);

  const screen = h('div', { className: 'screen screen-anim' },
    /* Шапка: завершить | таймер | пауза */
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '4px' } },
      iconPill('stop', finishWorkout, { iconSize: 16 }),
      h('div', { style: { flex: '1', textAlign: 'center' } },
        timerEl,
        h('div', { className: 'workout-status', style: { color: paused ? 'var(--muted)' : 'var(--accent)' } },
          statusDot, statusText,
        ),
      ),
      h('button', {
        className: 'glass glass-hi icon-pill',
        style: { width: '42px', height: '42px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
        onclick: () => { paused ? resumeWorkout() : pauseWorkout(); render(); },
      },
        getIcon(paused ? 'play' : 'pause', 16, paused ? 'var(--accent)' : 'var(--text)', 1.8),
      ),
    ),

    /* Упражнения */
    ...session.exercises.map((ex, i) => renderExerciseCard(ex, i)),

    /* Добавить упражнение */
    h('button', { style: { background: 'none', border: 'none', padding: '0', cursor: 'pointer', width: '100%' },
      onclick: () => { AppState.libraryOpen = true; renderLibraryOverlay(); },
    },
      glass({ radius: 18, padding: '14px 16px', style: {
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        color: 'var(--muted)', border: '1px dashed var(--border2)',
      }},
        getIcon('plus', 16, 'var(--muted)', 1.7),
        h('span', { style: { fontSize: '14px', fontWeight: '500' } }, 'Добавить упражнение'),
      ),
    ),

    /* Завершить */
    h('button', { className: 'btn-accent', style: { marginTop: '4px' }, onclick: finishWorkout },
      'Завершить тренировку',
    ),
  );

  return screen;
}

function renderExerciseCard(ex, exIdx) {
  const group = MUSCLE_GROUPS.find(g => g.key === ex.group) || { color: 'var(--accent)', label: '' };

  return glass({ radius: 20, padding: '16px 16px 14px' },
    /* Заголовок упражнения */
    h('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } },
      h('div', { style: { width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0',
        background: `color-mix(in oklch, ${group.color} 18%, transparent)`,
        border: `0.5px solid color-mix(in oklch, ${group.color} 35%, transparent)`,
        color: group.color } },
        getIcon(ex.icon || 'barbell', 18, group.color, 1.6),
      ),
      h('div', { style: { flex: '1', minWidth: '0' } },
        h('div', { style: { color: 'var(--text)', fontSize: '15px', fontWeight: '600', letterSpacing: '-0.1px' } }, ex.name),
        h('div', { style: { color: 'var(--dim)', fontSize: '11.5px', marginTop: '2px' } }, group.label),
      ),
      h('button', { style: { width: '30px', height: '30px', background: 'none', border: 'none', color: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
        onclick: () => showToast({ icon: 'more', title: 'Опции', body: 'Удалить / Заменить' }),
      }, getIcon('more', 18, 'var(--muted)', 1.6)),
    ),

    /* Таблица подходов */
    h('div', { style: { marginTop: '14px' } },
      /* Заголовки колонок */
      h('div', { style: { display: 'grid', gridTemplateColumns: '24px 1fr 1fr 32px', gap: '8px',
        padding: '0 4px 8px', color: 'var(--dim)', fontSize: '10.5px', letterSpacing: '0.5px', textTransform: 'uppercase' } },
        h('span', {}, '№'), h('span', { style: { textAlign: 'center' } }, 'Вес (кг)'),
        h('span', { style: { textAlign: 'center' } }, 'Повторы'), h('span', {}),
      ),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
        ...ex.sets.map((s, si) => renderSetRow(s, exIdx, si)),
      ),
      /* + Подход */
      h('button', {
        style: { marginTop: '8px', width: '100%', background: 'none', border: '1px dashed var(--border)',
          padding: '8px 12px', borderRadius: '10px', cursor: 'pointer',
          color: 'var(--muted)', fontSize: '12.5px', fontWeight: '500', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' },
        onclick: () => addSet(exIdx),
      },
        getIcon('plus', 12, 'var(--muted)', 1.8), 'Подход',
      ),
    ),
  );
}

function renderSetRow(s, exIdx, setIdx) {
  const done = s.done;
  const row  = h('div', { className: 'set-row' + (done ? ' done' : '') },
    h('span', { style: { color: done ? 'var(--accent)' : 'var(--muted)', fontSize: '13px', fontWeight: '600',
      fontFamily: 'var(--font-num)', fontVariantNumeric: 'tabular-nums' } }, String(setIdx + 1)),
    h('input', { type: 'text', inputMode: 'decimal', className: 'set-input', value: s.weight,
      placeholder: '0',
      onchange: e => updateSet(exIdx, setIdx, 'weight', e.target.value),
    }),
    h('input', { type: 'text', inputMode: 'numeric', className: 'set-input', value: s.reps,
      placeholder: '0',
      onchange: e => updateSet(exIdx, setIdx, 'reps', e.target.value),
    }),
    h('button', {
      style: { width: '26px', height: '26px', borderRadius: '50%',
        border: `1.5px solid ${done ? 'var(--accent)' : 'var(--border2)'}`,
        background: done ? 'var(--accent)' : 'transparent',
        cursor: 'pointer', padding: '0',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: done ? '0 0 0 4px color-mix(in oklch, var(--accent) 14%, transparent)' : 'none',
        transition: 'all 180ms' },
      onclick: () => toggleSet(exIdx, setIdx),
    }, done ? getIcon('check', 13, 'var(--on-accent)', 2.4) : null),
  );
  return row;
}

/* ── Мутации сессии ── */
function toggleSet(exIdx, setIdx) {
  const s   = AppState.activeSession;
  const exs = s.exercises.map((ex, i) => {
    if (i !== exIdx) return ex;
    const sets = ex.sets.map((set, j) =>
      j === setIdx ? { ...set, done: !set.done } : set
    );
    return { ...ex, sets };
  });
  AppState.activeSession = { ...s, exercises: exs };
  saveSession();
  render();

  // Открываем таймер отдыха если подход отмечен
  const wasUndone = !s.exercises[exIdx].sets[setIdx].done;
  if (wasUndone) openRestTimer(AppState.settings.restTimer || 90);
}

function addSet(exIdx) {
  const s   = AppState.activeSession;
  const exs = s.exercises.map((ex, i) => {
    if (i !== exIdx) return ex;
    const last = ex.sets[ex.sets.length - 1] || { weight: '', reps: '' };
    return { ...ex, sets: [...ex.sets, { weight: last.weight, reps: last.reps, done: false }] };
  });
  AppState.activeSession = { ...s, exercises: exs };
  saveSession();
  render();
}

function updateSet(exIdx, setIdx, field, value) {
  const s   = AppState.activeSession;
  const exs = s.exercises.map((ex, i) => {
    if (i !== exIdx) return ex;
    const sets = ex.sets.map((set, j) => j === setIdx ? { ...set, [field]: value } : set);
    return { ...ex, sets };
  });
  AppState.activeSession = { ...s, exercises: exs };
  saveSession();
}

function finishWorkout() {
  setState({ workoutStage: 'summary' });
}

/* ════════════════════════════════════════
   СВОДКА ТРЕНИРОВКИ
   ════════════════════════════════════════ */
function renderWorkoutSummary() {
  const session = AppState.activeSession;
  if (!session) { setState({ workoutStage: 'home' }); return renderWorkoutsHome(); }

  const elapsed    = getElapsedSec(session);
  const doneSets   = session.exercises.flatMap(ex => ex.sets.filter(s => s.done));
  const totalVol   = doneSets.reduce((s, set) => s + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0);
  const totalSets  = doneSets.length;

  // Считаем PR
  const prs    = calcPRs();
  const newPRs = [];
  for (const ex of session.exercises) {
    for (const s of ex.sets.filter(s => s.done && s.weight && s.reps)) {
      const vol = Number(s.weight) * Number(s.reps);
      if (!prs[ex.id] || vol > (prs[ex.id]?.volume || 0)) {
        if (!newPRs.find(p => p.exId === ex.id)) {
          newPRs.push({ exId: ex.id, name: ex.name, weight: Number(s.weight), unit: 'кг' });
        }
      }
    }
  }

  let noteVal = '';
  const screen = h('div', { className: 'screen screen-anim' },
    /* Шапка */
    h('div', { className: 'back-header' },
      iconPill('x', () => { setState({ workoutStage: 'home' }); AppState.activeSession = null; saveSession(); }),
      h('div', { className: 'back-header-title' },
        h('div', { className: 'back-header-eyebrow' }, 'Сводка'),
        h('div', { className: 'back-header-name' }, session.programName),
      ),
    ),

    /* Герой-тоннаж */
    glass({ hi: true, radius: 22, padding: '22px',
      background: `linear-gradient(140deg, color-mix(in oklch, var(--accent) 18%, var(--glass-fill-hi)), var(--glass-fill-hi))`,
      overflow: 'hidden' },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
        getIcon('barbell', 14, 'var(--accent)', 1.7),
        h('span', { style: { color: 'var(--muted)', fontSize: '12px', letterSpacing: '0.4px', textTransform: 'uppercase' } }, 'Общий тоннаж'),
      ),
      h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '12px' } },
        h('span', { className: 'summary-tonnage' }, totalVol.toLocaleString('ru-RU')),
        h('span', { style: { color: 'var(--muted)', fontSize: '16px' } }, 'кг'),
      ),
      h('div', { style: { marginTop: '18px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px',
        paddingTop: '16px', borderTop: '0.5px solid var(--glass-border)' } },
        summarySmallStat(fmtTime(elapsed).slice(3), 'Длительность'),
        summarySmallStat(String(session.exercises.length), 'Упражнений'),
        summarySmallStat(String(totalSets), 'Подходов'),
      ),
    ),

    /* PR */
    newPRs.length > 0 ? h('div', {},
      sectionLabel('Личные рекорды', String(newPRs.length)),
      glass({ radius: 22, padding: '0', overflow: 'hidden' },
        ...newPRs.map((pr, i) => h('div', {
          style: { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px',
            borderTop: i > 0 ? '0.5px solid var(--glass-border)' : 'none' } },
          h('div', { style: { width: '34px', height: '34px', borderRadius: '10px', flexShrink: '0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'color-mix(in oklch, var(--accent) 22%, transparent)',
            border: '0.5px solid color-mix(in oklch, var(--accent) 40%, transparent)', color: 'var(--accent)' } },
            getIcon('trendUp', 16, 'var(--accent)', 1.8),
          ),
          h('div', { style: { flex: '1' } },
            h('div', { style: { color: 'var(--text)', fontSize: '14.5px', fontWeight: '600' } }, pr.name),
          ),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
            h('span', { style: { fontFamily: 'var(--font-num)', fontSize: '22px', fontWeight: '600',
              color: 'var(--text)', fontVariantNumeric: 'tabular-nums' } }, String(pr.weight)),
            h('span', { style: { color: 'var(--dim)', fontSize: '11px' } }, pr.unit),
            h('span', { className: 'pr-badge' }, 'PR'),
          ),
        ))
      ),
    ) : null,

    /* Заметка */
    h('div', {},
      sectionLabel('Заметка'),
      glass({ radius: 20, padding: '14px 16px' },
        h('textarea', {
          placeholder: 'Самочувствие, комментарии...',
          style: { width: '100%', minHeight: '70px', resize: 'none', lineHeight: '1.5',
            fontSize: '14px', letterSpacing: '-0.1px', color: 'var(--text)' },
          onchange: e => { noteVal = e.target.value; },
        }),
      ),
    ),

    /* Сохранить */
    h('button', { className: 'btn-accent',
      onclick: () => saveWorkout(totalVol, noteVal, newPRs),
    }, 'Сохранить'),

    /* Привычка засчитана */
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
      color: 'var(--accent)', fontSize: '11.5px', letterSpacing: '0.2px' } },
      getIcon('check', 12, 'var(--accent)', 2),
      h('span', {}, 'Привычка «Тренировка» засчитана'),
    ),
  );
  return screen;
}

function summarySmallStat(v, l) {
  return h('div', {},
    h('div', { style: { fontFamily: 'var(--font-num)', fontSize: '18px', fontWeight: '600',
      color: 'var(--text)', letterSpacing: '-0.4px', fontVariantNumeric: 'tabular-nums' } }, v),
    h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', marginTop: '3px', letterSpacing: '0.3px' } }, l),
  );
}

async function saveWorkout(totalVol, note, newPRs) {
  const session = AppState.activeSession;
  const elapsed = getElapsedSec(session);

  const workout = {
    id:          uid(),
    date:        todayStr(),
    startTime:   session.startTime,
    programName: session.programName,
    duration:    elapsed,
    exercises:   session.exercises,
    notes:       note,
    totalVolume: totalVol,
    prs:         newPRs,
  };

  await DB.putWorkout(workout);
  AppState.workouts = [workout, ...AppState.workouts];

  // Автоотметка привычки «Тренировка» (linkedToWorkout)
  const linked = AppState.habits.filter(h => h.linkedToWorkout);
  const today  = todayStr();
  for (const h of linked) {
    if (!AppState.completions[h.id]) AppState.completions[h.id] = new Set();
    AppState.completions[h.id].add(today);
    await DB.setCompletion(h.id, today, true);
  }

  AppState.activeSession = null;
  saveSession();
  stopWorkoutTickLoop();

  showToast({ icon: 'check', title: 'Тренировка сохранена', body: `Привычка «Тренировка» засчитана` });
  setState({ workoutStage: 'home', tab: 'today' });
  setTimeout(runAchievementCheck, 200);
}

/* ════════════════════════════════════════
   БИБЛИОТЕКА УПРАЖНЕНИЙ (оверлей)
   ════════════════════════════════════════ */
function renderLibraryOverlay() {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  let query  = '';
  let filter = 'all';

  function buildList() {
    const ex = AppState.exercises.filter(e => {
      const q = !query || e.name.toLowerCase().includes(query.toLowerCase());
      const g = filter === 'all' || e.group === filter;
      return q && g;
    });

    const listEl = glass({ radius: 20, padding: '0', overflow: 'hidden' });
    listEl.classList.add('ex-list');

    if (ex.length === 0) {
      listEl.appendChild(h('div', { style: { padding: '40px 16px', textAlign: 'center', color: 'var(--muted)', fontSize: '13px' } }, 'Ничего не найдено'));
    } else {
      ex.forEach((e, i) => {
        const grp = MUSCLE_GROUPS.find(g => g.key === e.group) || { color: '#8B8B9A', label: 'Другое' };
        if (i > 0) listEl.appendChild(h('div', { className: 'divider' }));

        let _lpFired = false, _lpTimer = null;
        const row = h('div', {
          style: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', cursor: 'pointer' },
          onclick: () => { if (!_lpFired) pickExercise(e); _lpFired = false; },
        },
          h('div', { style: { width: '32px', height: '32px', borderRadius: '9px', flexShrink: '0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `color-mix(in oklch, ${grp.color} 18%, transparent)`,
            border: `0.5px solid color-mix(in oklch, ${grp.color} 32%, transparent)` } },
            getIcon(e.icon || 'barbell', 16, grp.color, 1.6),
          ),
          h('div', { style: { flex: '1', minWidth: '0' } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px',
              color: 'var(--text)', fontSize: '14.5px', fontWeight: '500' } },
              e.name,
              e.isCustom ? h('span', { style: {
                display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%',
                background: 'var(--accent)', flexShrink: '0',
              }}) : null,
            ),
            h('div', { style: { color: 'var(--dim)', fontSize: '11.5px', marginTop: '2px' } }, grp.label),
          ),
          e.isCustom
            ? h('button', {
                style: { width: '32px', height: '32px', background: 'none', border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', flexShrink: '0' },
                onclick: ev => { ev.stopPropagation(); showExerciseActions(e, true); },
              }, getIcon('more', 18, 'var(--muted)', 1.6))
            : h('div', { style: { flexShrink: '0' } }, getIcon('plus', 16, 'var(--muted)', 1.7)),
        );
        row.addEventListener('touchstart', () => {
          _lpFired = false;
          _lpTimer = setTimeout(() => {
            _lpFired = true; _lpTimer = null;
            closeLibrary();
            openExerciseDetail(e.id);
          }, 500);
        }, { passive: true });
        row.addEventListener('touchend',  () => { if (_lpTimer) { clearTimeout(_lpTimer); _lpTimer = null; } }, { passive: true });
        row.addEventListener('touchmove', () => { if (_lpTimer) { clearTimeout(_lpTimer); _lpTimer = null; } }, { passive: true });
        listEl.appendChild(row);
      });
    }
    return listEl;
  }

  function rebuildList() {
    const old = ov.querySelector('.ex-list');
    if (old) old.replaceWith(buildList());
  }

  function rebuildChips() {
    const chips = ov.querySelector('.chips-wrap');
    if (!chips) return;
    chips.innerHTML = '';
    [{ key: 'all', label: 'Все' }, ...MUSCLE_GROUPS].forEach(g => {
      chips.appendChild(h('button', {
        className: 'filter-chip' + (filter === g.key ? ' active' : ''),
        onclick: () => { filter = g.key; rebuildChips(); rebuildList(); },
      }, g.label));
    });
  }

  const searchInput = h('input', {
    type: 'text', placeholder: 'Поиск...',
    style: { flex: '1', fontSize: '14.5px', letterSpacing: '-0.1px', color: 'var(--text)' },
    oninput: e => { query = e.target.value; rebuildList(); },
  });

  const chipsWrap = h('div', { className: 'chips-wrap no-scrollbar',
    style: { display: 'flex', gap: '6px', overflowX: 'auto', margin: '0 -18px', padding: '2px 18px 4px' } },
    ...[{ key: 'all', label: 'Все' }, ...MUSCLE_GROUPS].map(g =>
      h('button', { className: 'filter-chip' + (filter === g.key ? ' active' : ''),
        onclick: () => { filter = g.key; rebuildChips(); rebuildList(); },
      }, g.label)
    ),
  );

  const listEl = buildList();

  const createBtn = h('button', {
    style: {
      width: '100%', background: 'none', fontFamily: 'inherit',
      border: '1.5px solid var(--accent)', borderRadius: '14px',
      padding: '12px 16px', cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
      color: 'var(--accent)', fontSize: '14px', fontWeight: '600',
    },
    onclick: () => openExerciseForm(null, true),
  },
    getIcon('plus', 16, 'var(--accent)', 2),
    'Создать своё упражнение',
  );

  const content = h('div', {
    style: { flex: '1', overflowY: 'auto', padding: '60px 18px 28px',
      display: 'flex', flexDirection: 'column', gap: '14px' },
  },
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
      h('div', { style: { color: 'var(--text)', fontSize: '22px', fontWeight: '600', letterSpacing: '-0.3px' } }, 'Упражнения'),
      iconPill('x', closeLibrary),
    ),
    glass({ radius: 14, padding: '10px 14px' },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
        getIcon('search', 16, 'var(--muted)', 1.7),
        searchInput,
      ),
    ),
    chipsWrap,
    createBtn,
    listEl,
  );

  const overlay = h('div', {
    style: { position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column',
      background: 'rgba(0,0,0,0.45)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)' },
  }, content);

  ov.innerHTML = '';
  ov.appendChild(overlay);
}

function closeLibrary() {
  const ov = document.getElementById('overlay-wrap');
  if (ov) ov.innerHTML = '';
}

/* ════════════════════════════════════════
   СВОИ УПРАЖНЕНИЯ — форма, действия, удаление
   ════════════════════════════════════════ */

/* Переход «назад» после редактирования */
function afterExerciseEdit(fromLibrary) {
  if (fromLibrary) {
    renderLibraryOverlay();
  } else {
    closeLibrary();
    render();
  }
}

/* Форма создания / редактирования (bottom sheet) */
function openExerciseForm(exercise, fromLibrary) {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  const editing = !!exercise;
  let nameVal  = exercise ? exercise.name  : '';
  let groupVal = exercise ? (exercise.group || 'other') : 'other';
  let typeVal  = exercise ? (exercise.trackType || 'weight') : 'weight';

  const GRP_LABELS = {
    chest:'Грудь', back:'Спина', legs:'Ноги', shoulders:'Плечи',
    arms:'Руки', core:'Кор', cardio:'Кардио', other:'Другое',
  };

  const nameInput = h('input', {
    type: 'text',
    placeholder: 'Например: Болгарский сплит',
    style: {
      width: '100%', background: 'transparent', border: 'none', outline: 'none',
      color: 'var(--text)', fontSize: '15px', padding: '0', fontFamily: 'inherit',
    },
    oninput: e => { nameVal = e.target.value; },
  });
  nameInput.value = nameVal;

  const groupSel = h('select', {
    style: {
      flex: '1', background: 'transparent', border: 'none', outline: 'none',
      color: 'var(--text)', fontSize: '14.5px', cursor: 'pointer',
      textAlign: 'right', direction: 'rtl', fontFamily: 'inherit',
    },
    onchange: e => { groupVal = e.target.value; },
  },
    ...Object.entries(GRP_LABELS).map(([k, label]) =>
      h('option', { value: k, selected: k === groupVal }, label)
    ),
  );

  function makeTypeBtn(val, label) {
    const btn = h('button', {
      className: 'seg-btn' + (typeVal === val ? ' active' : ''),
      onclick: () => {
        typeVal = val;
        typeWrap.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      },
    }, label);
    return btn;
  }
  const typeWrap = h('div', { className: 'seg-ctrl' },
    makeTypeBtn('weight', 'Вес × повторы'),
    makeTypeBtn('time',   'Только время'),
  );

  const sheet = h('div', { className: 'glass', style: {
    borderRadius: '22px 22px 0 0', overflow: 'hidden', padding: '0',
  }},
    h('div', { style: { padding: '12px 20px 0' } },
      h('div', { style: { width: '36px', height: '4px', borderRadius: '2px',
        background: 'var(--dim2)', margin: '0 auto 16px' } }),
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' } },
        h('div', { style: { color: 'var(--text)', fontSize: '18px', fontWeight: '600', letterSpacing: '-0.3px' } },
          editing ? 'Редактировать' : 'Своё упражнение'),
        iconPill('x', () => afterExerciseEdit(fromLibrary)),
      ),
    ),

    glass({ radius: 16, padding: '0', overflow: 'hidden', style: { margin: '0 16px' } },
      h('div', { style: { padding: '14px 16px' } },
        h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', letterSpacing: '0.5px',
          textTransform: 'uppercase', marginBottom: '8px' } }, 'Название'),
        nameInput,
      ),
      h('div', { className: 'divider' }),
      h('div', { style: { display: 'flex', alignItems: 'center', padding: '12px 16px', gap: '8px' } },
        h('div', { style: { color: 'var(--text)', fontSize: '14.5px', fontWeight: '500', flex: '1' } }, 'Группа мышц'),
        groupSel,
        getIcon('chevron', 12, 'var(--dim)', 1.5),
      ),
    ),

    h('div', { style: { padding: '14px 16px 0' } },
      h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', letterSpacing: '0.5px',
        textTransform: 'uppercase', marginBottom: '8px' } }, 'Тип учёта'),
      typeWrap,
    ),

    h('div', { style: { display: 'flex', gap: '10px', padding: '16px',
      paddingBottom: 'max(16px, calc(env(safe-area-inset-bottom) + 16px))' } },
      h('button', {
        style: { flex: '1', padding: '14px', borderRadius: '14px',
          background: 'var(--glass-fill)', border: '0.5px solid var(--glass-border)',
          color: 'var(--muted)', fontSize: '15px', fontWeight: '500',
          fontFamily: 'inherit', cursor: 'pointer' },
        onclick: () => afterExerciseEdit(fromLibrary),
      }, 'Отмена'),
      h('button', {
        className: 'btn-accent', style: { flex: '2', margin: '0' },
        onclick: () => saveCustomExercise(nameVal, groupVal, typeVal, editing ? exercise.id : null, fromLibrary),
      }, editing ? 'Сохранить' : 'Создать'),
    ),
  );

  const wrap = h('div', {
    style: { position: 'absolute', inset: '0',
      background: 'rgba(0,0,0,0.55)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' },
    onclick: e => { if (e.target === wrap) afterExerciseEdit(fromLibrary); },
  }, sheet);

  ov.innerHTML = '';
  ov.appendChild(wrap);
  setTimeout(() => nameInput.focus(), 150);
}

async function saveCustomExercise(name, group, trackType, editingId, fromLibrary) {
  if (!name.trim()) {
    showToast({ icon: 'x', title: 'Введите название', body: 'Поле не может быть пустым' });
    return;
  }
  const iconMap = {
    chest:'chest', back:'back', legs:'legs', shoulders:'barbell',
    arms:'dumbbell', core:'core', cardio:'cardio', other:'dumbbell',
  };
  const exercise = {
    id:        editingId || uid(),
    name:      name.trim(),
    group:     group || 'other',
    icon:      iconMap[group] || 'dumbbell',
    isCustom:  true,
    trackType: trackType || 'weight',
  };
  await DB.putExercise(exercise);
  if (editingId) {
    AppState.exercises = AppState.exercises.map(e => e.id === editingId ? exercise : e);
  } else {
    AppState.exercises = [...AppState.exercises, exercise];
  }
  showToast({ icon: 'check', title: editingId ? 'Упражнение обновлено' : 'Упражнение создано', body: exercise.name });
  afterExerciseEdit(fromLibrary);
}

/* Меню действий для своего упражнения */
function showExerciseActions(exercise, fromLibrary) {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  const sheet = h('div', {
    style: { position: 'absolute', inset: '0',
      background: 'rgba(0,0,0,0.45)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
      padding: '0 12px',
      paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom) + 12px))' },
    onclick: e => { if (e.target === sheet) afterExerciseEdit(fromLibrary); },
  },
    glass({ radius: 22, padding: '0', overflow: 'hidden', style: { marginBottom: '10px' } },
      h('div', { style: { padding: '14px 16px 12px', borderBottom: '0.5px solid var(--glass-border)', textAlign: 'center' } },
        h('div', { style: { color: 'var(--text)', fontWeight: '500', fontSize: '14px',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, exercise.name),
        h('div', { style: { color: 'var(--dim)', fontSize: '11.5px', marginTop: '2px' } }, 'Своё упражнение'),
      ),
      h('button', {
        style: { width: '100%', padding: '16px', background: 'none', border: 'none',
          color: 'var(--text)', fontSize: '15px', fontWeight: '500',
          fontFamily: 'inherit', cursor: 'pointer' },
        onclick: () => openExerciseForm(exercise, fromLibrary),
      }, 'Редактировать'),
      h('div', { className: 'divider' }),
      h('button', {
        style: { width: '100%', padding: '16px', background: 'none', border: 'none',
          color: '#f87171', fontSize: '15px', fontWeight: '500',
          fontFamily: 'inherit', cursor: 'pointer' },
        onclick: () => confirmDeleteExercise(exercise, fromLibrary),
      }, 'Удалить'),
    ),
    glass({ radius: 22, padding: '0', overflow: 'hidden' },
      h('button', {
        style: { width: '100%', padding: '16px', background: 'none', border: 'none',
          color: 'var(--accent)', fontSize: '15px', fontWeight: '600',
          fontFamily: 'inherit', cursor: 'pointer' },
        onclick: () => afterExerciseEdit(fromLibrary),
      }, 'Отмена'),
    ),
  );

  ov.innerHTML = '';
  ov.appendChild(sheet);
}

/* Диалог подтверждения удаления */
function confirmDeleteExercise(exercise, fromLibrary) {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  const dialog = h('div', {
    style: { position: 'absolute', inset: '0',
      background: 'rgba(0,0,0,0.55)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },
  },
    glass({ radius: 22, padding: '22px 20px' },
      h('div', { style: { color: 'var(--text)', fontSize: '16px', fontWeight: '600',
        letterSpacing: '-0.2px', marginBottom: '10px' } },
        `Удалить «${exercise.name}»?`),
      h('div', { style: { color: 'var(--muted)', fontSize: '13.5px', lineHeight: '1.55' } },
        'История тренировок с этим упражнением сохранится.'),
      h('div', { style: { display: 'flex', gap: '10px', marginTop: '20px' } },
        h('button', {
          style: { flex: '1', padding: '13px', borderRadius: '14px',
            background: 'var(--glass-fill)', border: '0.5px solid var(--glass-border)',
            color: 'var(--muted)', fontSize: '14px', fontWeight: '500',
            fontFamily: 'inherit', cursor: 'pointer' },
          onclick: () => showExerciseActions(exercise, fromLibrary),
        }, 'Назад'),
        h('button', {
          style: { flex: '1', padding: '13px', borderRadius: '14px',
            background: 'rgba(248,113,113,0.18)', border: '0.5px solid rgba(248,113,113,0.35)',
            color: '#f87171', fontSize: '14px', fontWeight: '600',
            fontFamily: 'inherit', cursor: 'pointer' },
          onclick: async () => {
            await DB.deleteExercise(exercise.id);
            AppState.exercises = AppState.exercises.filter(e => e.id !== exercise.id);
            showToast({ icon: 'x', title: 'Удалено', body: exercise.name });
            afterExerciseEdit(fromLibrary);
          },
        }, 'Удалить'),
      ),
    ),
  );

  ov.innerHTML = '';
  ov.appendChild(dialog);
}

function pickExercise(ex) {
  const s   = AppState.activeSession;
  const exs = [...s.exercises, {
    ...ex,
    sets: [{ weight: '', reps: '', done: false }],
  }];
  AppState.activeSession = { ...s, exercises: exs };
  saveSession();
  closeLibrary();
  render();
}

/* ── Вспомогательные ── */
function getWeekStart() {
  const d = new Date();
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - day + 1);
  return dateStr(d);
}

function calcWeekStreak(workouts) {
  // Считаем сколько недель подряд была хотя бы одна тренировка
  let streak = 0;
  const d = new Date();
  for (let w = 0; w < 52; w++) {
    const wEnd = new Date(d); wEnd.setDate(d.getDate() - w * 7);
    const wStart = new Date(wEnd); wStart.setDate(wEnd.getDate() - 6);
    const ws = dateStr(wStart);
    const we = dateStr(wEnd);
    const hasWorkout = workouts.some(wo => wo.date >= ws && wo.date <= we);
    if (hasWorkout) streak++;
    else if (w > 0) break;
  }
  return streak;
}
