# Карта проекта Editor

Последняя сверка — 2026-12-28.

## Основной сценарий

Редактор TipTap с таблицами, вложениями и совместными комнатами. В личном документе введите строку и отмените её через Ctrl+Z. Повторите ввод, дождитесь сохранения и обновите страницу. Текст должен восстановиться из хранилища браузера. В заголовке и абзаце вызовите меню клавишами Shift+F10. Нажмите Escape, убедитесь, что ввод продолжается с прежней позиции.

[Оригинал Nuxt UI для сравнения](https://github.com/nuxt-ui-templates/editor/tree/9289d6d8888cc2734b95875f5609f35eb4a389f2) · [Публичное демо](https://editor.templates.bx-shef.by/) · [Браузерная проверка](../tests/browser.cjs)

## Архитектура и зависимости

Nuxt. [Маршруты](../app/pages/) и [компоненты](../app/components/) отвечают за интерфейс. [Состояние и обработчики](../app/composables/). [Серверные обработчики](../server/). [Статические файлы](../public/).

Используются `@bxshefby/b24ui-nuxt@3.2.0` и `@bxshefby/icons-json@0.7.2`. [Команды и зависимости](../package.json) · [Зафиксированные версии](../package-lock.json)

## Запуск и проверка

Потребуются Node.js 24 и npm. Для основного сценария не нужны внешние ключи. Для совместной работы и ИИ нужны отдельные настройки [PartyKit и провайдера](../.env.example). Секреты модели храните на сервере.

В корне проекта выполните `npm ci`, затем `npm run dev`. Откройте адрес из терминала. Повторите основной сценарий при ширине 390 и 1440 px в обеих темах, проверьте фокус при работе с клавиатурой.

Остановите сервер разработки. Перед PR выполните проверки по порядку.

```sh
npm run lint
npm run typecheck
npm run build
npm run test:integration
```

Для просмотра сборки используйте `npm run preview`. Настройка браузера и запуск тестов описаны в [CI](../.github/workflows/verify.yml).

## Работа с репозиторием и выкладка

Создайте ветку от актуальной `main`. Следуйте [правилам проекта](../AGENTS.md), приложите результаты проверки к PR. После ревью и успешного CI изменения попадают в `main`.

[Template images](https://github.com/bx-shef/b24-ui/actions/workflows/template-images.yml) собирает демо из `main` по [каталогу](https://github.com/bx-shef/b24-ui/blob/main/docs/content/templates.yml). Сборка заменяет [локальную заготовку](../template-build.json). В [манифесте стенда](https://editor.templates.bx-shef.by/template-build.json) сравните `sourceSha` с [последним коммитом](https://github.com/bx-shef/b24-ui-template-editor/commits/main/). Поле `runId` указывает на запуск сборки в b24-ui. При расхождении проверьте [порядок выкладки](https://github.com/bx-shef/b24-ui/blob/main/deploy/templates/README.md). Обновлять SHA вручную не требуется.

## Открытые задачи

[Текущие задачи шаблона](https://github.com/bx-shef/b24-ui-template-editor/issues?q=is%3Aissue+is%3Aopen) · [Открытые задачи библиотеки](https://github.com/bx-shef/b24-ui/issues?q=is%3Aissue+is%3Aopen)
