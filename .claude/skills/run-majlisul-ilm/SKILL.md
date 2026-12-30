---
name: run-majlisul-ilm
description: Запустить и проверить сайт majlisul-ilm в браузере. Используй, чтобы открыть сайт локально, сделать снимок (screenshot) страницы, курса или урока на компьютере и телефоне, проверить правку перед публикацией, найти ошибки JS, битые ссылки и забытый ?v=N. Run, start, test, screenshot, smoke test, verify.
---

# Запуск и проверка majlisul-ilm

Статический сайт без сборки. Всё делает `driver.mjs` рядом с этим файлом: поднимает сервер (статика и `functions/api/`), открывает headless Chromium и проходит путём посетителя. Команды запускай из корня репозитория. `npm install` не нужен: зависимости в `package.json` только для iOS.

Нужны Node 22 и Playwright с Chromium (глобальный или в проекте). В облачном контейнере Claude они уже есть.

## После любой правки

```bash
node .claude/skills/run-majlisul-ilm/driver.mjs check   # 4 с, без браузера
node .claude/skills/run-majlisul-ilm/driver.mjs smoke   # около минуты, весь сайт
```

`check`: синтаксис JS, файлы из `src`/`href`, `?v=N` у изменённых файлов относительно `origin/main`, свежесть `azhar-exam-prep/index.html`.

`smoke`: каждый курс (каталог, список уроков, урок 1) и отдельные страницы на компьютере 1280px и телефоне 390px: ошибки JS, 404, число уроков, ширина страницы. Ещё сохранение отметки, заметки и теста после перезагрузки и ответы `/api/` без ключей. Один курс: `smoke --course seerah`.

Есть строка `FAIL`, код выхода 1. Сравни с разделом «Известные ошибки», остальное внесла твоя правка.

## Снимки

Лежат в `/tmp/majlisul-shots/` (другая папка: `SHOTS_DIR`). Открой снимок и посмотри: проверка ширины не видит пустую страницу или плохой контраст.

```bash
node .claude/skills/run-majlisul-ilm/driver.mjs shot --name home
node .claude/skills/run-majlisul-ilm/driver.mjs shot --course fiqh --lesson 3 --tab sharh --name sharh
node .claude/skills/run-majlisul-ilm/driver.mjs shot --course fiqh --lesson 3 --mobile --dark --name dark
node .claude/skills/run-majlisul-ilm/driver.mjs shot /mantiq/ --mobile --name mantiq
node .claude/skills/run-majlisul-ilm/driver.mjs shot --click "#openAzharExamBtn" --eval "document.title" --name azhar
```

- `--course`: `alfiyyah`, `seerah`, `fiqh`, `hidayah`, `usul`, `mantiq_beginners`, `mantiq_kyrgyz`, `qafw_al_athar`, `mantiq`, `munazara`. Без `--lesson` откроется список уроков.
- `--tab`: `matn`, `sharh`, `hashiya`, `terms`, `pdf`, `quiz`, `notes`.
- `--full`: вся страница целиком. `--dark`: тёмная тема, только для главной и курсов.

## Открыть самому

```bash
node .claude/skills/run-majlisul-ilm/driver.mjs serve --port 8788   # http://127.0.0.1:8788, Ctrl-C останавливает
```

## Ловушки

- Урок не открывается по ссылке: у курсов нет адресов, экраны (`layer-catalog`, `layer-course`, `layer-lesson` на `body`) переключает JS. Нужный урок открывай через `--course` и `--lesson`.
- `let state` и функции `app.js` доступны в `--eval` по имени (`state.activeCourseId`), но не через `window.state`.
- Тест урока двух видов: у `alfiyyah`, `fiqh`, `mantiq`, `munazara` свой, у остальных общий с `#submitLessonQuizBtn`. В DOM общий есть всегда, просто скрыт.
- Чужие сайты, включая YouTube, драйвер блокирует, поэтому плеер на снимках чёрный. Видео проверяй на опубликованной пробной копии. Шрифты Google загружаются.
- `/api/dorar` и `/api/sunnah/collection` без ключей отвечают 503 `token_missing`: это норма. Ключи берутся из переменных окружения с именами из `.env.example`. `/api/quran/ayah?key=1:1` без сети отвечает 500.
- Красная проверка «Workers Builds» в PR относится к отдельному Worker, а не к сайту.

## Известные ошибки

На `main` 2026-12-30 `smoke` уже находит их. Исправил, удали строку.

- Компьютер 1280px, курсы `fiqh`, `hidayah`, `usul`, `qafw_al_athar`: страница шире экрана на 82px, ряд кнопок `.hero-actions` не помещается.
- Телефон, `/mantiq/` и `/syllogism/`: шире экрана на 690px, первый экран почти пустой.
- Телефон, `/nahw-academy/subjects.html`: шире на 161px, ряд кнопок `.topic-pill`.
- Телефон, курс `mantiq`, урок: шире на 67px.
