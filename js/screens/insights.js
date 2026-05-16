/* ═══════════════════════════════════════════════════
   INSIGHTS.JS — экран «Статистика»
   ═══════════════════════════════════════════════════ */

'use strict';

function renderInsights() {
  const mode = AppState.insightsMode || 'habits';

  const seg = h('div', { className: 'seg-ctrl', style: { margin: '0 6px' } },
    ...[['habits','Привычки'],['workouts','Тренировки']].map(([k, label]) =>
      h('button', {
        className: 'seg-btn' + (mode === k ? ' active' : ''),
        onclick: () => setState({ insightsMode: k }),
      }, label)
    )
  );

  const content = mode === 'habits' ? renderHabitsInsights() : renderWorkoutsInsights();

  return h('div', { className: 'screen screen-anim' },
    h('div', { style: { padding: '6px 6px 0' } },
      h('div', { className: 'screen-eyebrow' }, 'Аналитика'),
      h('div', { className: 'screen-title' }, 'Статистика'),
    ),
    seg,
    content,
  );
}

/* ════════════════════════════════════════
   РЕЖИМ: ПРИВЫЧКИ
   ════════════════════════════════════════ */
function renderHabitsInsights() {
  return h('div', {},
    renderAchievementsSummary(),
    renderMonthlyCompletion(),
    renderDowBarChart(),
    renderBestWorstHabits(),
    renderSixMonthHeatmap(),
  );
}

