/* ============================================================
   输入区整理：把 QR 快捷回复压成单行、可折叠
   - 只用酒馆原生结构（#send_form / #qr--bar / .qr--button）
   - 不删除任何元素，不改动任何扩展的事件
   - 折叠状态存在 localStorage，刷新/重启后保持
   ============================================================ */

const HANDLE_ID = 'ib-qr-handle';
const LS_KEY = 'ib-qr-collapsed';
const CLASS = 'ib-qr-collapsed';

function isCollapsed() {
  try { return localStorage.getItem(LS_KEY) === '1'; } catch { return false; }
}

/* 主题/插件对 #qr--bar 有更高优先级的规则，这里用内联 !important 兜底。
   关键是 justify-content：一旦被设成 center，横向溢出时左侧永远滚不到。 */
function hardenBar(bar) {
  if (!bar) return;
  const set = (k, v) => bar.style.setProperty(k, v, 'important');
  set('flex-wrap', 'nowrap');
  set('justify-content', 'flex-start');
  set('align-items', 'center');
  set('overflow-x', 'auto');
  set('overflow-y', 'hidden');
  set('overflow-anchor', 'none');
  set('direction', 'ltr');
  set('width', '100%');
  set('max-width', '100%');
  set('min-width', '0');
  set('height', '36px');
  set('max-height', '36px');
  set('order', '20');
  set('padding', '3px 8px');
  set('margin', '4px 0 0 0');
  set('position', 'relative');
  set('background', 'var(--SmartThemeBlurTintColor, rgba(0,0,0,.25))');
  set('border-radius', '14px 14px 0 0');
}

function paintHandle() {
  const span = document.querySelector('#' + HANDLE_ID + ' > span');
  if (span) span.textContent = document.body.classList.contains(CLASS) ? '展开' : '收起';
}

function applyCollapsed(v) {
  document.body.classList.toggle(CLASS, !!v);
  try { localStorage.setItem(LS_KEY, v ? '1' : '0'); } catch { /* 无痕模式忽略 */ }
  paintHandle();
}

function ensureHandle() {
  const bar = document.getElementById('qr--bar');
  if (!bar) return;

  hardenBar(bar);

  /* 这一行没有任何按钮时不放把手，避免凭空多出一条空行 */
  if (!bar.querySelector('.qr--button, .qr--buttons')) {
    const old = document.getElementById(HANDLE_ID);
    if (old) old.remove();
    return;
  }

  if (document.getElementById(HANDLE_ID)) return;

  const h = document.createElement('div');
  h.id = HANDLE_ID;
  h.setAttribute('role', 'button');
  h.tabIndex = 0;
  h.title = '收起快捷回复栏';
  h.innerHTML = '<span>收起</span>';

  const toggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    applyCollapsed(!document.body.classList.contains(CLASS));
  };
  h.addEventListener('click', toggle);
  h.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') toggle(e);
  });

  bar.appendChild(h);
  paintHandle();
}

function boot() {
  if (!document.getElementById('send_form')) {
    setTimeout(boot, 400);
    return;
  }

  ensureHandle();
  applyCollapsed(isCollapsed());

  /* 只在启动阶段把横向滚动归零，之后交给用户，避免“滑了又被拉回” */
  [0, 600, 1800, 3500].forEach((ms) => setTimeout(() => {
    const bar = document.getElementById('qr--bar');
    if (bar) bar.scrollLeft = 0;
  }, ms));

  /* 切换聊天、主题重绘、插件刷新后，把手被删了就补回来 */
  const observer = new MutationObserver(() => ensureHandle());
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
