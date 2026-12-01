'use strict';

(() => {
  const page = document.querySelector('.practice-main');
  const el = id => document.getElementById(id);
  const editor = el('practice-sql');
  const modeButtons = Array.from(page.querySelectorAll('[data-practice-mode]'));
  const tasks = PRACTICE_TASKS;
  const cards = PRACTICE_CARDS;
  const grades = { new: 'Не решена', solved: 'Решена', assisted: 'Решена с подсказкой' };
  const reportKey = 'opbd-practice-progress-v1';
  const cardKey = 'opbd-practice-cards-v1';
  const drafts = new Map();
  const currentByMode = new Map();
  let mode = 'solve';
  let SQL;
  let current;
  let database;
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
  const marks = readStored(cardKey);
  const level = id => Math.max(0, Math.min(3, Number(progress[id]?.hint) || 0));
  const status = id => {
    const currentStatus = progress[id]?.status;
    return currentStatus === 'solved' || currentStatus === 'assisted' ? currentStatus : 'new';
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

  options(el('filter-topic'), Array.from(new Set(tasks.map(task => task.topic))));
  options(el('filter-difficulty'), ['Начальная', 'Средняя', 'Сложная']);

  function filteredTasks() {
    const topic = el('filter-topic').value;
    const difficulty = el('filter-difficulty').value;
    const grade = el('filter-status').value;
    return tasks.filter(task => task.mode === mode &&
      (!topic || task.topic === topic) &&
      (!difficulty || task.difficulty === difficulty) &&
      (!grade || grade === status(task.id)));
  }

  function updateProgress() {
    const independent = tasks.filter(task => status(task.id) === 'solved').length;
    const assisted = tasks.filter(task => status(task.id) === 'assisted').length;
    el('practice-count').textContent = (independent + assisted) + ' из ' + tasks.length;
    el('practice-assisted').textContent = assisted;
    el('practice-progress').value = independent + assisted;
    el('practice-progress').max = tasks.length;
  }

  function renderList() {
    const visible = filteredTasks();
    const list = el('practice-task-list');
    list.replaceChildren(...visible.map(task => {
      const button = node('button', undefined, 'practice-task-button');
      button.type = 'button';
      button.dataset.taskId = task.id;
      if (current?.id === task.id) button.setAttribute('aria-current', 'true');
      button.append(node('span',task.id,'practice-task-index'),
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
    const region = node('div',undefined,'practice-table-wrap');
    region.tabIndex = 0;
    region.setAttribute('role','region');
    region.setAttribute('aria-label',caption);
    const table = node('table',undefined,'practice-table');
    table.append(node('caption',caption,'practice-sr-only'));
    const head = node('thead');
    const header = node('tr');
    for (const column of headers) {
      const th = node('th',column);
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
        tr.append(node('td',value,item === null ? 'practice-null' : undefined));
      }
      body.append(tr);
    }
    table.append(head,body);
    region.append(table);
    return region;
  }

  function showSchema() {
    const tables = PracticeEngine.preview(database);
    const area = el('practice-schema-content');
    area.replaceChildren();
    if (!tables.length) {
      area.append(node('p','Исходных таблиц нет. Создайте таблицу по условию.'));
      return;
    }
    tables.forEach((table, index) => {
      const section = node('details',undefined,'practice-table-section');
      section.open = index === 0;
      section.append(node('summary',table.name + ' · записей: ' + table.count));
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
      section.append(littleTable(['Поле','Тип','Ключи и свойства'],fields,'Схема ' + table.name));
      if (table.count) {
        section.append(node('p','Первые ' + table.sample.values.length + ' из ' + table.count + ' строк.','muted'),
          littleTable(table.sample.columns,table.sample.values,'Данные ' + table.name));
      } else {
        section.append(node('p','Исходная таблица пуста.','muted'));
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
    database = PracticeEngine.create(SQL,current);
    showSchema();
  }

  function syncScroll() {
    const mirror = el('practice-mirror');
    mirror.scrollTop = editor.scrollTop;
    mirror.scrollLeft = editor.scrollLeft;
  }

  function updateEditor() {
    highlightSql(el('practice-mirror'),editor.value + '\n');
    syncScroll();
    if (current) drafts.set(current.id,editor.value);
  }

  function hintCode(sql) {
    const pre = node('pre');
    pre.tabIndex = 0;
    const code = node('code');
    highlightSql(code,sql);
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
      output.append(node('h4','1. Намёк'),node('p',current.hints.clue));
    }
    if (shown >= 2) {
      output.append(node('h4','2. Каркас запроса'),hintCode(current.hints.skeleton));
    }
    if (shown >= 3) {
      const practiceSource = node('a','Разбор в материалах');
      practiceSource.href = current.source.href;
      output.append(node('h4','3. Полное решение'),hintCode(current.reference),
        node('p',current.hints.explanation),practiceSource);
    }
  }

  function present(task) {
    if (current?.id !== task.id || !database) {
      current = task;
      currentByMode.set(mode,task.id);
      resetDatabase();
      el('practice-task-title').textContent = task.id + '. ' + task.title;
      el('practice-prompt').textContent = task.prompt;
      el('practice-meta').textContent = task.topic + ' · ' + task.difficulty;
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
      markOutput(out,'error','Введите SQL-запрос.');
      return;
    }
    try {
      const { sets, steps } = PracticeEngine.execute(database,editor.value);
      if (!steps.length) {
        markOutput(out,'error','В редакторе нет SQL-команд.');
        return;
      }
      if (!sets.length) {
        const changed = steps.reduce((sum, step) => sum + step.changes,0);
        markOutput(out,'success','Команды выполнены. Строк затронуто напрямую: ' + changed + '.');
      } else {
        markOutput(out,'neutral','Результат выполнения');
        for (const [index, result] of sets.entries()) {
          const title = 'Выборка ' + (index+1) + ' · строк: ' + result.values.length;
          out.append(node('p',title,'muted'),littleTable(result.columns,result.values.slice(0,100),title));
          if (result.values.length > 100) out.append(node('p','Показаны первые 100 строк.','muted'));
        }
      }
    } catch (err) {
      markOutput(out,'error','Запрос не выполнен.',[PracticeEngine.explainError(err)]);
    }
  }

  function checkQuery() {
    if (!current || !SQL) return;
    const result = PracticeEngine.examine(SQL,current,editor.value);
    const out = el('practice-verdict');
    if (!result.ok) {
      markOutput(out,'error','Ответ пока не принят.',result.notes);
      return;
    }
    const nextStatus = status(current.id) === 'solved' || level(current.id) < 3 ? 'solved' : 'assisted';
    saveProgress(current.id,{ status: nextStatus });
    renderStatus();
    renderList();
    markOutput(out,'success','Ответ принят. ' + grades[nextStatus] + '.');
  }

  function renderCard() {
    if (!currentCard) return;
    el('flash-question').textContent = currentCard.question;
    el('flash-answer').innerHTML = currentCard.answer;
    el('flash-answer').hidden = !cardOpen;
    el('flash-show').setAttribute('aria-expanded',String(cardOpen));
    el('flash-show').textContent = cardOpen ? 'Скрыть ответ' : 'Показать краткий ответ';
    el('flash-known').disabled = !cardOpen;
    el('flash-unknown').disabled = !cardOpen;
    el('flash-count').textContent = 'Знаю: ' + cards.filter(card => marks[card.id] === 'known').length +
      ' из ' + cards.length + ' · Повторить: ' + cards.filter(card => marks[card.id] === 'unknown').length;
  }

  function nextCard() {
    const pool = cards.filter(card => card.id !== currentCard?.id);
    const weighted = pool.map(card => ({
      card, weight: marks[card.id] === 'unknown' ? 5 : marks[card.id] === 'known' ? 1 : 2
    }));
    let pick = Math.random() * weighted.reduce((sum, choice) => sum + choice.weight,0);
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
    safe.set(cardKey,JSON.stringify(marks));
    nextCard();
    el('flash-show').focus();
  }

  function setMode(value) {
    mode = value;
    const flash = mode === 'cards';
    el('practice-workspace').hidden = flash;
    el('practice-flashcards').hidden = !flash;
    for (const button of modeButtons) {
      button.setAttribute('aria-pressed',String(button.dataset.practiceMode === value));
    }
    if (flash) {
      if (!currentCard) nextCard();
      else renderCard();
    } else if (SQL) {
      chooseTask();
    }
  }

  modeButtons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.practiceMode)));
  ['filter-topic','filter-difficulty','filter-status'].forEach(id =>
    el(id).addEventListener('change',() => SQL && chooseTask()));
  editor.addEventListener('input',updateEditor);
  editor.addEventListener('scroll',syncScroll);
  editor.addEventListener('keydown',event => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      runQuery();
    }
  });
  el('practice-run').addEventListener('click',runQuery);
  el('practice-check').addEventListener('click',checkQuery);
  el('practice-reset').addEventListener('click',() => {
    if (!current) return;
    resetDatabase();
    el('practice-verdict').hidden = true;
    markOutput(el('practice-run-result'),'neutral','База восстановлена из исходных данных. SQL в редакторе сохранён.');
  });
  el('practice-hint').addEventListener('click',() => {
    if (!current || level(current.id) >= 3) return;
    saveProgress(current.id,{ hint: level(current.id) + 1 });
    showHints();
  });
  el('flash-show').addEventListener('click',() => {
    cardOpen = !cardOpen;
    renderCard();
  });
  el('flash-next').addEventListener('click',nextCard);
  el('flash-known').addEventListener('click',() => rateCard('known'));
  el('flash-unknown').addEventListener('click',() => rateCard('unknown'));

  updateProgress();
  Promise.resolve().then(() => initSqlJs()).then(engine => {
    SQL = engine;
    const probe = new SQL.Database();
    try {
      el('practice-engine').textContent = 'SQLite ' + probe.exec('SELECT sqlite_version();')[0].values[0][0] + ' · офлайн';
    } finally {
      probe.close();
    }
    el('practice-workspace').setAttribute('aria-busy','false');
    if (mode !== 'cards') chooseTask();
  }).catch(err => {
    el('practice-workspace').setAttribute('aria-busy','false');
    el('practice-engine').textContent = 'Не удалось запустить SQLite.';
    markOutput(el('practice-start-error'),'error','Движок не запустился. Проверьте, что папка assets/sqljs осталась рядом со страницей.',
      [PracticeEngine.explainError(err)]);
  });
})();