/* ── Карточка достижений ── */
function renderAchievementsSummary() {
  const unlocked = AppState.achievements.filter(a => a.unlockedAt);
  const total    = AppState.achievements.length;

  const icons = unlocked.slice(0, 4).map(a =>
    glass({ radius: 10, padding: '8px',
      style: { display: 'flex', alignItems: 'center', justifyContent: 'center' }
    },
      getIcon(a.icon || 'diamond', 20, 'var(--accent)', 1.6),
    )
  );

  // Fill remaining slots with dim placeholders
  while (icons.length < 4) {
    icons.push(
      h('div', { style: {
        width: '36px', height: '36px', borderRadius: '10px',
        background: 'var(--glass-fill)', border: '1px solid var(--glass-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }},
        h('div', { style: { width: '10px', height: '10px', borderRadius: '50%', background: 'var(--dim2)' } })
      )
    );
  }

  return h('div', {},
    sectionLabel('Достижения', `${unlocked.length} / ${total}`),
    glass({ radius: 22, padding: '16px 18px' },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
        h('div', { style: { display: 'flex', gap: '8px' } }, ...icons),
        h('button', {
          style: { background: 'none', border: 'none', color: 'var(--accent)', fontSize: '13px', cursor: 'pointer', padding: '0' },
          onclick: () => setState({ view: 'achievements' }),
        }, 'Все →'),
      ),
      h('div', { style: { marginTop: '14px', color: 'var(--muted)', fontSize: '12.5px' } },
        unlocked.length === 0
          ? 'Выполняйте привычки, чтобы разблокировать достижения'
          : `${unlocked.length} из ${total} разблокировано`,
      ),
    ),
  );
}

/* ── Выполнение за месяц ── */
function renderMonthlyCompletion() {
  const today = new Date();
  const habits = AppState.habits;
  if (!habits.length) return h('div', {});

  // Этот месяц
  const yr = today.getFullYear(), mo = today.getMonth();
  const daysInMonth = new Date(yr, mo + 1, 0).getDate();
  const daysPassed  = today.getDate();

  let thisMonthDone = 0;
  for (const hab of habits) {
    const comp = AppState.completions[hab.id] || new Set();
    for (let d = 1; d <= daysPassed; d++) {
      const ds = `${yr}-${String(mo + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      if (comp.has(ds)) thisMonthDone++;
    }
  }
  const possible = daysPassed * habits.length;
  const pct = possible > 0 ? Math.round(thisMonthDone / possible * 100) : 0;

  // Прошлый месяц
  const prevMo = new Date(yr, mo - 1, 1);
  const pYr = prevMo.getFullYear(), pM = prevMo.getMonth();
  const daysInPrev = new Date(pYr, pM + 1, 0).getDate();
  let prevDone = 0;
  for (const hab of habits) {
    const comp = AppState.completions[hab.id] || new Set();
    for (let d = 1; d <= daysInPrev; d++) {
      const ds = `${pYr}-${String(pM + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      if (comp.has(ds)) prevDone++;
    }
  }
  const prevPossible = daysInPrev * habits.length;
  const prevPct = prevPossible > 0 ? Math.round(prevDone / prevPossible * 100) : 0;
  const delta = pct - prevPct;

  const MONTHS_RU = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];

  return h('div', {},
    sectionLabel('Этот месяц'),
    glass({ radius: 22, padding: '20px 20px' },
      h('div', { style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' } },
        h('div', {},
          h('div', { style: { fontFamily: 'var(--font-num)', fontSize: '52px', fontWeight: '500',
            color: 'var(--accent)', letterSpacing: '-2px', lineHeight: '1',
            fontVariantNumeric: 'tabular-nums' } }, `${pct}%`),
          h('div', { style: { color: 'var(--muted)', fontSize: '12px', marginTop: '6px' } },
            `${MONTHS_RU[mo]} · ${daysPassed} из ${daysInMonth} дней`),
        ),
        h('div', { style: { textAlign: 'right', paddingBottom: '6px' } },
          h('div', { style: {
            fontSize: '13px', fontWeight: '500',
            color: delta >= 0 ? '#4ade80' : '#f87171',
          }}, (delta >= 0 ? '+' : '') + delta + '%'),
          h('div', { style: { color: 'var(--dim)', fontSize: '11px', marginTop: '2px' } }, 'vs прошлый'),
        ),
      ),
      h('div', { className: 'progress-bar-track', style: { marginTop: '16px' } },
        h('div', { className: 'progress-bar-fill', style: { width: `${pct}%` } }),
      ),
    ),
  );
}

/* ── Бары по дням недели ── */
function renderDowBarChart() {
  const DAYS = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  const counts = new Array(7).fill(0);
  const totals = new Array(7).fill(0);
  const habits = AppState.habits;

  // Last 90 days
  const now = new Date();
  for (let i = 0; i < 90; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dow = (d.getDay() + 6) % 7; // 0=Mon
    const ds  = dateStr(d);
    totals[dow]++;
    for (const hab of habits) {
      if ((AppState.completions[hab.id] || new Set()).has(ds)) counts[dow]++;
    }
  }

  const pcts = counts.map((c, i) => {
    const denom = totals[i] * (habits.length || 1);
    return denom > 0 ? Math.round(c / denom * 100) : 0;
  });
  const maxPct = Math.max(...pcts, 1);

  return h('div', {},
    sectionLabel('По дням недели'),
    glass({ radius: 22, padding: '20px 18px 14px' },
      h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: '6px', height: '80px' } },
        ...pcts.map((p, i) => {
          const barH = Math.max(4, Math.round(p / maxPct * 64));
          const isToday = i === ((new Date().getDay() + 6) % 7);
          return h('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' } },
            h('div', { style: {
              width: '100%', height: `${barH}px`, borderRadius: '4px 4px 2px 2px',
              background: isToday ? 'var(--accent)' : 'color-mix(in oklch, var(--accent) 45%, var(--dim2))',
              transition: 'height 0.3s ease',
            }}),
            h('div', { style: { color: isToday ? 'var(--accent)' : 'var(--dim)', fontSize: '10px', fontWeight: isToday ? '600' : '400' } }, DAYS[i]),
          );
        }),
      ),
    ),
  );
}

/* ── Лучшая / худшая привычка ── */
function renderBestWorstHabits() {
  const habits = AppState.habits;
  if (habits.length < 2) return h('div', {});

  const scores = habits.map(hab => {
    const data = buildHeatmap(hab.id, 30);
    const done = data.filter(d => d.level > 0).length;
    return { hab, pct: Math.round(done / 30 * 100) };
  });
  scores.sort((a, b) => b.pct - a.pct);
  const best  = scores[0];
  const worst = scores[scores.length - 1];

  function card(label, item, accent) {
    return glass({ radius: 18, padding: '16px 16px' },
      h('div', { style: { color: 'var(--dim)', fontSize: '11px', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '10px' } }, label),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
        h('div', { className: 'cat-icon' },
          getIcon(item.hab.icon, 16, accent ? 'var(--accent)' : 'var(--muted)', 1.6),
        ),
        h('div', { style: { flex: '1', minWidth: '0' } },
          h('div', { style: { color: 'var(--text)', fontSize: '14px', fontWeight: '500',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, item.hab.name),
          h('div', { style: { color: 'var(--dim)', fontSize: '11px', marginTop: '2px' } }, '30 дней'),
        ),
        h('div', { style: { fontFamily: 'var(--font-num)', fontSize: '22px', fontWeight: '500',
          color: accent ? 'var(--accent)' : 'var(--muted)', letterSpacing: '-0.5px',
          fontVariantNumeric: 'tabular-nums', flexShrink: '0' } }, `${item.pct}%`),
      ),
    );
  }

  return h('div', {},
    sectionLabel('За 30 дней'),
    h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } },
      card('Лучшая', best, true),
      card('Худшая', worst, false),
    ),
  );
}

