'use strict';

(() => {
  const page = document.querySelector('.practice-main');
  const el = id => document.getElementById(id);
  const editor = el('practice-sql');
  const modeButtons = Array.from(page.querySelectorAll('[data-practice-mode]'));
  const tasks = PRACTICE_TASKS;
  const situations = PRACTICE_SITUATIONS;
  const cards = PRACTICE_CARDS;
  const grades = { new: 'Не решена', solved: 'Решена', assisted: 'Решена с подсказкой' };
  const caseGrades = { new: 'Не пройдена', known: 'Знаю', unknown: 'Повторить' };
  const reportKey = 'opbd-practice-progress-v1';
  const caseKey = 'opbd-practice-situations-v1';
  const cardKey = 'opbd-practice-cards-v1';
  const drafts = new Map();
  const currentByMode = new Map();
  let mode = 'solve';
  let SQL;
  let current;
  let database;
  let currentCase;
  let caseOpen = false;
  let currentCard;
  let cardOpen = false;

  function readStored(key) {
    try {
      const value = JSON.parse(safe.get(key) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch {
      return {};
    }
  }

  const progress = readStored(reportKey);
  const caseMarks = readStored(caseKey);
  const marks = readStored(cardKey);
  const level = id => Math.max(0, Math.min(3, Number(progress[id]?.hint) || 0));
  const status = id => {
    const currentStatus = progress[id]?.status;
    return currentStatus === 'solved' || currentStatus === 'assisted' ? currentStatus : 'new';
  };
  const caseStatus = id => {
    const value = caseMarks[id];
    return value === 'known' || value === 'unknown' ? value : 'new';
  };

  function saveProgress(id, change) {
    progress[id] = { hint: level(id), status: status(id), ...change };
    safe.set(reportKey, JSON.stringify(progress));
  }

  function node(tag, text, className) {
    const value = document.createElement(tag);
    if (text !== undefined) value.textContent = text;
    if (className) value.className = className;
    return value;
  }

  function options(select, values) {
    for (const value of values) {
      const option = node('option', value);
      option.value = value;
      select.append(option);
    }
  }

  const solveVariants = Array.from(new Set(tasks.filter(task => task.mode === 'solve').map(task => task.variant)));
  options(el('filter-variant'), solveVariants);
  options(el('filter-topic'), Array.from(new Set(tasks.map(task => task.topic))));
  options(el('filter-difficulty'), ['Начальная', 'Средняя', 'Сложная']);
  options(el('filter-case-topic'), Array.from(new Set(situations.map(item => item.topic))));

  function filteredTasks() {
    const variant = mode === 'solve' ? el('filter-variant').value : '';
    const topic = el('filter-topic').value;
    const difficulty = el('filter-difficulty').value;
    const grade = el('filter-status').value;
    return tasks.filter(task => task.mode === mode &&
      (!variant || task.variant === variant) &&
      (!topic || task.topic === topic) &&
      (!difficulty || task.difficulty === difficulty) &&
      (!grade || grade === status(task.id)));
  }

  function updateProgress() {
    const meterText = el('practice-meter-text');
    const bar = el('practice-progress');
    if (mode === 'cases') {
      const known = situations.filter(item => caseStatus(item.id) === 'known').length;
      const repeat = situations.filter(item => caseStatus(item.id) === 'unknown').length;
      meterText.replaceChildren(
        'Знаю ', node('strong', known + ' из ' + situations.length),
        ' · Повторить ', node('strong', String(repeat))
      );
      bar.value = known;
      bar.max = situations.length;
      return;
    }
    if (mode === 'cards') {
      const known = cards.filter(card => marks[card.id] === 'known').length;
      const repeat = cards.filter(card => marks[card.id] === 'unknown').length;
      meterText.replaceChildren(
        'Знаю ', node('strong', known + ' из ' + cards.length),
        ' · Повторить ', node('strong', String(repeat))
      );
      bar.value = known;
      bar.max = cards.length;
      return;
    }
    const modeTasks = tasks.filter(task => task.mode === mode);
    const independent = modeTasks.filter(task => status(task.id) === 'solved').length;
    const assisted = modeTasks.filter(task => status(task.id) === 'assisted').length;
    meterText.replaceChildren(
      'Решено упражнений ', node('strong', (independent + assisted) + ' из ' + modeTasks.length),
      ' · С подсказкой ', node('strong', String(assisted))
    );
    bar.value = independent + assisted;
    bar.max = modeTasks.length;
  }

  function renderList() {
    const visible = filteredTasks();
    const list = el('practice-task-list');
    list.replaceChildren(...visible.map(task => {
      const button = node('button', undefined, 'practice-task-button');
      button.type = 'button';
      button.dataset.taskId = task.id;
      if (current?.id === task.id) button.setAttribute('aria-current', 'true');
      button.append(node('span', task.id, 'practice-task-index'),
        node('span', task.title, 'practice-task-label'),
        node('span', grades[status(task.id)] + ' · ' + task.difficulty, 'practice-task-state'));
      button.addEventListener('click', () => {
        present(task);
        el('practice-task-title').focus({ preventScroll: true });
        if (window.matchMedia('(max-width: 850px)').matches) {
          el('practice-task-title').scrollIntoView({ block: 'start' });
        }
      });
      return button;
    }));
    el('practice-filter-count').textContent = 'Найдено задач: ' + visible.length;
    el('practice-empty').hidden = visible.length > 0;
    updateProgress();
    return visible;
  }

  function renderStatus() {
    const pill = el('practice-status');
    pill.textContent = grades[status(current.id)];
    pill.dataset.grade = status(current.id);
  }

  function markOutput(element, kind, title, details = []) {
    element.hidden = false;
    element.dataset.kind = kind;
    element.replaceChildren(node('strong', title));
    if (details.length) {
      const list = node('ul');
      list.append(...details.map(detail => node('li', detail)));
      element.append(list);
    }
  }

  function littleTable(headers, values, caption) {
    const region = node('div', undefined, 'practice-table-wrap');
    region.tabIndex = 0;
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', caption);
    const table = node('table', undefined, 'practice-table');
    table.append(node('caption', caption, 'practice-sr-only'));
    const head = node('thead');
    const header = node('tr');
    for (const column of headers) {
      const th = node('th', column);
      th.scope = 'col';
      header.append(th);
    }
    head.append(header);
    const body = node('tbody');
    for (const row of values) {
      const tr = node('tr');
      for (const item of row) {
        const value = item instanceof Uint8Array
          ? 'BLOB (' + item.length + ' байт)'
          : item === null ? 'NULL' : item === '' ? "''" : String(item);
        tr.append(node('td', value, item === null ? 'practice-null' : undefined));
      }
      body.append(tr);
    }
    table.append(head, body);
    region.append(table);
    return region;
  }

  function showSchema() {
    const tables = PracticeEngine.preview(database);
    const area = el('practice-schema-content');
    area.replaceChildren();
    if (!tables.length) {
      area.append(node('p', 'Исходных таблиц нет. Создайте таблицы по условию задания.'));
      return;
    }
    tables.forEach((table, index) => {
      const section = node('details', undefined, 'practice-table-section');
      section.open = index === 0;
      section.append(node('summary', table.name + ' · записей: ' + table.count));
      const fields = table.fields.map(field => {
        const links = table.links.filter(link => link.child === field.name);
        const settings = [
          field.pk ? 'PK ' + field.pk : '',
          field.required ? 'NOT NULL' : '',
          field.defaultValue === null ? '' : 'DEFAULT ' + field.defaultValue,
          ...table.unique.filter(key => key.fields.includes(field.name)).map(key =>
            'UNIQUE (' + key.fields.join(', ') + ')' + (key.partial ? ' частичный' : '')),
          ...links.map(link => 'FK → ' + link.parent + '.' + link.target +
            (link.remove === 'NO ACTION' ? '' : ' · ON DELETE ' + link.remove))
        ].filter(Boolean).join(' · ');
        return [field.name, field.type || '—', settings || '—'];
      });
      section.append(littleTable(['Поле', 'Тип', 'Ключи и свойства'], fields, 'Схема ' + table.name));
      if (table.count) {
        section.append(node('p', 'Первые ' + table.sample.values.length + ' из ' + table.count + ' строк.', 'muted'),
          littleTable(table.sample.columns, table.sample.values, 'Данные ' + table.name));
      } else {
        section.append(node('p', 'Исходная таблица пуста.', 'muted'));
      }
      area.append(section);
    });
  }

  function closeDatabase() {
    if (database) {
      database.close();
      database = null;
    }
  }

  function resetDatabase() {
    closeDatabase();
    database = PracticeEngine.create(SQL, current);
    showSchema();
  }

  function syncScroll() {
    const mirror = el('practice-mirror');
    mirror.scrollTop = editor.scrollTop;
    mirror.scrollLeft = editor.scrollLeft;
  }

  function updateEditor() {
    highlightSql(el('practice-mirror'), editor.value + '\n');
    syncScroll();
    if (current) drafts.set(current.id, editor.value);
  }

  function hintCode(sql) {
    const pre = node('pre');
    pre.tabIndex = 0;
    const code = node('code');
    highlightSql(code, sql);
    pre.append(code);
    return pre;
  }

  function showHints() {
    const shown = level(current.id);
    const output = el('practice-hints');
    output.replaceChildren();
    const button = el('practice-hint');
    button.disabled = shown === 3;
    button.textContent = shown === 0 ? 'Подсказка 1 из 3' :
      shown === 1 ? 'Подсказка 2 из 3' : shown === 2 ? 'Подсказка 3 · открыть решение' : 'Открыты все подсказки';

    if (shown >= 1) {
      output.append(node('h4', '1. Намёк'), node('p', current.hints.clue));
    }
    if (shown >= 2) {
      output.append(node('h4', '2. Каркас запроса'), hintCode(current.hints.skeleton));
    }
    if (shown >= 3) {
      const practiceSource = node('a', 'Разбор в материалах');
      practiceSource.href = current.source.href;
      output.append(node('h4', '3. Полное решение'), hintCode(current.reference),
        node('p', current.hints.explanation), practiceSource);
    }
  }

  function present(task) {
    if (current?.id !== task.id || !database) {
      current = task;
      currentByMode.set(mode, task.id);
      resetDatabase();
      el('practice-task-title').textContent = task.id + '. ' + task.title;
      el('practice-prompt').textContent = task.prompt;
      el('practice-meta').textContent = (task.variant ? task.variant + ' · ' : '') + task.topic + ' · ' + task.difficulty;
      el('practice-source').textContent = task.source.label;
      el('practice-note').hidden = !task.note;
      el('practice-note-text').textContent = task.note || '';
      el('practice-task').hidden = false;
      el('practice-run-result').hidden = true;
      el('practice-verdict').hidden = true;
      editor.value = drafts.get(task.id) ?? task.starter ?? '';
      editor.scrollTop = 0;
      editor.scrollLeft = 0;
      updateEditor();
      showHints();
    }
    renderStatus();
    renderList();
    el('practice-task-list').querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', container: 'nearest' });
  }

  function chooseTask() {
    el('filter-variant-wrap').hidden = mode !== 'solve';
    const visible = renderList();
    const selected = visible.find(task => task.id === currentByMode.get(mode)) || visible[0];
    if (selected) present(selected);
    else {
      current = null;
      closeDatabase();
      el('practice-task').hidden = true;
    }
  }

  function runQuery() {
    if (!current || !database) return;
    const out = el('practice-run-result');
    if (!editor.value.trim()) {
      markOutput(out, 'error', 'Введите SQL-запрос.');
      return;
    }
    try {
      const { sets, steps } = PracticeEngine.execute(database, editor.value);
      if (!steps.length) {
        markOutput(out, 'error', 'В редакторе нет SQL-команд.');
        return;
      }
      if (!sets.length) {
        const changed = steps.reduce((sum, step) => sum + step.changes, 0);
        markOutput(out, 'success', 'Команды выполнены. Строк затронуто напрямую: ' + changed + '.');
      } else {
        markOutput(out, 'neutral', 'Результат выполнения');
        for (const [index, result] of sets.entries()) {
          const title = 'Выборка ' + (index + 1) + ' · строк: ' + result.values.length;
          out.append(node('p', title, 'muted'), littleTable(result.columns, result.values.slice(0, 100), title));
          if (result.values.length > 100) out.append(node('p', 'Показаны первые 100 строк.', 'muted'));
        }
      }
    } catch (err) {
      markOutput(out, 'error', 'Запрос не выполнен.', [PracticeEngine.explainError(err)]);
    }
  }

  function checkQuery() {
    if (!current || !SQL) return;
    const result = PracticeEngine.examine(SQL, current, editor.value);
    const out = el('practice-verdict');
    if (!result.ok) {
      markOutput(out, 'error', 'Ответ пока не принят.', result.notes);
      return;
    }
    const nextStatus = status(current.id) === 'solved' || level(current.id) < 3 ? 'solved' : 'assisted';
    saveProgress(current.id, { status: nextStatus });
    renderStatus();
    renderList();
    markOutput(out, 'success', 'Ответ принят. ' + grades[nextStatus] + '.');
  }

  // Situational (oral) mode
  function filteredCases() {
    const topic = el('filter-case-topic').value;
    const grade = el('filter-case-status').value;
    return situations.filter(item =>
      (!topic || item.topic === topic) &&
      (!grade || grade === caseStatus(item.id)));
  }

  function renderCaseStatus() {
    if (!currentCase) return;
    const pill = el('case-status');
    const st = caseStatus(currentCase.id);
    pill.textContent = caseGrades[st];
    pill.dataset.grade = st === 'known' ? 'solved' : st === 'unknown' ? 'assisted' : 'new';
  }

  function renderCaseList() {
    const visible = filteredCases();
    const list = el('practice-case-list');
    list.replaceChildren(...visible.map(item => {
      const button = node('button', undefined, 'practice-task-button');
      button.type = 'button';
      button.dataset.caseId = item.id;
      if (currentCase?.id === item.id) button.setAttribute('aria-current', 'true');
      button.append(
        node('span', item.id, 'practice-task-index'),
        node('span', item.title, 'practice-task-label'),
        node('span', caseGrades[caseStatus(item.id)] + ' · устно', 'practice-task-state')
      );
      button.addEventListener('click', () => {
        presentCase(item);
        el('case-title').focus({ preventScroll: true });
        if (window.matchMedia('(max-width: 850px)').matches) {
          el('case-title').scrollIntoView({ block: 'start' });
        }
      });
      return button;
    }));
    el('case-filter-count').textContent = 'Найдено задач: ' + visible.length;
    el('case-empty').hidden = visible.length > 0;
    updateProgress();
    return visible;
  }

  function renderCaseAnswerState() {
    el('case-answer-box').hidden = !caseOpen;
    el('case-show').setAttribute('aria-expanded', String(caseOpen));
    el('case-show').textContent = caseOpen ? 'Скрыть устный ответ' : 'Показать устный ответ';
    el('case-known').disabled = !caseOpen;
    el('case-unknown').disabled = !caseOpen;
  }

  function presentCase(item) {
    currentCase = item;
    caseOpen = false;
    el('case-title').textContent = item.id + '. ' + item.title;
    el('case-meta').textContent = item.topic + ' · устный разбор';
    el('case-condition').textContent = item.condition;
    el('case-figure-title').textContent = item.figureTitle;
    el('case-figure').innerHTML = item.figureHtml;
    el('case-assignment').replaceChildren(...item.assignment.map(text => node('li', text)));
    el('case-oral-answer').textContent = item.oralAnswer;
    el('case-note').hidden = !item.note;
    el('case-note-text').textContent = item.note || '';
    el('case-target').textContent = item.targetSchema;
    el('case-sql').replaceChildren(hintCode(item.sqlDemo));
    el('case-source-link').href = item.href;
    el('practice-case-card').hidden = false;
    renderCaseAnswerState();
    renderCaseStatus();
    renderCaseList();
    el('practice-case-list').querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', container: 'nearest' });
  }

  function chooseCase() {
    const visible = renderCaseList();
    const selected = visible.find(item => item.id === currentCase?.id) || visible[0];
    if (selected) presentCase(selected);
    else {
      currentCase = null;
      el('practice-case-card').hidden = true;
    }
  }

  function nextRandomCase() {
    const visible = filteredCases();
    if (!visible.length) return;
    const pool = visible.length > 1 ? visible.filter(item => item.id !== currentCase?.id) : visible;
    const weighted = pool.map(item => {
      const st = caseStatus(item.id);
      return { item, weight: st === 'unknown' ? 5 : st === 'known' ? 1 : 2 };
    });
    let pick = Math.random() * weighted.reduce((sum, choice) => sum + choice.weight, 0);
    let chosen = weighted.at(-1).item;
    for (const entry of weighted) {
      pick -= entry.weight;
      if (pick < 0) {
        chosen = entry.item;
        break;
      }
    }
    presentCase(chosen);
  }

  function rateCase(value) {
    if (!caseOpen || !currentCase) return;
    caseMarks[currentCase.id] = value;
    safe.set(caseKey, JSON.stringify(caseMarks));
    nextRandomCase();
    el('case-show').focus();
  }

  // Theoretical flashcards
  function renderCard() {
    if (!currentCard) return;
    el('flash-question').textContent = currentCard.question;
    el('flash-answer').innerHTML = currentCard.answer;
    el('flash-answer').hidden = !cardOpen;
    el('flash-show').setAttribute('aria-expanded', String(cardOpen));
    el('flash-show').textContent = cardOpen ? 'Скрыть ответ' : 'Показать краткий ответ';
    el('flash-known').disabled = !cardOpen;
    el('flash-unknown').disabled = !cardOpen;
    el('flash-count').textContent = 'Знаю: ' + cards.filter(card => marks[card.id] === 'known').length +
      ' из ' + cards.length + ' · Повторить: ' + cards.filter(card => marks[card.id] === 'unknown').length;
    updateProgress();
  }

  function nextCard() {
    const pool = cards.filter(card => card.id !== currentCard?.id);
    const weighted = pool.map(card => ({
      card, weight: marks[card.id] === 'unknown' ? 5 : marks[card.id] === 'known' ? 1 : 2
    }));
    let pick = Math.random() * weighted.reduce((sum, choice) => sum + choice.weight, 0);
    currentCard = weighted.at(-1).card;
    for (const { card, weight } of weighted) {
      pick -= weight;
      if (pick < 0) {
        currentCard = card;
        break;
      }
    }
    cardOpen = false;
    renderCard();
  }

  function rateCard(value) {
    if (!cardOpen) return;
    marks[currentCard.id] = value;
    safe.set(cardKey, JSON.stringify(marks));
    nextCard();
    el('flash-show').focus();
  }

  function setMode(value) {
    mode = value;
    el('practice-workspace').hidden = mode !== 'solve' && mode !== 'debug';
    el('practice-cases').hidden = mode !== 'cases';
    el('practice-flashcards').hidden = mode !== 'cards';
    for (const button of modeButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.practiceMode === value));
    }
    if (mode === 'cards') {
      if (!currentCard) nextCard();
      else renderCard();
    } else if (mode === 'cases') {
      chooseCase();
    } else if (SQL) {
      chooseTask();
    } else {
      updateProgress();
    }
  }

  modeButtons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.practiceMode)));
  ['filter-variant', 'filter-topic', 'filter-difficulty', 'filter-status'].forEach(id =>
    el(id).addEventListener('change', () => SQL && chooseTask()));
  ['filter-case-topic', 'filter-case-status'].forEach(id =>
    el(id).addEventListener('change', () => chooseCase()));
  editor.addEventListener('input', updateEditor);
  editor.addEventListener('scroll', syncScroll);
  editor.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      runQuery();
    }
  });
  el('practice-run').addEventListener('click', runQuery);
  el('practice-check').addEventListener('click', checkQuery);
  el('practice-reset').addEventListener('click', () => {
    if (!current) return;
    resetDatabase();
    el('practice-verdict').hidden = true;
    markOutput(el('practice-run-result'), 'neutral', 'База восстановлена из исходных данных. SQL в редакторе сохранён.');
  });
  el('practice-hint').addEventListener('click', () => {
    if (!current || level(current.id) >= 3) return;
    saveProgress(current.id, { hint: level(current.id) + 1 });
    showHints();
  });

  el('case-show').addEventListener('click', () => {
    caseOpen = !caseOpen;
    renderCaseAnswerState();
  });
  el('case-random').addEventListener('click', nextRandomCase);
  el('case-next').addEventListener('click', nextRandomCase);
  el('case-known').addEventListener('click', () => rateCase('known'));
  el('case-unknown').addEventListener('click', () => rateCase('unknown'));

  el('flash-show').addEventListener('click', () => {
    cardOpen = !cardOpen;
    renderCard();
  });
  el('flash-next').addEventListener('click', nextCard);
  el('flash-known').addEventListener('click', () => rateCard('known'));
  el('flash-unknown').addEventListener('click', () => rateCard('unknown'));

  updateProgress();
  Promise.resolve().then(() => initSqlJs()).then(engine => {
    SQL = engine;
    const probe = new SQL.Database();
    try {
      el('practice-engine').textContent = 'SQLite ' + probe.exec('SELECT sqlite_version();')[0].values[0][0] + ' · офлайн';
    } finally {
      probe.close();
    }
    el('practice-workspace').setAttribute('aria-busy', 'false');
    if (mode === 'solve' || mode === 'debug') chooseTask();
  }).catch(err => {
    el('practice-workspace').setAttribute('aria-busy', 'false');
    el('practice-engine').textContent = 'Не удалось запустить SQLite.';
    markOutput(el('practice-start-error'), 'error', 'Движок не запустился. Проверьте, что папка assets/sqljs осталась рядом со страницей.',
      [PracticeEngine.explainError(err)]);
  });
})();
