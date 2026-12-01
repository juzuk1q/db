'use strict';

const sessionValues = new Map();
const safe = {
  get(key) {
    if (sessionValues.has(key)) return sessionValues.get(key);
    try { return localStorage.getItem(key); }
    catch { return null; }
  },
  set(key, value) {
    sessionValues.set(key, value);
    try { localStorage.setItem(key, value); }
    catch { /* Progress remains usable in the current document. */ }
  }
};

function bindTheme() {
  const button = document.querySelector('#theme');
  const icon = button.querySelector('.theme-icon');
  const label = button.querySelector('.theme-label');
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let choice = safe.get('opbd-theme');
  if (choice !== 'dark' && choice !== 'light') choice = null;

  const refresh = () => {
    if (choice) document.documentElement.dataset.theme = choice;
    else delete document.documentElement.dataset.theme;
    const dark = choice ? choice === 'dark' : preference.matches;
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    icon.textContent = dark ? '☀' : '☾';
    label.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
  };

  button.addEventListener('click', () => {
    const dark = choice ? choice === 'dark' : preference.matches;
    choice = dark ? 'light' : 'dark';
    safe.set('opbd-theme', choice);
    refresh();
  });

  preference.addEventListener('change', refresh);
  refresh();
}

function bindMenu() {
  const sidebar = document.querySelector('#side-nav');
  const toggle = document.querySelector('#menu-toggle');
  const close = document.querySelector('#menu-close');
  const backdrop = document.querySelector('#nav-backdrop');
  const content = document.querySelector('.page-shell');
  const skip = document.querySelector('.skip-link');
  const mobile = window.matchMedia('(max-width: 860px)');
  let isOpen = false;

  function setOpen(show, restoreFocus = true) {
    isOpen = show;
    sidebar.classList.toggle('is-open', show);
    document.body.classList.toggle('menu-open', show);
    backdrop.hidden = !show;
    content.inert = show;
    skip.inert = show;
    toggle.setAttribute('aria-expanded', String(show));
    if (show) {
      sidebar.setAttribute('role', 'dialog');
      sidebar.setAttribute('aria-modal', 'true');
      sidebar.setAttribute('aria-labelledby', 'nav-heading');
      close.focus();
      return;
    }
    sidebar.removeAttribute('role');
    sidebar.removeAttribute('aria-modal');
    sidebar.removeAttribute('aria-labelledby');
    if (restoreFocus && mobile.matches) toggle.focus();
  }

  toggle.addEventListener('click', () => {
    if (mobile.matches) setOpen(true);
  });
  close.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));
  sidebar.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (isOpen) setOpen(false, false);
  }));
  mobile.addEventListener('change', () => {
    if (isOpen && !mobile.matches) setOpen(false, false);
  });

  document.addEventListener('keydown', event => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = Array.from(sidebar.querySelectorAll('a[href], button:not([disabled])'));
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

const keywords = new Set((
  'SELECT DISTINCT FROM WHERE JOIN LEFT RIGHT INNER CROSS OUTER ON USING ' +
  'GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET AS AND OR NOT EXISTS IS NULL LIKE BETWEEN IN ' +
  'UNION ALL EXCEPT INTERSECT CREATE TABLE ALTER DROP COLUMN INDEX UNIQUE VIEW TRIGGER ' +
  'ADD RENAME TO INSERT INTO VALUES UPDATE SET DELETE CASCADE PRIMARY KEY REFERENCES ' +
  'FOREIGN CHECK DEFAULT RESTRICT PRAGMA BEGIN COMMIT ROLLBACK SAVEPOINT AFTER BEFORE OF ' +
  'WHEN END WITH EXPLAIN QUERY PLAN AUTOINCREMENT RAISE ABORT'
).split(' '));
const sqlTokens = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|\b\d+(?:\.\d+)?\b|[A-Za-z_][A-Za-z_0-9]*/g;

function highlightSql(block, original) {
  const fragment = document.createDocumentFragment();
  let tail = 0;
  for (const token of original.matchAll(sqlTokens)) {
    const word = token[0];
    fragment.append(original.slice(tail, token.index));
    let type;
    if (word.startsWith('--') || word.startsWith('/*')) type = 'comment';
    else if (word.startsWith("'") || word.startsWith('"')) type = 'string';
    else if (/^\d/.test(word)) type = 'number';
    else if (keywords.has(word.toUpperCase())) type = 'keyword';
    if (type) {
      const span = document.createElement('span');
      span.className = 'sql-' + type;
      span.textContent = word;
      fragment.append(span);
    } else {
      fragment.append(word);
    }
    tail = token.index + word.length;
  }
  fragment.append(original.slice(tail));
  block.replaceChildren(fragment);
}

function legacyCopy(original) {
  const field = document.createElement('textarea');
  field.value = original;
  field.readOnly = true;
  field.className = 'clipboard-fallback';
  document.body.append(field);
  field.select();
  try { return document.execCommand('copy'); }
  catch { return false; }
  finally { field.remove(); }
}

function bindCode() {
  document.querySelectorAll('pre').forEach(pre => {
    const block = pre.querySelector('code') || pre;
    const original = block.textContent;
    if (block.classList.contains('language-sql') || /^\s*(?:--|SELECT|CREATE|ALTER|INSERT|BEGIN|UPDATE|DELETE|PRAGMA)\b/i.test(original)) {
      highlightSql(block, original);
    }
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', 'Блок кода с прокруткой');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = 'Копировать';
    button.setAttribute('aria-live', 'polite');
    let timer;

    button.addEventListener('click', async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(original);
        copied = true;
      } catch {
        copied = legacyCopy(original);
        button.focus({ preventScroll: true });
      }
      clearTimeout(timer);
      if (copied) {
        button.dataset.copied = 'true';
        button.textContent = 'Скопировано';
        timer = setTimeout(() => {
          delete button.dataset.copied;
          button.textContent = 'Копировать';
        }, 2400);
      } else {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = 'Выделено · Ctrl+C';
      }
    });
    pre.before(button);
  });
}

