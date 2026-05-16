/* ═══════════════════════════════════════════════════
   TIMER.JS — таймер тренировки + таймер отдыха
   ═══════════════════════════════════════════════════ */

'use strict';

/* ── Таймер тренировки ──
   Использует startTs из сессии — так работает даже при сворачивании Safari.
   Обновляет только текстовый узел, не перерисовывает экран. */

let _workoutRaf = null;
let _workoutElRef = null;   // ссылка на DOM-элемент с таймером
let _statusDotRef = null;
let _statusTextRef = null;

function getElapsedSec(session) {
  if (!session) return 0;
  if (session.paused) {
    return Math.floor((session.pausedAt - session.startTs - session.totalPausedMs) / 1000);
  }
  return Math.floor((Date.now() - session.startTs - session.totalPausedMs) / 1000);
}

function startWorkoutTickLoop() {
  stopWorkoutTickLoop();
  function tick() {
    const session = AppState.activeSession;
    if (!session || session.paused) return;
    if (_workoutElRef) {
      _workoutElRef.textContent = fmtTime(getElapsedSec(session));
    }
    _workoutRaf = requestAnimationFrame(tick);
  }
  _workoutRaf = requestAnimationFrame(tick);
}

function stopWorkoutTickLoop() {
  if (_workoutRaf) { cancelAnimationFrame(_workoutRaf); _workoutRaf = null; }
}

/* Подключить DOM-элемент таймера */
function attachWorkoutTimerEl(el, dotEl, textEl) {
  _workoutElRef  = el;
  _statusDotRef  = dotEl;
  _statusTextRef = textEl;
}

/* Пауза/возобновление */
function pauseWorkout() {
  const s = AppState.activeSession;
  if (!s || s.paused) return;
  AppState.activeSession = { ...s, paused: true, pausedAt: Date.now() };
  saveSession();
  stopWorkoutTickLoop();
  if (_statusDotRef)  _statusDotRef.classList.add('paused');
  if (_statusTextRef) _statusTextRef.textContent = 'На паузе';
}

function resumeWorkout() {
  const s = AppState.activeSession;
  if (!s || !s.paused) return;
  const addedPause = Date.now() - s.pausedAt;
  AppState.activeSession = {
    ...s,
    paused: false,
    pausedAt: null,
    totalPausedMs: s.totalPausedMs + addedPause,
  };
  saveSession();
  startWorkoutTickLoop();
  if (_statusDotRef)  _statusDotRef.classList.remove('paused');
  if (_statusTextRef) _statusTextRef.textContent = 'Тренировка идёт';
}

function saveSession() {
  if (AppState.activeSession) {
    DB.setSetting('activeSession', AppState.activeSession);
  } else {
    DB.setSetting('activeSession', null);
  }
}

/* ══════════════════════════════════════
   ТАЙМЕР ОТДЫХА
   ══════════════════════════════════════ */
let _restInterval  = null;
let _restNumRef    = null;
let _restRingSVG   = null;   // SVG circle элемент для прогресса
let _restPresetSec = 90;
let _restRemaining = 90;
let _restDone      = false;

function openRestTimer(presetSec) {
  _restPresetSec = presetSec || AppState.settings.restTimer || 90;
  _restRemaining = _restPresetSec;
  _restDone = false;
  renderRestOverlay();
  startRestCountdown();
}

function closeRestTimer() {
  stopRestCountdown();
  const ov = document.getElementById('overlay-wrap');
  if (ov) ov.innerHTML = '';
}

function startRestCountdown() {
  stopRestCountdown();
  _restInterval = setInterval(() => {
    if (_restRemaining <= 0) {
      stopRestCountdown();
      _restDone = true;
      if (_restNumRef) {
        _restNumRef.textContent = 'Готово';
        _restNumRef.style.fontSize = '32px';
      }
      if (_restRingSVG) {
        _restRingSVG.style.animation = 'rest-done-pulse 1.2s ease-in-out infinite';
      }
      return;
    }
    _restRemaining--;
    updateRestDisplay();
  }, 1000);
}