/* ── Тепловая карта 6 месяцев ── */
function renderSixMonthHeatmap() {
  const habits = AppState.habits;
  if (!habits.length) return h('div', {});

  const days = 182;
  const now  = new Date();

  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const d  = new Date(now);
    d.setDate(d.getDate() - i);
    const ds = dateStr(d);
    const done = habits.filter(h => (AppState.completions[h.id] || new Set()).has(ds)).length;
    const pct  = habits.length > 0 ? done / habits.length : 0;
    const level = pct === 0 ? 0 : pct < 0.4 ? 1 : pct < 0.8 ? 2 : 3;
    data.push({ date: d, level });
  }

  // Group into weeks
  const weeks = [];
  let col = [];
  const firstDow = (data[0].date.getDay() + 6) % 7;
  for (let i = 0; i < firstDow; i++) col.push(null);
  for (const d of data) {
    col.push(d);
    if (col.length === 7) { weeks.push(col); col = []; }
  }
  if (col.length) weeks.push(col);

  const MONTHS = ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
  const monthLabels = [];
  let lastMo = -1;
  weeks.forEach((wk, wi) => {
    const day = wk.find(d => d !== null);
    if (day) {
      const m = day.date.getMonth();
      if (m !== lastMo) { monthLabels.push({ wi, label: MONTHS[m] }); lastMo = m; }
    }
  });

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

  return h('div', {},
    sectionLabel('6 месяцев'),
    glass({ radius: 22, padding: '16px 14px 14px' },
      h('div', { style: { color: 'var(--muted)', fontSize: '12px', marginBottom: '12px' } }, 'Выполнение всех привычек'),
      mapEl,
      h('div', { style: { display: 'flex', justifyContent: 'space-between', padding: '10px 2px 0',
        color: 'var(--dim)', fontSize: '10px', letterSpacing: '0.3px' } },
        ...MONTHS.slice(
          new Date(now.getFullYear(), now.getMonth() - 5, 1).getMonth(),
        ).slice(0, 6).map(m => h('span', {}, m)),
      ),
    ),
  );
}

/* ════════════════════════════════════════
   РЕЖИМ: ТРЕНИРОВКИ
   ════════════════════════════════════════ */
function renderWorkoutsInsights() {
  const workouts = AppState.workouts;

  if (!workouts.length) {
    return h('div', {},
      glass({ radius: 22, padding: '40px 20px', style: { margin: '20px 0', textAlign: 'center' } },
        getIcon('barbell', 32, 'var(--dim)', 1.5),
        h('div', { style: { color: 'var(--muted)', fontSize: '14px', marginTop: '14px' } }, 'Нет данных о тренировках'),
        h('div', { style: { color: 'var(--dim)', fontSize: '12px', marginTop: '6px' } }, 'Завершите первую тренировку'),
      ),
    );
  }

  return h('div', {},
    renderExerciseProgress(),
    renderPRGrid(),
    renderWeeklyVolumeChart(),
    renderMuscleDistribution(),
    renderMostFrequentExercise(),
  );
}

