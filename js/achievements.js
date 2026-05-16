/* ═══════════════════════════════════════════════════
   ACHIEVEMENTS.JS — автоматическая разблокировка ачивок
   ═══════════════════════════════════════════════════ */

'use strict';

/* Вычисляет прогресс и факт разблокировки для каждого достижения.
   Возвращает массив {id, progress, unlocked, unlockedDate} для обновлённых. */
async function checkAndUnlockAchievements() {
  const achs = AppState.achievements;
  if (!achs.length) return [];

  const today = todayStr();
  const updated = [];

  for (const ach of achs) {
    if (ach.unlocked) continue; // уже разблокировано

    let progress = ach.progress || 0;
    let unlocked = false;

    switch (ach.targetType) {

      /* Максимальный стрик по любой привычке */
      case 'streak': {
        const maxStreak = AppState.habits.reduce((max, h) => {
          return Math.max(max, calcStreak(h.id));
        }, 0);
        progress = Math.min(ach.target, maxStreak);
        unlocked = maxStreak >= ach.target;
        break;
      }

      /* Все привычки выполнялись N дней подряд */
      case 'perfect_week': {
        if (!AppState.habits.length) break;
        const minStreak = AppState.habits.reduce((min, h) => {
          return Math.min(min, calcStreak(h.id));
        }, Infinity);
        progress = Math.min(ach.target, isFinite(minStreak) ? minStreak : 0);
        unlocked = isFinite(minStreak) && minStreak >= ach.target;
        break;
      }

      /* Тренировки до 09:00 (проверяем по часу создания workout) */
      case 'early_workout': {
        const earlyCount = AppState.workouts.filter(w => {
          if (!w.startTime) return false;
          const h = new Date(w.startTime).getHours();
          return h < 9;
        }).length;
        progress = Math.min(ach.target, earlyCount);
        unlocked = earlyCount >= ach.target;
        break;
      }

      /* Дней с выполнением «Глубокой работы» */
      case 'deep_work': {
        const deepHabit = AppState.habits.find(h => h.id === 'h4');
        if (deepHabit) {
          const daysCount = (AppState.completions[deepHabit.id] || new Set()).size;
          progress = Math.min(ach.target, daysCount);
          unlocked = daysCount >= ach.target;
        }
        break;
      }
    }

    if (progress !== (ach.progress || 0) || unlocked !== ach.unlocked) {
      const newAch = {
        ...ach,
        progress,
        unlocked,
        unlockedDate: unlocked ? today : ach.unlockedDate || null,
      };
      updated.push(newAch);
    }
  }

  if (!updated.length) return [];

  // Сохраняем обновлённые
  await Promise.all(updated.map(a => DB.putAchievement(a)));

  // Обновляем состояние
  const updatedIds = new Set(updated.map(a => a.id));
  AppState.achievements = AppState.achievements.map(a =>
    updatedIds.has(a.id) ? (updated.find(u => u.id === a.id) || a) : a
  );

  // Возвращаем только свежеразблокированные
  return updated.filter(a => a.unlocked && !achs.find(old => old.id === a.id)?.unlocked);
}

/* Вызывается после каждого изменения данных (toggle привычки, сохранение тренировки) */
async function runAchievementCheck() {
  try {
    const newlyUnlocked = await checkAndUnlockAchievements();
    for (const ach of newlyUnlocked) {
      showToast({
        icon: ach.icon,
        title: ach.name,
        body: 'Достижение разблокировано',
      });
      // Небольшая задержка между несколькими тостами
      await new Promise(r => setTimeout(r, 2600));
    }
  } catch (e) {
    console.warn('Achievement check failed:', e);
  }
}