function stopRestCountdown() {
  if (_restInterval) { clearInterval(_restInterval); _restInterval = null; }
}

function updateRestDisplay() {
  if (_restNumRef) _restNumRef.textContent = String(_restRemaining);
  if (_restRingSVG) {
    const R   = 80;
    const C   = 2 * Math.PI * R;
    const pct = _restRemaining / _restPresetSec;
    _restRingSVG.setAttribute('stroke-dashoffset', ((1 - pct) * C).toFixed(2));
  }
}

function setRestPreset(sec) {
  _restPresetSec = sec;
  _restRemaining = sec;
  _restDone = false;
  startRestCountdown();
  updateRestDisplay();
  // Перерисовываем только кнопки-пресеты
  const btns = document.querySelectorAll('.rest-preset-btn');
  btns.forEach(b => {
    b.classList.toggle('active', Number(b.dataset.preset) === sec);
  });
}

function renderRestOverlay() {
  const ov = document.getElementById('overlay-wrap');
  if (!ov) return;

  const R = 80;
  const C = 2 * Math.PI * R;

  const numEl   = h('div', { className: 'rest-timer-num' }, String(_restRemaining));
  const circFill = svgEl('circle', {
    cx: '90', cy: '90', r: String(R),
    fill: 'none', stroke: AppState.theme === 'dark' ? '#E8B16A' : '#B97A2D',
    'stroke-width': '6', 'stroke-linecap': 'round',
    'stroke-dasharray': String(C),
    'stroke-dashoffset': String(C * (1 - _restRemaining / _restPresetSec)),
    transform: 'rotate(-90 90 90)',
    style: 'transition: stroke-dashoffset 1s linear',
  });

  const ring = h('div', { style: { position:'relative', width:'180px', height:'180px', margin:'14px auto 0' } },
    h('div', { html: `<svg width="180" height="180" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r="${R}" fill="none" stroke="var(--dim2)" stroke-width="6"/>
    </svg>`, style: { position:'absolute', inset:'0' } }),
    h('div', { style: { position:'absolute', inset:'0' },
      html: `<svg id="rest-ring-svg" width="180" height="180" viewBox="0 0 180 180"></svg>` }),
    h('div', {
      style: {
        position:'absolute', inset:'0',
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
      }
    }, numEl,
      h('div', { style: { color:'var(--muted)', fontSize:'11px', marginTop:'4px', letterSpacing:'0.3px' } },
        'секунд'
      )
    ),
  );

  const presetsEl = h('div', { className: 'rest-presets' },
    ...[60, 90, 120].map(v =>
      h('button', {
        className: 'rest-preset-btn' + (_restPresetSec === v ? ' active' : ''),
        'data-preset': v,
        onclick: () => setRestPreset(v),
      }, `${v} сек`)
    )
  );

  const card = h('div', { className: 'glass glass-accent', style: {
    width:'100%', maxWidth:'320px',
    padding:'28px 28px 22px',
    borderRadius:'28px',
    textAlign:'center',
    display:'flex', flexDirection:'column', gap:'0',
  }},
    h('div', { style: { color:'var(--muted)', fontSize:'11px', letterSpacing:'0.5px', textTransform:'uppercase' } },
      'Отдых'
    ),
    ring,
    presetsEl,
    h('button', {
      style: {
        background:'transparent',
        border: '0.5px solid var(--glass-border)',
        color:'var(--text)', padding:'10px 16px',
        borderRadius:'var(--r-pill)', cursor:'pointer',
        fontSize:'13.5px', fontWeight:'500',
        width:'100%', fontFamily:'inherit',
      },
      onclick: closeRestTimer,
    }, 'Пропустить'),
  );

  const bg = h('div', { className: 'rest-overlay-bg', onclick: e => {
    if (e.target === bg) closeRestTimer();
  }}, card);

  ov.innerHTML = '';
  ov.appendChild(bg);

  // Сохраняем ссылки для обновлений
  _restNumRef  = numEl;
  _restRingSVG = document.getElementById('rest-ring-svg');
  if (_restRingSVG) {
    _restRingSVG.appendChild(circFill);
  }
}