/* ── Прогресс упражнения (линейный чарт) ── */
function renderExerciseProgress() {
  const workouts  = AppState.workouts;
  const exercises = AppState.exercises;
  const idx = AppState.exerciseProgressIdx || 0;

  // Collect exercises that appear in workouts
  const exMap = {};
  for (const w of workouts) {
    for (const ex of (w.exercises || [])) {
      const eid = ex.id || ex.exerciseId;
      if (!eid) continue;
      if (!exMap[eid]) exMap[eid] = [];
      const maxW = Math.max(...ex.sets.map(s => parseFloat(s.weight) || 0));
      if (maxW > 0) exMap[eid].push({ date: w.date, weight: maxW });
    }
  }

  const exIds = Object.keys(exMap).filter(id => exMap[id].length >= 2);
  if (!exIds.length) return h('div', {});

  const safeIdx = idx % exIds.length;
  const exId = exIds[safeIdx];
  const points = exMap[exId].slice(-10).sort((a, b) => a.date.localeCompare(b.date));
  const exInfo  = exercises.find(e => e.id === exId) || { name: exId };

  const weights = points.map(p => p.weight);
  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const range = maxW - minW || 1;

  const W = 260, H = 72;
  const pts = points.map((p, i) => {
    const x = 10 + (i / Math.max(points.length - 1, 1)) * (W - 20);
    const y = H - 10 - ((p.weight - minW) / range) * (H - 20);
    return [x, y];
  });

  const polyline = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const areaPath = `M ${pts[0][0]},${H} L ${pts.map(([x,y]) => `${x},${y}`).join(' L ')} L ${pts[pts.length-1][0]},${H} Z`;

  const svgChart = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', height: `${H}px`, overflow: 'visible' },
    svgEl('defs',
      svgEl('linearGradient', { id: 'epGrad', x1: '0', y1: '0', x2: '0', y2: '1' },
        svgEl('stop', { offset: '0%', 'stop-color': 'var(--accent)', 'stop-opacity': '0.3' }),
        svgEl('stop', { offset: '100%', 'stop-color': 'var(--accent)', 'stop-opacity': '0' }),
      ),
    ),
    svgEl('path', { d: areaPath, fill: 'url(#epGrad)' }),
    svgEl('polyline', { points: polyline, fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
    ...pts.map(([x, y], i) => svgEl('circle', { cx: String(x), cy: String(y), r: i === pts.length - 1 ? '4' : '3',
      fill: i === pts.length - 1 ? 'var(--accent)' : 'var(--glass-fill-hi)',
      stroke: 'var(--accent)', 'stroke-width': '1.5' })),
  );

  const delta = weights.length >= 2 ? weights[weights.length - 1] - weights[0] : 0;

  return h('div', {},
    sectionLabel('Прогресс'),
    glass({ radius: 22, padding: '18px 18px 16px', onClick: () => openExerciseDetail(exId) },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' } },
        h('div', {},
          h('div', { style: { color: 'var(--text)', fontSize: '14px', fontWeight: '500', cursor: 'pointer' } }, exInfo.name),
          h('div', { style: { color: 'var(--dim)', fontSize: '11px', marginTop: '2px' } }, `${points.length} записей · нажмите для деталей`),
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } },
          delta !== 0 && h('span', { style: { fontSize: '13px', fontWeight: '500',
            color: delta >= 0 ? '#4ade80' : '#f87171' } },
            (delta >= 0 ? '+' : '') + delta.toFixed(1) + ' кг'),
          h('div', { style: { display: 'flex', gap: '8px' } },
            h('button', {
              style: { background: 'none', border: 'none', color: 'var(--dim)', fontSize: '18px', cursor: 'pointer', padding: '0 4px', lineHeight: '1' },
              onclick: () => setState({ exerciseProgressIdx: ((safeIdx - 1 + exIds.length) % exIds.length) }),
            }, '‹'),
            h('button', {
              style: { background: 'none', border: 'none', color: 'var(--dim)', fontSize: '18px', cursor: 'pointer', padding: '0 4px', lineHeight: '1' },
              onclick: () => setState({ exerciseProgressIdx: (safeIdx + 1) % exIds.length }),
            }, '›'),
          ),
        ),
      ),
      svgChart,
    ),
  );
}

/* ── Сетка PR ── */
function renderPRGrid() {
  const prs = calcPRs();
  const entries = Object.entries(prs).slice(0, 4);
  if (!entries.length) return h('div', {});

  const exercises = AppState.exercises;

  return h('div', {},
    sectionLabel('Личные рекорды'),
    h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } },
      ...entries.map(([exId, pr]) => {
        const ex = exercises.find(e => e.id === exId) || { name: exId, muscleGroup: 'other' };
        return glass({ radius: 18, padding: '14px 16px', onClick: () => openExerciseDetail(exId) },
          h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', letterSpacing: '0.3px',
            textTransform: 'uppercase', marginBottom: '8px',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, ex.name),
          h('div', { style: { fontFamily: 'var(--font-num)', fontSize: '24px', fontWeight: '500',
            color: 'var(--accent)', letterSpacing: '-0.5px', fontVariantNumeric: 'tabular-nums' } },
            `${pr.weight} кг`),
        );
      }),
    ),
  );
}

