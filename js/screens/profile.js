/* ═══════════════════════════════════════════════════
   PROFILE.JS — экран «Профиль»
   ═══════════════════════════════════════════════════ */

'use strict';

let _dangerOpen = false;

function renderProfile() {
  const settings = AppState.settings;
  const habits   = AppState.habits;
  const workouts = AppState.workouts;
  const achs     = AppState.achievements;

  // Days in Momentum
  const startTs   = settings.startDate ? new Date(settings.startDate).getTime() : Date.now();
  const daysSince = Math.max(0, Math.floor((Date.now() - startTs) / 86400000));

  // Current streak: consecutive days ending today or yesterday with ≥1 completion
  const allDatesSet = new Set();
  for (const hab of habits) {
    const comp = AppState.completions[hab.id] || new Set();
    for (const ds of comp) allDatesSet.add(ds);
  }
  let currentStreak = 0;
  {
    const d = new Date();
    if (!allDatesSet.has(dateStr(d))) d.setDate(d.getDate() - 1);
    while (allDatesSet.has(dateStr(d))) {
      currentStreak++;
      d.setDate(d.getDate() - 1);
    }
  }

  return h('div', { className: 'screen screen-anim' },
    h('div', { style: { padding: '6px 6px 0' } },
      h('div', { className: 'screen-title' }, 'Профиль'),
    ),

    // 1 · Hero
    renderProfileHero(settings, daysSince),

    // 2 · Stat tiles
    h('div', { className: 'stat-grid-3' },
      ...[
        { v: habits.length,                                  l: 'Привычек'   },
        { v: workouts.length,                                l: 'Тренировок' },
        { v: currentStreak > 0 ? currentStreak : '—',       l: 'Серия дней' },
      ].map(s => glass({ radius: 18, padding: '14px 14px' },
        h('div', { style: {
          fontFamily: 'var(--font-num)', fontSize: '28px', fontWeight: '500',
          color: 'var(--text)', letterSpacing: '-1px', lineHeight: '1',
          fontVariantNumeric: 'tabular-nums',
        }}, String(s.v)),
        h('div', { style: { color: 'var(--muted)', fontSize: '11.5px', marginTop: '6px' } }, s.l),
      )),
    ),

    // 3 · Achievements preview
    renderAchPreview(achs),

    // 4 · Management
    renderManagement(habits),

    // 5 · Settings
    renderSettings(),

    // 6 · Data
    renderDataSection(),

    // 7 · Danger zone
    renderDangerZone(),

    // 8 · Footer
    h('div', { style: {
      textAlign: 'center', color: 'var(--dim)', fontSize: '11px',
      padding: '4px 0 16px', lineHeight: '1.7',
    }},
      h('div', {}, 'Momentum v1.0'),
      h('div', {}, 'Данные хранятся только на твоём устройстве'),
    ),
  );
}

/* ─────────────────────────────────────────
   Block 1 · Hero
───────────────────────────────────────── */
function renderProfileHero(settings, daysSince) {
  const name     = settings.userName || 'Пользователь';
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return glass({ radius: 26, padding: '24px 20px' },
    h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' } },

      h('div', { style: {
        width: '80px', height: '80px', borderRadius: '40px',
        background: 'linear-gradient(135deg, color-mix(in oklch, var(--accent) 50%, transparent), color-mix(in oklch, var(--accent) 20%, var(--glass-fill)))',
        border: '2.5px solid color-mix(in oklch, var(--accent) 40%, var(--glass-border))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '30px', fontWeight: '600', color: 'var(--accent)', letterSpacing: '-0.5px',
      }}, initials),

      h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
        h('div', { style: {
          fontSize: '20px', fontWeight: '600', color: 'var(--text)', letterSpacing: '-0.3px',
        }}, name),
        h('button', {
          style: {
            width: '28px', height: '28px', borderRadius: '8px', border: 'none',
            background: 'var(--glass-fill)',
            boxShadow: '0 0 0 1px var(--glass-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          },
          onclick: () => openNameEdit(settings),
        }, getIcon('edit', 13, 'var(--muted)', 1.6)),
      ),

      h('div', { style: { color: 'var(--muted)', fontSize: '13px' } },
        `В Momentum ${_pluralDays(daysSince)}`),
    ),
  );
}

