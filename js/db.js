/* ═══════════════════════════════════════════════════
   DB.JS — IndexedDB: схема, CRUD, миграции
   ═══════════════════════════════════════════════════ */

'use strict';

const DB_NAME    = 'momentum';
const DB_VERSION = 1;

let _db = null;

/* ── Открытие / инициализация БД ── */
function dbOpen() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = e => {
      const db = e.target.result;

      /* settings: {key, value} */
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
      /* habits: {id, name, category, icon, frequency, bestStreak, linkedToWorkout} */
      if (!db.objectStoreNames.contains('habits')) {
        db.createObjectStore('habits', { keyPath: 'id' });
      }
      /* completions: {key: "habitId_YYYY-MM-DD", habitId, date} */
      if (!db.objectStoreNames.contains('completions')) {
        const cs = db.createObjectStore('completions', { keyPath: 'key' });
        cs.createIndex('habitId', 'habitId', { unique: false });
        cs.createIndex('date',    'date',    { unique: false });
      }
      /* workouts: {id, date, programName, duration, exercises, notes, totalVolume} */
      if (!db.objectStoreNames.contains('workouts')) {
        const ws = db.createObjectStore('workouts', { keyPath: 'id' });
        ws.createIndex('date', 'date', { unique: false });
      }
      /* exercises_library: {id, name, group, icon} */
      if (!db.objectStoreNames.contains('exercises_library')) {
        db.createObjectStore('exercises_library', { keyPath: 'id' });
      }
      /* achievements: {id, unlocked, unlockedDate, progress} */
      if (!db.objectStoreNames.contains('achievements')) {
        db.createObjectStore('achievements', { keyPath: 'id' });
      }
    };

    req.onsuccess = e => { _db = e.target.result; resolve(_db); };
    req.onerror   = e => reject(e.target.error);
  });
}

/* ── Универсальный хелпер транзакции ── */
function tx(store, mode, fn) {
  return dbOpen().then(db => new Promise((resolve, reject) => {
    const t  = db.transaction(store, mode);
    const os = t.objectStore(store);
    const req = fn(os);
    if (req) {
      req.onsuccess = e => resolve(e.target.result);
      req.onerror   = e => reject(e.target.error);
    } else {
      t.oncomplete = () => resolve();
      t.onerror    = e  => reject(e.target.error);
    }
  }));
}

/* ── SETTINGS ── */
const DB = {
  /* ─ settings ─ */
  getSetting(key) {
    return tx('settings', 'readonly', os => os.get(key))
      .then(r => r ? r.value : undefined);
  },
  setSetting(key, value) {
    return tx('settings', 'readwrite', os => os.put({ key, value }));
  },
  getAllSettings() {
    return tx('settings', 'readonly', os => os.getAll())
      .then(rows => Object.fromEntries(rows.map(r => [r.key, r.value])));
  },

  /* ─ habits ─ */
  getHabits() {
    return tx('habits', 'readonly', os => os.getAll());
  },
  putHabit(habit) {
    return tx('habits', 'readwrite', os => os.put(habit));
  },
  deleteHabit(id) {
    return tx('habits', 'readwrite', os => os.delete(id));
  },

  /* ─ completions ─ */
  getCompletionsByHabit(habitId) {
    return dbOpen().then(db => new Promise((resolve, reject) => {
      const t   = db.transaction('completions', 'readonly');
      const idx = t.objectStore('completions').index('habitId');
      const req = idx.getAll(habitId);
      req.onsuccess = e => resolve(e.target.result.map(r => r.date));
      req.onerror   = e => reject(e.target.error);
    }));
  },
  setCompletion(habitId, date, done) {
    const key = `${habitId}_${date}`;
    if (done) {
      return tx('completions', 'readwrite', os => os.put({ key, habitId, date }));
    } else {
      return tx('completions', 'readwrite', os => os.delete(key));
    }
  },
  /* Все даты выполнения всех привычек (для расчёта ачивок) */
  getAllCompletions() {
    return dbOpen().then(db => new Promise((resolve, reject) => {
      const t   = db.transaction('completions', 'readonly');
      const req = t.objectStore('completions').getAll();
      req.onsuccess = e => {
        const map = {};
        for (const r of e.target.result) {
          if (!map[r.habitId]) map[r.habitId] = [];
          map[r.habitId].push(r.date);
        }
        resolve(map);
      };
      req.onerror = e => reject(e.target.error);
    }));
  },

  /* ─ workouts ─ */
  getWorkouts() {
    return tx('workouts', 'readonly', os => os.getAll())
      .then(arr => arr.sort((a, b) => b.date.localeCompare(a.date)));
  },
  putWorkout(workout) {
    return tx('workouts', 'readwrite', os => os.put(workout));
  },
  deleteWorkout(id) {
    return tx('workouts', 'readwrite', os => os.delete(id));
  },

  /* ─ exercises_library ─ */
  getExercises() {
    return tx('exercises_library', 'readonly', os => os.getAll());
  },
  putExercise(ex) {
    return tx('exercises_library', 'readwrite', os => os.put(ex));
  },
  deleteExercise(id) {
    return tx('exercises_library', 'readwrite', os => os.delete(id));
  },

  /* ─ achievements ─ */
  getAchievements() {
    return tx('achievements', 'readonly', os => os.getAll());
  },
  putAchievement(ach) {
    return tx('achievements', 'readwrite', os => os.put(ach));
  },

  /* ─ export / import ─ */
  exportAll() {
    return Promise.all([
      this.getAllSettings(),
      this.getHabits(),
      this.getAllCompletions(),
      this.getWorkouts(),
      this.getExercises(),
      this.getAchievements(),
    ]).then(([settings, habits, completions, workouts, exercises, achievements]) => ({
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      habits,
      completions,
      workouts,
      exercises,
      achievements,
    }));
  },
  async importAll(data) {
    if (!data || data.version !== 1) throw new Error('Неверный формат файла');

    const db = await dbOpen();
    const stores = ['settings', 'habits', 'completions', 'workouts', 'exercises_library', 'achievements'];
    await new Promise((resolve, reject) => {
      const t = db.transaction(stores, 'readwrite');
      // Очистка
      stores.forEach(s => t.objectStore(s).clear());
      t.oncomplete = resolve;
      t.onerror    = e => reject(e.target.error);
    });

    // Запись
    const writes = [];
    for (const [k, v] of Object.entries(data.settings || {})) {
      writes.push(this.setSetting(k, v));
    }
    for (const h of (data.habits || []))         writes.push(this.putHabit(h));
    for (const w of (data.workouts || []))        writes.push(this.putWorkout(w));
    for (const e of (data.exercises || []))       writes.push(this.putExercise(e));
    for (const a of (data.achievements || []))    writes.push(this.putAchievement(a));
    // completions приходит как map: {habitId: [date, ...]}
    for (const [hid, dates] of Object.entries(data.completions || {})) {
      for (const date of dates) {
        writes.push(this.setCompletion(hid, date, true));
      }
    }
    await Promise.all(writes);
  },
};
