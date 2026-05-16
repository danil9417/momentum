/* ═══════════════════════════════════════════════════
   TOAST.JS — всплывающие уведомления
   ═══════════════════════════════════════════════════ */

'use strict';

let _toastTimer = null;

function showToast({ icon, title, body }) {
  const wrap = document.getElementById('toast-wrap');
  if (!wrap) return;

  if (_toastTimer) clearTimeout(_toastTimer);
  wrap.innerHTML = '';
  wrap.style.pointerEvents = 'none';

  const iconSvg = getIcon(icon, 17, 'currentColor', 1.7);

  const el = h('div', { className: 'glass glass-hi toast' },
    h('div', { className: 'toast-icon' }, iconSvg),
    h('div', { style: { flex: '1', minWidth: '0' } },
      h('div', { className: 'toast-title' }, title),
      body ? h('div', { className: 'toast-body' }, body) : null,
    ),
  );

  wrap.appendChild(el);
  _toastTimer = setTimeout(() => {
    el.style.transition = 'opacity 300ms ease';
    el.style.opacity = '0';
    setTimeout(() => { wrap.innerHTML = ''; }, 320);
  }, 2400);
}