function _pluralDays(n) {
  const mod10 = n % 10, mod100 = n % 100;
  let form;
  if (mod100 >= 11 && mod100 <= 14)        form = 'дней';
  else if (mod10 === 1)                    form = 'день';
  else if (mod10 >= 2 && mod10 <= 4)       form = 'дня';
  else                                     form = 'дней';
  return `${n} ${form}`;
}

function openNameEdit(settings) {
  const overlay = h('div', { style: {
    position: 'fixed', inset: '0', zIndex: '1000',
    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
    display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
  }});

  let draft = settings.userName || '';

  const saveBtn = h('button', {
    style: {
      width: '100%', padding: '16px', borderRadius: '16px', border: 'none',
      background: 'var(--accent)', color: 'var(--on-accent)',
      fontSize: '15px', fontWeight: '600', cursor: 'pointer',
    },
    onclick: async () => {
      const name = draft.trim();
      if (!name) return;
      AppState.settings.userName = name;
      await DB.setSetting('userName', name);
      overlay.remove();
      render();
    },
  }, 'Сохранить');

  const input = h('input', {
    type: 'text', value: draft, placeholder: 'Ваше имя',
    style: {
      width: '100%', padding: '14px 16px', borderRadius: '16px', outline: 'none',
      background: 'var(--glass-fill-hi)', border: '1px solid var(--glass-border)',
      color: 'var(--text)', fontSize: '16px', boxSizing: 'border-box',
    },
    oninput: (e) => { draft = e.target.value; },
  });

  const sheet = glass({ radius: 28, padding: '20px 20px' },
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
        h('div', { style: { fontSize: '17px', fontWeight: '600', color: 'var(--text)' } }, 'Изменить имя'),
        h('button', {
          style: { width: '30px', height: '30px', borderRadius: '50%', border: 'none',
            background: 'var(--glass-fill)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer' },
          onclick: () => overlay.remove(),
        }, getIcon('x', 14, 'var(--muted)', 2)),
      ),
      input,
      saveBtn,
    ),
  );
  Object.assign(sheet.style, {
    margin: `0 8px calc(env(safe-area-inset-bottom, 0px) + 8px)`,
  });

  overlay.appendChild(sheet);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
  requestAnimationFrame(() => input.focus());
}

