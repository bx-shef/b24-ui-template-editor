# Editor · Битрикс24 UI

[![Editor — готовый шаблон приложения](screenshots/readme-cover.webp)](https://editor.templates.bx-shef.by/)

![Nuxt](https://img.shields.io/badge/Nuxt-TypeScript-4B3CD0) ![Node.js](https://img.shields.io/badge/Node.js-24-4B3CD0) [![MIT](https://img.shields.io/badge/license-MIT-4B3CD0)](LICENSE)

[Открыть демо](https://editor.templates.bx-shef.by/) · [Мобильный экран](screenshots/mobile.png) · [Архитектура, MCP, Skills и промпт для адаптации](AGENTS.md) · [Исходный шаблон](https://github.com/nuxt-ui-templates/editor/tree/9289d6d8888cc2734b95875f5609f35eb4a389f2)

```sh
git clone https://github.com/bx-shef/b24-ui-template-editor.git
cd b24-ui-template-editor
npm ci
npm run dev
```

[Переменные сервера](.env.example). Передайте секреты через окружение процесса или Docker при запуске. Совместные комнаты используют `NUXT_PUBLIC_PARTYKIT_HOST`.

Прямой перенос [Nuxt UI Editor](https://github.com/nuxt-ui-templates/editor/tree/9289d6d8888cc2734b95875f5609f35eb4a389f2) на штатные компоненты B24. Внутри используется TipTap. [Открыть редактор](https://editor.templates.bx-shef.by/)

![Редактор документа](screenshots/desktop.png)

Выделите несколько слов, чтобы открыть панель форматирования. Введите `/` на пустой строке, чтобы вставить таблицу, список задач или изображение. Для упоминаний используется `@`, для эмодзи — `:`. Меню слева от абзаца позволяет изменить тип блока, скопировать его или передвинуть. Поддерживаются изображения PNG, JPEG, GIF и WebP до 2 МБ.

## Запуск

Для локального запуска нужен Node.js 24.

```sh
npm ci
npm run dev
```

Для подготовки production-сервера выполните `npm run lint`, `npm run typecheck` и `npm run build`. Запуск — `node .output/server/index.mjs`.

## Docker

Готовый образ публикуется в `ghcr.io/bx-shef/b24-ui-template-editor:staging`. Настройки из `.env.example` передаются при запуске. Постоянный том для загруженных изображений монтируется в `/app/data`. При штатной установке семейства параметры задаются в файле `editor.env`.

```sh
docker run --rm -p 3000:3000 --env-file editor.env \
  -e CHAT_DATA_DIR=/app/data -v b24-editor-data:/app/data \
  ghcr.io/bx-shef/b24-ui-template-editor:staging
```

Общая квота загрузок по умолчанию — 100 МиБ и 1024 файла на том. Измените `EDITOR_IMAGE_QUOTA_BYTES` и `EDITOR_IMAGE_MAX_FILES` в `editor.env`, затем пересоздайте контейнер. В квоту входят изображения, сохранённые предыдущими версиями. При заполнении сервер возвращает HTTP 507 для новых загрузок. Ранее загруженные файлы продолжают открываться.

### Совместные документы

Редактор использует тот же Yjs и YPartyKitProvider, что и upstream. Подключите собственный хост PartyKit через `NUXT_PUBLIC_PARTYKIT_HOST`, например `editor-rooms.example.org`. Приложенный обработчик `partykit/server.js` сохраняет документы в хранилище комнаты. Локальный процесс можно запустить командой `npx partykit dev`, а затем задать `NUXT_PUBLIC_PARTYKIT_HOST=localhost:1999` в окружении Nuxt. Для публикации комнаты в своём аккаунте PartyKit используется `npx partykit deploy`. Для HTTPS-сайта хост комнаты должен поддерживать WSS.

Откройте одинаковый адрес `/?room=имя-комнаты` на двух устройствах. Изменения, курсоры и имена участников передаются между устройствами, пока открыта комната. Доступ определяется знанием ссылки. Документы с конфиденциальными данными требуют собственной проверки прав на сервере комнаты. Без подключённого хоста доступен однопользовательский редактор.

### Редактирование с ИИ

Задайте `CHAT_PROVIDER=openai` или `deepseek`, название модели в `CHAT_MODEL`, ключ провайдера в `CHAT_API_KEY` и отдельный код в `CHAT_OPERATOR_TOKEN`. Для другого совместимого сервера задайте `CHAT_BASE_URL` с путём к API. Пользователь вводит код через кнопку «ИИ» в шапке. Модель получает текущий контекст для продолжения либо выбранный фрагмент для исправления, перевода и сокращения. Ключ провайдера доступен только на сервере. Подсказка принимается клавишей Tab, отменяется Escape.

[Мобильный экран](screenshots/mobile.png) · [Шаблоны](https://b24-ui.bx-shef.by/templates/) · [Компоненты UI](https://b24-ui.bx-shef.by/) · [JS SDK](https://b24-js-sdk.bx-shef.by/) · [Иконки](https://b24-icons.bx-shef.by/)
