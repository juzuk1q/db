'use strict';

const PracticeEngine = (() => {
  const LIMIT = 2500;
  const quote = name => '"' + String(name).replaceAll('"', '""') + '"';
  const command = text => {
    const match = text.replace(/^(?:\s|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '').match(/^[a-z]+/i);
    const word = match?.[0].toUpperCase() || '';
    return word === 'END' ? 'COMMIT' : word;
  };

  function execute(db, sql, before = () => {}) {
    const sets = [];
    const steps = [];
    const iterator = db.iterateStatements(sql);
    let current;
    try {
      for (const stmt of iterator) {
        current = stmt;
        if (steps.length >= 100) throw new Error('Не больше 100 SQL-команд за один запуск.');
        const kind = command(stmt.getSQL());
        before(kind);
        const columns = stmt.getColumnNames();
        const values = [];
        while (stmt.step()) {
          if (values.length >= LIMIT) throw new Error('Слишком много строк. Ограничьте выборку, например через LIMIT.');
          values.push(stmt.get());
        }
        if (columns.length) sets.push({ columns, values });
        steps.push({ kind, changes: ['INSERT', 'UPDATE', 'DELETE', 'REPLACE'].includes(kind) ? db.getRowsModified() : 0 });
        current = null;
      }
    } catch (err) {
      current?.free();
      throw err;
    }
    return { sets, steps };
  }

  function create(SQL, task) {
    const db = new SQL.Database();
    try {
      db.run('PRAGMA foreign_keys = ON;');
      if (task.schema) db.run(task.schema);
      if (task.data) db.run(task.data);
      return db;
    } catch (err) {
      db.close();
      throw err;
    }
  }

  function read(db, sql, params) {
    return db.exec(sql, params)[0]?.values || [];
  }

  function tableShape(db, table) {
    const fields = read(db, 'PRAGMA table_info(' + quote(table) + ');');
    const pk = fields.filter(field => field[5]).sort((a,b) => a[5] - b[5]);
    return fields.map(field => ({
      name: field[1],
      type: field[2].toUpperCase(),
      required: Boolean(field[3] || (field[5] && pk.length === 1 && field[2].toUpperCase() === 'INTEGER')),
      defaultValue: field[4],
      pk: field[5]
    }));
  }

  function foreignKeys(db, table) {
    return read(db, 'PRAGMA foreign_key_list(' + quote(table) + ');').map(line => {
      const [id, seq, parent, child, explicitTarget, update, remove] = line;
      const target = explicitTarget || tableShape(db, parent).find(field => field.pk === seq + 1)?.name || '';
      return { id, seq, parent, child, target, update, remove };
    });
  }

  function preview(db) {
    const tables = read(db, "SELECT name,sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid;");
    return tables.map(([name, ddl]) => ({
      name, ddl,
      fields: tableShape(db, name),
      links: foreignKeys(db, name),
      unique: read(db, 'PRAGMA index_list(' + quote(name) + ');')
        .filter(index => index[2] && index[3] !== 'pk')
        .map(index => ({
          fields: read(db, 'PRAGMA index_info(' + quote(index[1]) + ');').map(field => field[2]),
          partial: Boolean(index[4])
        })),
      count: read(db, 'SELECT COUNT(*) FROM ' + quote(name))[0][0],
      sample: execute(db, 'SELECT * FROM ' + quote(name) + ' LIMIT 5;').sets[0]
    }));
  }

  function key(row) {
    // Type is part of a SQLite result. The string '1' and the integer 1 differ.
    return JSON.stringify(row.map(value => value instanceof Uint8Array
      ? ['blob', Array.from(value)] : [typeof value, value]));
  }

  function frequencies(rows) {
    const counts = new Map();
    for (const row of rows) {
      const item = key(row);
      counts.set(item, (counts.get(item) || 0) + 1);
    }
    return counts;
  }

  function deficit(left, right) {
    let count = 0;
    for (const [item, n] of left) count += Math.max(0, n - (right.get(item) || 0));
    return count;
  }

  function differences(actual, expected, options = {}) {
    if (!actual) return ['Запрос не вернул таблицу. Для этой задачи нужен результат SELECT.'];
    const notes = [];
    if (actual.columns.length !== expected.columns.length) {
      notes.push('Число столбцов: ' + actual.columns.length + '. Ожидалось: ' + expected.columns.length + '.');
    } else if (options.columnNames && actual.columns.some((name,index) => name.toLowerCase() !== expected.columns[index].toLowerCase())) {
      notes.push('Названия или порядок столбцов не совпадают с указанными в условии.');
    }
    if (actual.values.length !== expected.values.length) {
      notes.push('Число строк: ' + actual.values.length + '. Ожидалось: ' + expected.values.length + '.');
    }
    if (actual.columns.length === expected.columns.length) {
      const a = frequencies(actual.values);
      const b = frequencies(expected.values);
      const extra = deficit(a,b);
      const missing = deficit(b,a);
      if (extra) notes.push('Лишних строк: ' + extra + '. Повторы учитываются.');
      if (missing) notes.push('Недостающих строк: ' + missing + '.');
      if (options.ordered && !extra && !missing && actual.values.some((row,i) => key(row) !== key(expected.values[i]))) {
        notes.push('Строки совпали, но идут в другом порядке. Проверьте ORDER BY.');
      }
    }
    return notes;
  }

  function hasObject(db, type, name) {
    return read(db, 'SELECT 1 FROM sqlite_master WHERE type = ? AND name = ? COLLATE NOCASE;', [type,name]).length > 0;
  }

  function objectProblems(db, objects = []) {
    const names = { table: 'таблица', view: 'представление', index: 'индекс' };
    return objects.filter(item => !hasObject(db,item.type,item.name))
      .map(item => 'Не найден объект «' + item.name + '» (' + (names[item.type] || item.type) + ').');
  }

  function linkKey(links) {
    const all = new Map();
    for (const link of links) {
      if (!all.has(link.id)) all.set(link.id, []);
      all.get(link.id).push(link);
    }
    return JSON.stringify(Array.from(all.values()).map(group => group
      .sort((a,b) => a.seq - b.seq)
      .map(x => [x.parent, x.child, x.target, x.update, x.remove].map(v => v.toLowerCase()).join(':'))
      .join('|')).sort());
  }

  function shapeProblems(db, reference, tables = []) {
    const notes = [];
    for (const name of tables) {
      if (!hasObject(db, 'table', name)) {
        notes.push('Таблица «' + name + '» отсутствует.');
        continue;
      }
      const actual = tableShape(db,name);
      const expected = tableShape(reference,name);
      if (actual.length !== expected.length) notes.push(name + ': не совпадает число полей.');
      for (const field of expected) {
        const got = actual.find(x => x.name.toLowerCase() === field.name.toLowerCase());
        const label = name + '.' + field.name + ': ';
        if (!got) notes.push(label + 'поле отсутствует.');
        else if (got.type !== field.type) notes.push(label + 'проверьте тип данных.');
        else if (got.pk !== field.pk) notes.push(label + 'не совпадает роль в первичном ключе.');
        else if (got.required !== field.required) notes.push(label + 'проверьте обязательность поля.');
      }
      if (linkKey(foreignKeys(db,name)) !== linkKey(foreignKeys(reference,name))) {
        notes.push(name + ': проверьте внешние ключи и настройки ссылок.');
      }
    }
    return notes;
  }

  function checkIntegrity(db) {
    db.run('PRAGMA foreign_keys = ON;');
    if (read(db,'PRAGMA foreign_keys;')[0]?.[0] !== 1 ||
        read(db,'PRAGMA foreign_key_check;').length) {
      return ['Нарушена проверка внешних ключей. Проверьте ссылки и завершите транзакцию.'];
    }
    return [];
  }

  function probeProblems(db, probes = []) {
    const errors = [];
    for (const [index, probe] of probes.entries()) {
      let failure;
      let actual;
      db.run('SAVEPOINT practice_probe;');
      try {
        execute(db, probe.sql);
        if (probe.query) actual = read(db, probe.query);
      } catch (err) {
        failure = String(err.message || err);
      } finally {
        db.run('ROLLBACK TO practice_probe;');
        db.run('RELEASE practice_probe;');
      }

      const name = 'Пробная вставка № ' + (index + 1) + ': ';
      if (!probe.error && failure) {
        errors.push(name + 'допустимая запись отклонена. ' + explainError(failure));
      } else if (probe.error && !failure) {
        errors.push(name + 'нарушение ' + probe.error + ' прошло без ошибки.');
      } else if (probe.error && !failure?.includes(probe.error)) {
        errors.push(name + 'сработало другое ограничение. Проверьте ' + probe.error + '.');
      } else if (probe.query && !sameRows(actual,probe.result)) {
        errors.push(name + 'запись добавилась, но итоговое значение отличается. Проверьте DEFAULT.');
      }
    }
    return errors;
  }

  function sameRows(actual, expected) {
    return actual?.length === expected.length && actual.every((row,i) => key(row) === key(expected[i]));
  }

  function transactionProblems(steps, sequence, checkpoint) {
    let index = 0;
    let matched = false;
    for (const step of steps) {
      if (step.kind === 'BEGIN') index = 1;
      else if (index && step.kind === sequence[index] &&
          (!['INSERT','UPDATE','DELETE'].includes(step.kind) || step.changes)) {
        index++;
        if (index === sequence.length) { matched = true; index = 0; }
      } else if (step.kind === 'COMMIT' || step.kind === 'ROLLBACK') index = 0;
    }
    const notes = [];
    if (!matched) notes.push('Не найдена завершённая транзакция с нужной последовательностью действий.');
    if (checkpoint && !checkpoint.ok) notes.push('Перед отменой изменений заказ должен существовать со статусом completed.');
    return notes;
  }

  function examine(SQL, task, sql) {
    if (!sql.trim()) return { ok: false, notes: ['Введите SQL-запрос.'] };
    const spec = task.check;
    const user = create(SQL, task);
    const reference = create(SQL, task);
    try {
      let observed = false;
      const run = execute(user, sql, kind => {
        if (spec.checkpoint && kind === spec.steps.at(-1)) {
          observed ||= sameRows(read(user,spec.checkpoint.query),spec.checkpoint.expected);
        }
      });
      if (!run.steps.length) return { ok: false, notes: ['В редакторе нет SQL-команд.'] };
      const baseline = execute(reference, task.reference);
      let notes = [];
      if (spec.type === 'select') {
        notes = differences(run.sets.at(-1),baseline.sets.at(-1),{
          ordered: spec.ordered, columnNames: spec.ordered
        });
      } else {
        notes.push(...checkIntegrity(user), ...objectProblems(user,spec.objects));
        if (spec.type === 'schema') {
          notes.push(...shapeProblems(user,reference,spec.tables));
          if (spec.index) {
            const index = read(user, 'PRAGMA index_list(' + quote(spec.index.table) + ');')
              .find(row => row[1].toLowerCase() === spec.index.name.toLowerCase());
            const indexedFields = index ? read(user, 'PRAGMA index_info(' + quote(index[1]) + ');')
              .map(field => field[2]?.toLowerCase()) : [];
            if (!index?.[2] || !index?.[4] || indexedFields.join(',') !== spec.index.fields.join(',')) {
              notes.push('Нужен частичный уникальный индекс по заданному полю.');
            }
          }
          if (!notes.length) notes.push(...probeProblems(user,spec.probes));
        }
        if (spec.type === 'state' && !notes.length) {
          if (spec.steps) notes.push(...transactionProblems(run.steps,spec.steps,spec.checkpoint && { ok: observed }));
          if (spec.scenario) {
            execute(user,spec.scenario);
            execute(reference,spec.scenario);
          }
          for (const [index, query] of spec.observations.entries()) {
            const delta = differences(execute(user,query).sets[0],execute(reference,query).sets[0],{
              ordered: true, columnNames: true
            });
            if (delta.length) notes.push('Состояние данных, проверка № ' + (index+1) + ': ' + delta.join(' '));
          }
        }
        if (spec.type === 'trigger' && !notes.length) {
          const trigger = read(user,"SELECT sql FROM sqlite_master WHERE type='trigger' AND tbl_name=? COLLATE NOCASE;",[spec.on]);
          const timing = spec.timing && new RegExp('\\b' + spec.timing.replace(' ', '\\s+') + '\\b','i');
          if (!trigger.length) notes.push('Не найден триггер на таблице ' + spec.on + '.');
          else if (timing && !trigger.some(([ddl]) => timing.test(ddl))) notes.push('Проверьте момент и событие: ожидается ' + spec.timing + '.');
          else {
            execute(user,spec.scenario);
            for (const [index,query] of spec.observations.entries()) {
              if (!sameRows(read(user,query),spec.expected[index])) notes.push(
                index === 0 ? 'После сценария журнал содержит другие записи. Проверьте событие, OLD и NEW и обработку отката.'
                  : 'После сценария состояние исходной таблицы отличается.'
              );
            }
          }
        }
      }
      return { ok: notes.length === 0, notes };
    } catch (err) {
      return { ok: false, notes: [explainError(err)] };
    } finally {
      user.close();
      reference.close();
    }
  }

  function explainError(err) {
    const message = String(err?.message || err);
    const table = message.match(/no such table:\s*(.+)/i);
    if (table) return 'Таблица не найдена: ' + table[1] + '. Сверьте название со схемой.';
    const column = message.match(/no such column:\s*(.+)/i);
    if (column) return 'Столбец не найден: ' + column[1] + '. Проверьте таблицу и псевдоним.';
    const ambiguous = message.match(/ambiguous column name:\s*(.+)/i);
    if (ambiguous) return 'Имя столбца неоднозначно: ' + ambiguous[1] + '. Укажите псевдоним таблицы.';
    if (/misuse of aggregate|aggregate functions are not allowed/i.test(message)) {
      return 'Агрегатная функция использована там, где SQLite её не допускает. Проверьте этап отбора.';
    }
    if (/foreign key/i.test(message)) return 'Нарушен внешний ключ. Сверьте родительские записи и связи.';
    if (/unique constraint/i.test(message)) return 'Нарушено ограничение уникальности. Такое значение ключа уже существует.';
    if (/not null/i.test(message)) return 'Обязательное поле получило NULL.';
    if (/check constraint/i.test(message)) return 'Значение не прошло ограничение CHECK.';
    const near = message.match(/near (.+?): syntax error/i);
    if (near) return 'Синтаксическая ошибка рядом с ' + near[1] + '. Проверьте слова, запятые и скобки.';
    if (/syntax error|incomplete input/i.test(message)) return 'Запрос не завершён или записан с синтаксической ошибкой.';
    if (/cannot (?:start|commit|rollback)/i.test(message)) return 'Команда транзакции не соответствует её текущему состоянию. При необходимости сбросьте базу.';
    if (/^Не больше|^Слишком много/.test(message)) return message;
    return 'SQLite не смог выполнить команду. Деталь: ' + message;
  }

  return { create, execute, preview, examine, differences, explainError };
})();

if (typeof module === 'object' && module.exports) module.exports = PracticeEngine;
