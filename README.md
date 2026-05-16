# Momentum PWA

Трекер привычек и тренировок для iPhone. Работает офлайн, все данные хранятся локально в IndexedDB.

## Деплой на Vercel (через веб-интерфейс)

### Шаг 1 — Загрузи код на GitHub

1. Зайди на [github.com](https://github.com) и нажми **«New repository»**
2. Назови репозиторий, например `momentum-pwa`
3. Выбери **Public** (нужно для бесплатного Vercel)
4. Нажми **«Create repository»**
5. На странице пустого репозитория нажми **«uploading an existing file»**
6. Перетащи **все файлы из папки `app/`** в браузер (включая подпапки `js/`, `styles/`)
7. Нажми **«Commit changes»**

> **Важно:** загружай содержимое папки `app/`, а не саму папку. В корне репозитория должен лежать `index.html`.

### Шаг 2 — Подключи Vercel

1. Зайди на [vercel.com](https://vercel.com) и нажми **«Sign Up»** → войди через GitHub
2. На дашборде нажми **«Add New → Project»**
3. В списке репозиториев найди `momentum-pwa` и нажми **«Import»**
4. В настройках проекта:
   - **Framework Preset:** выбери `Other`
   - **Root Directory:** оставь `.` (корень)
   - **Build Command:** оставь пустым
   - **Output Directory:** оставь пустым
5. Нажми **«Deploy»**

### Шаг 3 — Получи URL и установи на iPhone

1. После деплоя (~30 сек) Vercel покажет URL вида `https://momentum-pwa.vercel.app`
2. Открой этот URL в **Safari на iPhone**
3. Нажми кнопку **«Поделиться»** (квадрат со стрелкой вверх)
4. Выбери **«На экран «Домой»»**
5. Нажми **«Добавить»**

Приложение установится как PWA — с иконкой на рабочем столе, без адресной строки, с поддержкой офлайн-режима.

---

## Структура файлов

```
app/
├── index.html              # Точка входа, PWA meta-теги
├── manifest.json           # Web App Manifest
├── service-worker.js       # Офлайн-кэш (cache-first стратегия)
├── icon.svg                # Иконка приложения
├── vercel.json             # Конфигурация деплоя
├── README.md               # Эта инструкция
├── styles/
│   ├── base.css            # CSS-переменные, темы, анимации
│   ├── components.css      # Glass-компоненты, кнопки, тоглы
│   └── screens.css         # Экраны, layout, heatmap
└── js/
    ├── db.js               # IndexedDB (все хранилища)
    ├── state.js            # AppState, утилиты, seed-данные
    ├── achievements.js     # Логика достижений
    ├── app.js              # h(), getIcon(), onboarding, init()
    ├── router.js           # Tab bar, навигация, render()
    ├── components/
    │   ├── toast.js        # Всплывающие уведомления
    │   └── timer.js        # Таймер тренировки (RAF loop)
    └── screens/
        ├── today.js        # Экран «Сегодня»
        ├── habits.js       # Привычки + детальный вид
        ├── workouts.js     # Тренировки (дом/активная/итог)
        ├── insights.js     # Статистика (привычки/тренировки)
        └── profile.js      # Профиль, настройки, экспорт/импорт
```

## Резервное копирование данных

iOS Safari может удалить данные PWA при отсутствии активности **более 7 дней**.

Чтобы не потерять данные:
- Заходи в приложение хотя бы раз в 7 дней
- Делай регулярный экспорт: **Профиль → Данные → Экспорт данных**
- Храни файл `momentum-backup-ДАТА.json` в iCloud

## Технический стек

- Vanilla JavaScript (ES2020, без фреймворков)
- IndexedDB (чистый IDB API без сторонних библиотек)
- CSS Custom Properties + `color-mix()` + `backdrop-filter`
- `env(safe-area-inset-*)` для iPhone notch / Dynamic Island
- Service Worker с cache-first стратегией
- Canvas API для генерации PNG-иконки
- Zero external requests — шрифты, иконки, аналитика отсутствуют