/* ── Недельный объём (бары) ── */
function renderWeeklyVolumeChart() {
  const workouts = AppState.workouts;
  const now = new Date();

  // Last 8 weeks
  const weeks = [];
  for (let w = 7; w >= 0; w--) {
    const wStart = new Date(now);
    wStart.setDate(wStart.getDate() - wStart.getDay() - w * 7 + 1);
    wStart.setHours(0,0,0,0);
    const wEnd = new Date(wStart);
    wEnd.setDate(wEnd.getDate() + 7);

    let vol = 0;
    for (const wo of workouts) {
      const d = new Date(wo.startTs || wo.date);
      if (d >= wStart && d < wEnd) {
        for (const ex of (wo.exercises || [])) {
          for (const s of (ex.sets || [])) {
            if (s.done) vol += (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0);
          }
        }
      }
    }
    weeks.push({ vol, label: `${wStart.getDate()}.${wStart.getMonth()+1}` });
  }

  const maxVol = Math.max(...weeks.map(w => w.vol), 1);
  const isCurrentWeek = (i) => i === 7;

  return h('div', {},
    sectionLabel('Объём по неделям', 'кг'),
    glass({ radius: 22, padding: '20px 18px 14px' },
      h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: '5px', height: '90px' } },
        ...weeks.map((wk, i) => {
          const barH = wk.vol > 0 ? Math.max(4, Math.round(wk.vol / maxVol * 72)) : 4;
          const isCur = isCurrentWeek(i);
          return h('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' } },
            wk.vol > 0 && h('div', { style: { color: isCur ? 'var(--accent)' : 'var(--dim)', fontSize: '9px',
              fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } },
              wk.vol >= 1000 ? `${(wk.vol/1000).toFixed(1)}т` : `${Math.round(wk.vol)}`,
            ),
            h('div', { style: {
              width: '100%', height: `${barH}px`, borderRadius: '4px 4px 2px 2px',
              background: isCur ? 'var(--accent)' : 'color-mix(in oklch, var(--accent) 40%, var(--dim2))',
              opacity: wk.vol === 0 ? '0.3' : '1',
            }}),
            h('div', { style: { color: isCur ? 'var(--accent)' : 'var(--dim)', fontSize: '9px' } }, wk.label),
          );
        }),
      ),
    ),
  );
}