const resumePage = /^(?:topic-0[1-9]|exam-questions|quiz|glossary|cheatsheet)\.html$/;
const resumeSection = /^(?:q[0-9]{2}|check-[0-9]+|(?:situation|practical)-[0-9]{2}|cases|variants)$/;

function rememberPlace(anchor = location.hash.slice(1)) {
  const filename = location.pathname.split('/').at(-1);
  if (!resumePage.test(filename)) return;
  const section = resumeSection.test(anchor) && document.getElementById(anchor) ? '#' + anchor : '';
  safe.set('opbd-resume-location', filename + section);
}

function bindProgress() {
  const topic = document.body.dataset.topic;
  if (topic) safe.set('opbd-last-topic', topic);
  rememberPlace();

  const checks = Array.from(document.querySelectorAll('[data-done]'));
  const learned = document.querySelector('#learned');
  const totalBar = document.querySelector('#course-progress');
  const last = document.querySelector('#last');
  const resume = document.querySelector('#continue-study');
  if (last) last.textContent = safe.get('opbd-score') || 'нет результата';

  function refresh() {
    let count = 0;
    for (const check of checks) {
      if (check.checked) count++;
      const card = check.closest('.topic-card');
      if (!card) continue;
      card.dataset.learned = String(check.checked);
      card.querySelector('progress').value = Number(check.checked);
    }

    if (learned) learned.textContent = count + ' из 9';
    if (totalBar) totalBar.value = count;
    if (resume) {
      const stored = safe.get('opbd-last-topic');
      const firstUnread = checks.find(check => !check.checked)?.dataset.done.slice(5) || '1';
      const next = /^[1-9]$/.test(stored) ? stored : firstUnread;
      const [resumeFile, resumeAnchor] = (safe.get('opbd-resume-location') || '').split('#');
      const fallback = 'topic-' + next.padStart(2, '0') + '.html';
      resume.href = resumePage.test(resumeFile)
        ? resumeFile + (resumeSection.test(resumeAnchor) ? '#' + resumeAnchor : '')
        : fallback;
    }
  }

  const restore = () => {
    checks.forEach(input => {
      input.checked = safe.get('opbd-' + input.dataset.done) === '1';
    });
    refresh();
  };
  for (const input of checks) {
    input.addEventListener('change', () => {
      safe.set('opbd-' + input.dataset.done, input.checked ? '1' : '0');
      refresh();
    });
  }

  restore();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    sessionValues.clear();
    if (topic) safe.set('opbd-last-topic', topic);
    rememberPlace();
    if (last) last.textContent = safe.get('opbd-score') || 'нет результата';
    restore();
  });
}

function bindSearch() {
  const normalize = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  document.querySelectorAll('[data-search]').forEach(input => {
    const targets = Array.from(document.querySelectorAll(input.dataset.search));
    const corpus = targets.map(node => normalize(node.textContent));
    const status = document.querySelector('#search-status');
    const update = () => {
      const words = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
      let shown = 0;
      targets.forEach((target, index) => {
        const matches = words.every(word => corpus[index].includes(word));
        target.hidden = !matches || (target.classList.contains('searchresult') && !words.length);
        if (!target.hidden) shown++;
      });
      if (status) status.textContent = words.length ? 'Найдено страниц: ' + shown : '';
    };
    input.addEventListener('input', update);
    update();
  });
}

function bindSpoilers() {
  const main = document.querySelector('main');
  const openAll = document.querySelector('#open-all');
  const closeAll = document.querySelector('#close-all');
  const mode = document.querySelector('#question-mode');
  const answers = () => Array.from(main.querySelectorAll('details'));
  let questionOnly = false;

  function setQuestionOnly(active) {
    questionOnly = active;
    main.classList.toggle('question-only', active);
    mode.setAttribute('aria-pressed', String(active));
    openAll.disabled = active;
    closeAll.disabled = active;
    for (const detail of answers()) {
      const summary = detail.querySelector('summary');
      if (active) {
        detail.open = false;
        summary.setAttribute('aria-disabled', 'true');
      } else {
        summary.removeAttribute('aria-disabled');
      }
    }
  }

  openAll?.addEventListener('click', () => {
    for (const detail of answers()) if (!detail.hidden) detail.open = true;
  });
  closeAll?.addEventListener('click', () => {
    for (const detail of answers()) detail.open = false;
  });
  mode?.addEventListener('click', () => setQuestionOnly(!questionOnly));
  main.addEventListener('click', event => {
    const summary = event.target.closest('summary');
    if (!summary) return;
    if (questionOnly) {
      event.preventDefault();
      return;
    }
    const detail = summary.parentElement;
    if (detail.id && !detail.open) rememberPlace(detail.id);
  });

  function openLink() {
    const id = location.hash.slice(1);
    const target = id && document.getElementById(id);
    if (!questionOnly && target?.tagName === 'DETAILS') {
      target.open = true;
      // Give the browser time to apply details layout before scrolling.
      requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    }
  }
  window.addEventListener('hashchange', () => {
    rememberPlace();
    openLink();
  });
  openLink();
}

bindTheme();
bindMenu();
bindCode();
bindProgress();
bindSearch();
bindSpoilers();