/* ─────────────────────────────────────────
   Block 3 · Achievements preview
───────────────────────────────────────── */
function renderAchPreview(achs) {
  if (!achs || !achs.length) return h('div', {});

  const locked   = [...achs].filter(a => !a.unlockedAt)
    .sort((a, b) => (b.progress || 0) / (b.target || 1) - (a.progress || 0) / (a.target || 1));
  const unlocked = [...achs].filter(a => !!a.unlockedAt)
    .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt));
  const sorted   = [...locked, ...unlocked];

  const strip = h('div', { style: {
    display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '2px',
    scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch',
  }});

  for (const ach of sorted) {
    const isUnlocked = !!ach.unlockedAt;
    const pct = Math.min(100, Math.round((ach.progress || 0) / (ach.target || 1) * 100));

    const card = glass({ radius: 18, padding: '14px 12px',
      style: { opacity: isUnlocked ? '1' : '0.72', flexShrink: '0', width: '108px', cursor: 'pointer' }
    },
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
        h('div', { style: {
          width: '36px', height: '36px', borderRadius: '11px',
          background: isUnlocked
            ? 'linear-gradient(135deg, color-mix(in oklch, var(--accent) 30%, var(--glass-fill-hi)), var(--glass-fill-hi))'
            : 'var(--glass-fill)',
          border: `1px solid ${isUnlocked ? 'color-mix(in oklch, var(--accent) 30%, var(--glass-border))' : 'var(--glass-border)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }},
          getIcon(ach.icon || 'diamond', 18, isUnlocked ? 'var(--accent)' : 'var(--dim)', 1.6),
        ),
        h('div', { style: {
          color: 'var(--text)', fontSize: '12px', fontWeight: '500', lineHeight: '1.3',
          overflow: 'hidden', display: '-webkit-box',
          WebkitLineClamp: '2', WebkitBoxOrient: 'vertical',
        }}, ach.name),
        isUnlocked
          ? h('div', { style: { color: 'var(--accent)', fontSize: '11px', fontWeight: '600' } }, '✓')
          : h('div', {},
              h('div', { className: 'progress-bar-track' },
                h('div', { className: 'progress-bar-fill', style: { width: `${pct}%` } }),
              ),
              h('div', { style: { color: 'var(--dim)', fontSize: '10px', marginTop: '3px',
                fontVariantNumeric: 'tabular-nums' } }, `${pct}%`),
            ),
      ),
    );
    card.addEventListener('click', () => setState({ view: 'achievements' }));
    strip.appendChild(card);
  }

  return h('div', {},
    h('div', { style: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 2px 8px',
    }},
      h('div', { style: { color: 'var(--muted)', fontSize: '12px', fontWeight: '600',
        textTransform: 'uppercase', letterSpacing: '0.6px' } }, 'Достижения'),
      h('button', {
        style: { background: 'none', border: 'none', color: 'var(--accent)',
          fontSize: '13px', cursor: 'pointer', padding: '0' },
        onclick: () => setState({ view: 'achievements' }),
      }, 'Все →'),
    ),
    h('div', { style: { overflowX: 'auto', paddingLeft: '2px', paddingRight: '2px',
      scrollbarWidth: 'none' } }, strip),
  );
}

/* ─────────────────────────────────────────
   Block 4 · Management
───────────────────────────────────────── */
function renderManagement(habits) {
  const customCount = AppState.exercises.filter(e => e.isCustom).length;

  return h('div', {},
    sectionLabel('Управление'),
    glass({ radius: 22, padding: '0', overflow: 'hidden' },

      h('div', {
        className: 'settings-row', style: { cursor: 'pointer' },
        onclick: () => setState({ tab: 'habits', view: null }),
      },
        settingsIcon('calendar', 'var(--accent)'),
        h('div', { style: { flex: '1' } },
          h('div', { className: 'settings-label' }, 'Привычки'),
          h('div', { className: 'settings-value' }, `${habits.length} активных`),
        ),
        getIcon('chevron', 12, 'var(--dim)', 1.6),
      ),

      h('div', { className: 'divider' }),

      h('div', {
        className: 'settings-row', style: { cursor: 'pointer' },
        onclick: showMyExercisesSheet,
      },
        settingsIcon('dumbbell', 'var(--muted)'),
        h('div', { style: { flex: '1' } },
          h('div', { className: 'settings-label' }, 'Мои упражнения'),
          h('div', { className: 'settings-value' },
            customCount > 0 ? `${customCount} своих` : 'Нет своих упражнений'),
        ),
        getIcon('chevron', 12, 'var(--dim)', 1.6),
      ),

    ),
  );
}

function showMyExercisesSheet() {
  const overlay = h('div', { style: {
    position: 'fixed', inset: '0', zIndex: '1000',
    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
    display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
  }});

  const customs = AppState.exercises.filter(e => e.isCustom);
  const rows    = [];

  customs.forEach((ex, i) => {
    const grp = MUSCLE_GROUPS.find(g => g.key === ex.group) || { label: 'Другое' };
    if (i > 0) rows.push(h('div', { className: 'divider' }));
    rows.push(
      h('div', { className: 'settings-row' },
        h('div', { style: { flex: '1', minWidth: '0' } },
          h('div', { style: { color: 'var(--text)', fontSize: '14.5px', fontWeight: '500',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, ex.name),
          h('div', { className: 'settings-value' }, grp.label),
        ),
        h('button', {
          style: { width: '32px', height: '32px', background: 'none', border: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
          onclick: () => showExerciseActions(ex, false),
        }, getIcon('more', 18, 'var(--muted)', 1.6)),
      )
    );
  });

  if (!customs.length) {
    rows.push(
      h('div', { style: { padding: '24px 16px', color: 'var(--dim)', fontSize: '13px', textAlign: 'center' } },
        'Нет своих упражнений')
    );
  }

  rows.push(h('div', { className: 'divider' }));
  rows.push(
    h('div', {
      className: 'settings-row', style: { cursor: 'pointer' },
      onclick: () => { overlay.remove(); openExerciseForm(null, false); },
    },
      h('div', { style: {
        width: '32px', height: '32px', borderRadius: '10px', flexShrink: '0',
        background: 'color-mix(in oklch, var(--accent) 18%, var(--glass-fill))',
        border: '1px solid color-mix(in oklch, var(--accent) 25%, var(--glass-border))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}, getIcon('plus', 14, 'var(--accent)', 2)),
      h('span', { style: { color: 'var(--accent)', fontSize: '14.5px', fontWeight: '500' } },
        'Добавить упражнение'),
    )
  );

  const sheet = h('div', { style: {
    margin: `0 8px calc(env(safe-area-inset-bottom, 0px) + 8px)`,
    maxHeight: '70vh', display: 'flex', flexDirection: 'column', gap: '0',
  }});

  const inner = glass({ radius: 24, padding: '0', overflow: 'hidden' },
    h('div', { style: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 16px 12px',
    }},
      h('div', { style: { fontSize: '17px', fontWeight: '600', color: 'var(--text)' } }, 'Мои упражнения'),
      h('button', {
        style: { width: '30px', height: '30px', borderRadius: '50%', border: 'none',
          background: 'var(--glass-fill)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', cursor: 'pointer' },
        onclick: () => overlay.remove(),
      }, getIcon('x', 14, 'var(--muted)', 2)),
    ),
    h('div', { className: 'divider' }),
    h('div', { style: { overflowY: 'auto', WebkitOverflowScrolling: 'touch' } }, ...rows),
  );

  sheet.appendChild(inner);
  overlay.appendChild(sheet);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}

/* ─────────────────────────────────────────
   Block 5 · Settings
───────────────────────────────────────── */
function renderSettings() {
  const settings = AppState.settings;

  return h('div', {},
    sectionLabel('Настройки'),
    glass({ radius: 22, padding: '0', overflow: 'hidden' },

      h('div', { className: 'settings-row' },
        settingsIcon('palette', 'var(--muted)'),
        h('div', { style: { flex: '1' } },
          h('div', { className: 'settings-label' }, 'Тема'),
        ),
        h('div', { className: 'theme-toggle' },
          ...[['dark','Тёмная'],['light','Светлая']].map(([k, label]) =>
            h('button', {
              className: 'theme-btn' + (settings.theme === k ? ' active' : ''),
              onclick: async () => {
                AppState.settings.theme = k;
                await DB.setSetting('theme', k);
                applyTheme(k);
                render();
              },
            }, label)
          ),
        ),
      ),

      h('div', { className: 'divider' }),

      h('div', { className: 'settings-row' },
        settingsIcon('timer', 'var(--muted)'),
        h('div', { style: { flex: '1' } },
          h('div', { className: 'settings-label' }, 'Отдых по умолчанию'),
        ),
        h('div', { style: { display: 'flex', gap: '6px' } },
          ...[60, 90, 120, 180].map(sec => {
            const active = (settings.defaultRestSec || 90) === sec;
            const label  = sec % 60 === 0 ? `${sec / 60}м` : `${sec}с`;
            return h('button', {
              style: {
                padding: '4px 8px', borderRadius: '8px', fontSize: '12px',
                border: 'none', cursor: 'pointer',
                background: active ? 'var(--accent)' : 'var(--glass-fill)',
                color: active ? 'var(--on-accent)' : 'var(--muted)',
                fontWeight: active ? '600' : '400',
              },
              onclick: async () => {
                AppState.settings.defaultRestSec = sec;
                await DB.setSetting('defaultRestSec', sec);
                render();
              },
            }, label);
          }),
        ),
      ),

      h('div', { className: 'divider' }),

      h('div', { className: 'settings-row' },
        settingsIcon('bell', 'var(--muted)'),
        h('div', { style: { flex: '1' } },
          h('div', { className: 'settings-label' }, 'Уведомления'),
          h('div', { className: 'settings-value' }, 'Ежедневное напоминание'),
        ),
        renderToggle(settings.notificationsEnabled || false, async (val) => {
          if (val && 'Notification' in window) {
            const perm = await Notification.requestPermission();
            if (perm !== 'granted') {
              showToast({ icon: 'bell', title: 'Нет разрешения', body: 'Разрешите уведомления в настройках' });
              return;
            }
          }
          AppState.settings.notificationsEnabled = val;
          await DB.setSetting('notificationsEnabled', val);
          render();
        }),
      ),
    ),
  );
}

/* ─────────────────────────────────────────
   Block 6 · Data
───────────────────────────────────────── */
function renderDataSection() {
  return h('div', {},
    sectionLabel('Данные'),
    glass({ radius: 22, padding: '0', overflow: 'hidden' },

      h('div', {
        className: 'settings-row', style: { cursor: 'pointer' },
        onclick: exportData,
      },
        settingsIcon('download', '#4ade80'),
        h('div', { style: { flex: '1' } },
          h('div', { className: 'settings-label' }, 'Экспорт данных'),
          h('div', { className: 'settings-value' }, 'Сохранить резервную копию'),
        ),
        getIcon('chevron', 12, 'var(--dim)', 1.6),
      ),

      h('div', { className: 'divider' }),

      h('div', {
        className: 'settings-row', style: { cursor: 'pointer' },
        onclick: triggerImport,
      },
        settingsIcon('upload', '#60a5fa'),
        h('div', { style: { flex: '1' } },
          h('div', { className: 'settings-label' }, 'Импорт данных'),
          h('div', { className: 'settings-value' }, 'Восстановить из файла'),
        ),
        getIcon('chevron', 12, 'var(--dim)', 1.6),
      ),

    ),
    h('div', { style: { padding: '8px 10px 0', color: 'var(--dim)', fontSize: '11px', lineHeight: '1.5' } },
      '⚠️ iOS Safari может очищать данные PWA при отсутствии активности более 7 дней. Регулярно создавайте резервные копии.',
    ),
  );
}

/* ─────────────────────────────────────────
   Block 7 · Danger zone
───────────────────────────────────────── */
function renderDangerZone() {
  const header = h('div', {
    className: 'settings-row', style: { cursor: 'pointer' },
    onclick: () => { _dangerOpen = !_dangerOpen; render(); },
  },
    h('div', { style: { flex: '1' } },
      h('div', { className: 'settings-label' }, 'Дополнительно'),
    ),
    h('div', { style: { transform: _dangerOpen ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform 0.2s' } },
      getIcon('chevron', 12, 'var(--dim)', 1.6),
    ),
  );

  const extras = _dangerOpen ? [
    h('div', { className: 'divider' }),
    h('div', { style: { padding: '14px 16px' } },
      h('button', {
        style: {
          width: '100%', padding: '14px', borderRadius: '14px', cursor: 'pointer',
          background: 'color-mix(in oklch, #ef4444 12%, var(--glass-fill))',
          border: '1px solid color-mix(in oklch, #ef4444 22%, var(--glass-border))',
          color: '#ef4444', fontSize: '14.5px', fontWeight: '600',
        },
        onclick: showResetConfirm1,
      }, 'Сбросить все данные'),
    ),
  ] : [];

  return h('div', { style: { marginTop: '8px' } },
    glass({ radius: 22, padding: '0', overflow: 'hidden' }, header, ...extras),
  );
}

function showResetConfirm1() {
  const overlay = h('div', { style: {
    position: 'fixed', inset: '0', zIndex: '2000',
    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
  }});

  const dialog = glass({ radius: 26, padding: '24px 20px' },
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: '18px', alignItems: 'center' } },
      h('div', { style: {
        width: '54px', height: '54px', borderRadius: '17px',
        background: 'color-mix(in oklch, #ef4444 15%, var(--glass-fill))',
        border: '1px solid color-mix(in oklch, #ef4444 25%, var(--glass-border))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '26px',
      }}, '⚠️'),

      h('div', { style: { textAlign: 'center' } },
        h('div', { style: { fontSize: '17px', fontWeight: '600', color: 'var(--text)', marginBottom: '8px' } },
          'Сбросить все данные?'),
        h('div', { style: { fontSize: '13px', color: 'var(--muted)', lineHeight: '1.6' } },
          'Все привычки, тренировки, достижения и настройки будут удалены безвозвратно.'),
      ),

      h('div', { style: { display: 'flex', gap: '10px', width: '100%' } },
        h('button', {
          style: {
            flex: '1', padding: '14px', borderRadius: '14px', border: 'none',
            background: 'var(--glass-fill)', color: 'var(--text)',
            fontSize: '15px', fontWeight: '500', cursor: 'pointer',
          },
          onclick: () => overlay.remove(),
        }, 'Отмена'),
        h('button', {
          style: {
            flex: '1', padding: '14px', borderRadius: '14px', border: 'none',
            background: 'color-mix(in oklch, #ef4444 18%, var(--glass-fill))',
            color: '#ef4444', fontSize: '15px', fontWeight: '600', cursor: 'pointer',
          },
          onclick: () => { overlay.remove(); showResetConfirm2(); },
        }, 'Продолжить'),
      ),
    ),
  );

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);
}

function showResetConfirm2() {
  const overlay = h('div', { style: {
    position: 'fixed', inset: '0', zIndex: '2000',
    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
  }});

  let typed = '';

  const confirmBtn = h('button', {
    style: {
      width: '100%', padding: '14px', borderRadius: '14px', border: 'none',
      background: 'var(--glass-fill)', color: 'var(--dim)',
      fontSize: '15px', fontWeight: '600', cursor: 'default', transition: 'all 0.2s',
    },
    onclick: async () => {
      if (typed !== 'УДАЛИТЬ') return;
      overlay.remove();
      try {
        await DB.importAll({
          version: 1, settings: {}, habits: [],
          completions: {}, workouts: [], exercises: [], achievements: [],
        });
        window.location.reload();
      } catch (e) {
        showToast({ icon: 'x', title: 'Ошибка сброса', body: e.message });
      }
    },
  }, 'Удалить всё');

  const input = h('input', {
    type: 'text', placeholder: 'Введите УДАЛИТЬ',
    style: {
      width: '100%', padding: '14px 16px', borderRadius: '14px', outline: 'none',
      background: 'var(--glass-fill-hi)', border: '1px solid var(--glass-border)',
      color: 'var(--text)', fontSize: '16px', boxSizing: 'border-box',
      textAlign: 'center', letterSpacing: '2px',
    },
    oninput: (e) => {
      typed = e.target.value;
      const ok = typed === 'УДАЛИТЬ';
      Object.assign(confirmBtn.style, {
        background: ok ? '#ef4444' : 'var(--glass-fill)',
        color:      ok ? '#fff'    : 'var(--dim)',
        cursor:     ok ? 'pointer' : 'default',
      });
    },
  });

  const dialog = glass({ radius: 26, padding: '24px 20px' },
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
      h('div', { style: { textAlign: 'center' } },
        h('div', { style: { fontSize: '17px', fontWeight: '600', color: '#ef4444', marginBottom: '8px' } },
          'Подтвердите удаление'),
        h('div', { style: { fontSize: '13px', color: 'var(--muted)', lineHeight: '1.5' } },
          'Введите слово УДАЛИТЬ для подтверждения'),
      ),
      input,
      confirmBtn,
      h('button', {
        style: {
          width: '100%', padding: '12px', borderRadius: '14px', border: 'none',
          background: 'none', color: 'var(--muted)', fontSize: '14px', cursor: 'pointer',
        },
        onclick: () => overlay.remove(),
      }, 'Отмена'),
    ),
  );

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);
  requestAnimationFrame(() => input.focus());
}

/* ─────────────────────────────────────────
   Helpers
───────────────────────────────────────── */
function settingsIcon(iconName, color) {
  return h('div', { style: {
    width: '32px', height: '32px', borderRadius: '10px', flexShrink: '0',
    background: `color-mix(in oklch, ${color} 15%, var(--glass-fill))`,
    border: `1px solid color-mix(in oklch, ${color} 20%, var(--glass-border))`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  }},
    getIcon(iconName, 15, color, 1.6),
  );
}

function renderToggle(value, onChange) {
  const knob  = h('div', { className: 'toggle-knob',
    style: { transform: value ? 'translateX(18px)' : 'translateX(0px)' } });
  return h('div', {
    className: 'toggle' + (value ? ' on' : ''),
    onclick: () => onChange(!value),
  }, knob);
}

/* ─────────────────────────────────────────
   Export / Import
───────────────────────────────────────── */
async function exportData() {
  try {
    const data = await DB.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `momentum-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast({ icon: 'download', title: 'Экспорт готов', body: 'Файл сохранён' });
  } catch (e) {
    showToast({ icon: 'x', title: 'Ошибка экспорта', body: e.message });
  }
}

function triggerImport() {
  const input  = document.createElement('input');
  input.type   = 'file';
  input.accept = '.json,application/json';
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data.version || !data.habits) throw new Error('Неверный формат файла');
      await DB.importAll(data);

      AppState.habits       = await DB.getHabits();
      AppState.workouts     = await DB.getWorkouts();
      AppState.exercises    = await DB.getExercises();
      AppState.achievements = await DB.getAchievements();
      const allComp         = await DB.getAllCompletions();
      AppState.completions  = {};
      for (const c of allComp) {
        const [habitId] = c.id.split('_');
        if (!AppState.completions[habitId]) AppState.completions[habitId] = new Set();
        AppState.completions[habitId].add(c.date);
      }
      const allSettings = await DB.getAllSettings();
      for (const [k, v] of Object.entries(allSettings)) AppState.settings[k] = v;
      if (AppState.settings.theme) applyTheme(AppState.settings.theme);

      showToast({ icon: 'upload', title: 'Импорт успешен', body: `${AppState.habits.length} привычек восстановлено` });
      render();
    } catch (err) {
      showToast({ icon: 'x', title: 'Ошибка импорта', body: err.message });
    }
  };
  input.click();
}