/* ── Распределение по группам мышц (кольцевая диаграмма) ── */
function renderMuscleDistribution() {
  const workouts = AppState.workouts;
  const exercises = AppState.exercises;

  const groupTotals = {};
  for (const w of workouts) {
    for (const ex of (w.exercises || [])) {
      const info = exercises.find(e => e.id === ex.exerciseId);
      const grp  = info?.muscleGroup || 'other';
      const vol  = (ex.sets || []).filter(s => s.done)
        .reduce((sum, s) => sum + (parseFloat(s.weight)||0) * (parseInt(s.reps)||0), 0);
      groupTotals[grp] = (groupTotals[grp] || 0) + vol;
    }
  }

  const entries = Object.entries(groupTotals).sort((a,b) => b[1]-a[1]);
  if (!entries.length) return h('div', {});

  const total = entries.reduce((s, [,v]) => s + v, 0) || 1;
  const colors = ['var(--accent)', '#60a5fa', '#a78bfa', '#34d399', '#f87171', '#fbbf24'];

  // SVG donut
  const R = 44, r = 28, CX = 60, CY = 60;
  const C = 2 * Math.PI * ((R + r) / 2);
  let cumAngle = -Math.PI / 2;

  function polarToXY(angle, radius) {
    return [CX + radius * Math.cos(angle), CY + radius * Math.sin(angle)];
  }

  function arcPath(startA, endA, outerR, innerR) {
    const [ox1, oy1] = polarToXY(startA, outerR);
    const [ox2, oy2] = polarToXY(endA,   outerR);
    const [ix1, iy1] = polarToXY(endA,   innerR);
    const [ix2, iy2] = polarToXY(startA, innerR);
    const large = (endA - startA) > Math.PI ? 1 : 0;
    return `M ${ox1} ${oy1} A ${outerR} ${outerR} 0 ${large} 1 ${ox2} ${oy2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${large} 0 ${ix2} ${iy2} Z`;
  }

  const arcs = entries.map(([grp, vol], i) => {
    const sweep = (vol / total) * 2 * Math.PI;
    const path  = arcPath(cumAngle, cumAngle + sweep - 0.03, R, r);
    cumAngle += sweep;
    return svgEl('path', { d: path, fill: colors[i % colors.length] });
  });

  const donut = svgEl('svg', { viewBox: '0 0 120 120', width: '100px', height: '100px' }, ...arcs);

  const MUSCLE_LABELS = {
    chest: 'Грудь', back: 'Спина', legs: 'Ноги', shoulders: 'Плечи',
    arms: 'Руки', core: 'Кор', cardio: 'Кардио', other: 'Другое',
  };

  return h('div', {},
    sectionLabel('Группы мышц'),
    glass({ radius: 22, padding: '18px 18px' },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '20px' } },
        donut,
        h('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', gap: '8px' } },
          ...entries.slice(0, 5).map(([grp, vol], i) =>
            h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
              h('div', { style: { width: '8px', height: '8px', borderRadius: '2px', flexShrink: '0',
                background: colors[i % colors.length] } }),
              h('div', { style: { flex: '1', color: 'var(--muted)', fontSize: '12px',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                MUSCLE_LABELS[grp] || grp),
              h('div', { style: { color: 'var(--text)', fontSize: '12px', fontVariantNumeric: 'tabular-nums', fontWeight: '500' } },
                `${Math.round(vol / total * 100)}%`),
            )
          ),
        ),
      ),
    ),
  );
}

/* ── Самое частое упражнение ── */
function renderMostFrequentExercise() {
  const workouts  = AppState.workouts;
  const exercises = AppState.exercises;

  const freq = {};
  for (const w of workouts) {
    for (const ex of (w.exercises || [])) {
      freq[ex.exerciseId] = (freq[ex.exerciseId] || 0) + 1;
    }
  }

  const sorted = Object.entries(freq).sort((a,b) => b[1]-a[1]);
  if (!sorted.length) return h('div', {});

  const [topId, topCount] = sorted[0];
  const exInfo = exercises.find(e => e.id === topId) || { name: topId, icon: 'barbell' };

  // PR for this exercise
  const prs = calcPRs();
  const pr  = prs[topId];

  return h('div', {},
    sectionLabel('Любимое упражнение'),
    glass({ radius: 22, padding: '18px 20px', onClick: () => openExerciseDetail(topId) },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '14px' } },
        glass({ hi: true, radius: 16, padding: '12px',
          style: { background: `linear-gradient(135deg, color-mix(in oklch, var(--accent) 22%, var(--glass-fill-hi)), var(--glass-fill-hi))` }
        },
          getIcon(exInfo.icon || 'barbell', 24, 'var(--accent)', 1.6),
        ),
        h('div', { style: { flex: '1' } },
          h('div', { style: { color: 'var(--text)', fontSize: '15px', fontWeight: '500' } }, exInfo.name),
          h('div', { style: { color: 'var(--dim)', fontSize: '12px', marginTop: '3px' } }, `${topCount} тренировок`),
        ),
        pr && h('div', { style: { textAlign: 'right' } },
          h('div', { style: { fontFamily: 'var(--font-num)', fontSize: '22px', fontWeight: '500',
            color: 'var(--accent)', letterSpacing: '-0.5px', fontVariantNumeric: 'tabular-nums' } }, `${pr.weight}`),
          h('div', { style: { color: 'var(--dim)', fontSize: '11px' } }, 'кг PR'),
        ),
      ),
    ),
  );
}

/* ════════════════════════════════════════
   ДЕТАЛИ УПРАЖНЕНИЯ
   ════════════════════════════════════════ */
function openExerciseDetail(exId) {
  if (!exId) return;
  setState({ view: 'exercise_detail', viewData: { exerciseId: exId } });
}

function renderExerciseDetail(data) {
  const exId      = data?.exerciseId;
  const exercises = AppState.exercises;
  const workouts  = AppState.workouts;

  const exInfo = exercises.find(e => e.id === exId) || { name: exId || 'Упражнение', icon: 'barbell', group: 'other' };
  const group  = MUSCLE_GROUPS.find(g => g.key === exInfo.group) || { color: 'var(--accent)', label: 'Упражнение' };

  // Собираем сессии с этим упражнением
  const sessions = [];
  for (const w of workouts) {
    const ex = (w.exercises || []).find(e => (e.id || e.exerciseId) === exId);
    if (!ex) continue;
    const doneSets = (ex.sets || []).filter(s => s.done && (s.weight || s.reps));
    if (!doneSets.length) continue;
    const maxW = Math.max(...doneSets.map(s => parseFloat(s.weight) || 0));
    const vol  = doneSets.reduce((sum, s) => sum + (parseFloat(s.weight)||0) * (parseInt(s.reps)||0), 0);
    sessions.push({ date: w.date, maxWeight: maxW, volume: vol, sets: doneSets });
  }
  sessions.sort((a, b) => a.date.localeCompare(b.date));

  const totalSessions = sessions.length;
  const totalSets     = sessions.reduce((s, sess) => s + sess.sets.length, 0);
  const totalVolume   = sessions.reduce((s, sess) => s + sess.volume, 0);
  const prEntry       = sessions.reduce((best, s) => !best || s.maxWeight > best.maxWeight ? s : best, null);
  const prWeight      = prEntry?.maxWeight || 0;
  const prDate        = prEntry?.date || null;
  const volStr        = totalVolume >= 1000 ? `${(totalVolume/1000).toFixed(1)}т` : `${Math.round(totalVolume)}`;

  return h('div', { className: 'screen screen-anim' },
    h('div', { className: 'back-header' },
      iconPill('chevronL', goBack),
      h('div', { className: 'back-header-title' },
        h('div', { className: 'back-header-eyebrow' }, group.label),
        h('div', { className: 'back-header-name' }, exInfo.name),
      ),
    ),

    /* PR Hero */
    glass({ hi: true, radius: 22, padding: '22px',
      background: `linear-gradient(140deg, color-mix(in oklch, ${group.color} 18%, var(--glass-fill-hi)), var(--glass-fill-hi))`,
      overflow: 'hidden',
    },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' } },
        getIcon(exInfo.icon || 'barbell', 14, group.color, 1.7),
        h('span', { style: { color: 'var(--muted)', fontSize: '12px', letterSpacing: '0.4px', textTransform: 'uppercase' } }, 'Личный рекорд'),
      ),
      h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '8px' } },
        h('span', { style: { fontFamily: 'var(--font-num)', fontSize: '52px', fontWeight: '500', lineHeight: '1',
          color: prWeight > 0 ? 'var(--text)' : 'var(--muted)',
          letterSpacing: '-2px', fontVariantNumeric: 'tabular-nums' } },
          prWeight > 0 ? String(prWeight) : '—'),
        prWeight > 0 ? h('span', { style: { color: 'var(--muted)', fontSize: '18px' } }, 'кг') : null,
      ),
      prDate ? h('div', { style: { color: 'var(--dim)', fontSize: '12px', marginTop: '4px' } }, `Установлен ${fmtDate(prDate)}`) : null,
      h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px',
        marginTop: '18px', paddingTop: '16px', borderTop: '0.5px solid var(--glass-border)' } },
        summarySmallStat(String(totalSessions), 'Сессий'),
        summarySmallStat(String(totalSets), 'Подходов'),
        summarySmallStat(volStr, 'Объём'),
        summarySmallStat(prWeight > 0 ? `${prWeight}` : '—', 'Макс. кг'),
      ),
    ),

    /* График прогресса */
    sessions.length >= 2 ? h('div', {},
      sectionLabel('Прогресс'),
      glass({ radius: 22, padding: '18px 18px 16px' },
        renderExDetailChart(sessions),
      ),
    ) : null,

    /* История */
    sessions.length > 0 ? h('div', {},
      sectionLabel('История', String(sessions.length)),
      glass({ radius: 22, padding: '0', overflow: 'hidden' },
        ...[...sessions].reverse().map((sess, i) => renderExHistoryRow(sess, i)),
      ),
    ) : glass({ radius: 22, padding: '40px 20px', style: { textAlign: 'center' } },
      getIcon('barbell', 28, 'var(--dim)', 1.4),
      h('div', { style: { color: 'var(--muted)', fontSize: '14px', marginTop: '14px' } }, 'Нет данных'),
      h('div', { style: { color: 'var(--dim)', fontSize: '12px', marginTop: '6px' } },
        'Завершите тренировку с этим упражнением'),
    ),
  );
}