/* ─────────────────────────────────────────
   Full achievements screen
───────────────────────────────────────── */
function renderAchievements() {
  const achs = AppState.achievements;

  return h('div', { className: 'screen screen-anim' },
    h('div', { className: 'back-header' },
      iconPill('chevronL', goBack),
      h('div', { className: 'back-header-title' },
        h('div', { className: 'back-header-eyebrow' },
          `${achs.filter(a => a.unlockedAt).length} разблокировано`),
        h('div', { className: 'back-header-name' }, 'Достижения'),
      ),
      h('div', { style: { width: '44px' } }),
    ),

    sectionLabel('Все достижения'),
    h('div', { className: 'ach-grid' },
      ...achs.map(a => renderAchCard(a)),
    ),
  );
}

function renderAchCard(ach) {
  const unlocked = !!ach.unlockedAt;
  const pct = Math.min(100, Math.round((ach.progress || 0) / (ach.target || 1) * 100));

  return glass({ radius: 20, padding: '16px 16px', style: { opacity: unlocked ? '1' : '0.65' } },
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
      h('div', { style: {
        width: '44px', height: '44px', borderRadius: '14px',
        background: unlocked
          ? 'linear-gradient(135deg, color-mix(in oklch, var(--accent) 30%, var(--glass-fill-hi)), var(--glass-fill-hi))'
          : 'var(--glass-fill)',
        border: `1px solid ${unlocked ? 'color-mix(in oklch, var(--accent) 30%, var(--glass-border))' : 'var(--glass-border)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }},
        getIcon(ach.icon || 'diamond', 22, unlocked ? 'var(--accent)' : 'var(--dim)', 1.6),
      ),
      h('div', {},
        h('div', { style: { color: 'var(--text)', fontSize: '13.5px', fontWeight: '500', lineHeight: '1.3' } }, ach.name),
        h('div', { style: { color: 'var(--dim)', fontSize: '11px', marginTop: '3px', lineHeight: '1.4' } }, ach.desc),
      ),
      unlocked
        ? h('div', { style: { color: 'var(--accent)', fontSize: '11px', fontWeight: '500' } },
            `✓ ${new Date(ach.unlockedAt).toLocaleDateString('ru')}`)
        : h('div', {},
            h('div', { className: 'progress-bar-track' },
              h('div', { className: 'progress-bar-fill', style: { width: `${pct}%` } }),
            ),
            h('div', { style: { color: 'var(--dim)', fontSize: '10.5px', marginTop: '4px',
              fontVariantNumeric: 'tabular-nums' } },
              `${ach.progress || 0} / ${ach.target}`),
          ),
    ),
  );
}