function renderExDetailChart(sessions) {
  const W = 260, H = 80;
  const weights = sessions.map(s => s.maxWeight);
  const minW    = Math.min(...weights);
  const maxW    = Math.max(...weights);
  const range   = maxW - minW || 1;
  const delta   = weights[weights.length - 1] - weights[0];

  const pts = sessions.map((s, i) => {
    const x = 10 + (i / Math.max(sessions.length - 1, 1)) * (W - 20);
    const y = H - 10 - ((s.maxWeight - minW) / range) * (H - 20);
    return [x, y];
  });

  const polyline = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const areaPath = `M ${pts[0][0]},${H} L ${pts.map(([x,y]) => `${x},${y}`).join(' L ')} L ${pts[pts.length-1][0]},${H} Z`;

  return h('div', {},
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' } },
      h('div', { style: { color: 'var(--dim)', fontSize: '11px', letterSpacing: '0.3px', textTransform: 'uppercase' } }, 'Макс. вес за сессию'),
      delta !== 0 ? h('span', { style: { fontSize: '13px', fontWeight: '500',
        color: delta >= 0 ? '#4ade80' : '#f87171' } },
        (delta >= 0 ? '+' : '') + delta.toFixed(1) + ' кг') : null,
    ),
    svgEl('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', height: `${H}px`, overflow: 'visible' },
      svgEl('defs',
        svgEl('linearGradient', { id: 'exdGrad', x1: '0', y1: '0', x2: '0', y2: '1' },
          svgEl('stop', { offset: '0%',   'stop-color': 'var(--accent)', 'stop-opacity': '0.3' }),
          svgEl('stop', { offset: '100%', 'stop-color': 'var(--accent)', 'stop-opacity': '0' }),
        ),
      ),
      svgEl('path', { d: areaPath, fill: 'url(#exdGrad)' }),
      svgEl('polyline', { points: polyline, fill: 'none', stroke: 'var(--accent)',
        'stroke-width': '2', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
      ...pts.map(([x, y], i) => svgEl('circle', {
        cx: String(x), cy: String(y), r: i === pts.length - 1 ? '4' : '3',
        fill: i === pts.length - 1 ? 'var(--accent)' : 'var(--glass-fill-hi)',
        stroke: 'var(--accent)', 'stroke-width': '1.5',
      })),
    ),
    h('div', { style: { display: 'flex', justifyContent: 'space-between', color: 'var(--dim)',
      fontSize: '10px', marginTop: '8px', fontVariantNumeric: 'tabular-nums' } },
      h('span', {}, fmtDate(sessions[0].date)),
      h('span', {}, fmtDate(sessions[sessions.length - 1].date)),
    ),
  );
}

function renderExHistoryRow(sess, i) {
  const bestSet = sess.sets.reduce((best, s) =>
    (parseFloat(s.weight) || 0) >= (parseFloat(best?.weight) || 0) ? s : best, sess.sets[0]);

  return h('div', {
    style: { padding: '14px 16px', borderTop: i > 0 ? '0.5px solid var(--glass-border)' : 'none' },
  },
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' } },
      h('div', { style: { color: 'var(--text)', fontSize: '14px', fontWeight: '500' } }, fmtDate(sess.date)),
      bestSet?.weight ? h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '3px' } },
        h('span', { style: { fontFamily: 'var(--font-num)', fontSize: '16px', fontWeight: '600',
          color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' } }, String(parseFloat(bestSet.weight))),
        h('span', { style: { color: 'var(--dim)', fontSize: '11px' } }, ' кг'),
      ) : null,
    ),
    h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
      ...sess.sets.map(s =>
        h('div', { style: { background: 'var(--glass-fill)', border: '0.5px solid var(--glass-border)',
          borderRadius: '8px', padding: '4px 8px', fontSize: '12px', color: 'var(--muted)',
          fontVariantNumeric: 'tabular-nums' } },
          `${s.weight || 0} × ${s.reps || 0}`,
        )
      ),
    ),
  );
}
