# Практика · Протокол встречи с доверителем

Рабочая заметка юридического бюро: зафиксируйте обстоятельства дела, документы и следующий шаг.

[Открыть демо](https://editor.templates.bx-shef.by/) · [Возможность Битрикс24: Документы онлайн](https://www.bitrix24.ru/features/company/docs/)

## Что попробовать

На телефоне жирный шрифт и курсив доступны сразу, а заголовок, список и отмена находятся в меню «Ещё».

Измените черновик, выделите фрагмент и примените форматирование или ссылку. Черновик сохраняется в localStorage этого браузера. Используйте вымышленные сведения.

Выделите фрагмент протокола и примените жирный шрифт или курсив в панели редактора. Введите `/` в начале абзаца для выбора блока или `@` для упоминания сотрудника. При выделении текста появляется контекстная панель. Кнопка «Ссылка» открывает ввод адреса и действие для удаления ссылки.

## Запуск

Node.js 24, Nuxt с серверным рендерингом, компоненты Bitrix24 UI. Для демо не нужны токены, портал или персональные данные.

```sh
npm ci
npm run dev
```

Проверка перед публикацией:

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

Production-сервер запускается командой `node .output/server/index.mjs`.

## Предпросмотр

![Протокол встречи с доверителем](screenshots/desktop.png)

[Мобильный экран](screenshots/mobile.png) · [Описание для поисковых ассистентов](https://editor.templates.bx-shef.by/llms.txt)

## Источники и другие примеры

[Исходный шаблон](https://github.com/nuxt-ui-templates/editor/tree/9289d6d8888cc2734b95875f5609f35eb4a389f2)

[Классная комната](https://starter.templates.bx-shef.by/) · [Дело и слово](https://starter-vue.templates.bx-shef.by/) · [Лавка заказов](https://dashboard.templates.bx-shef.by/) · [Контур мебели](https://dashboard-vue.templates.bx-shef.by/) · [Смена](https://docs.templates.bx-shef.by/) · [Форма дерева](https://landing.templates.bx-shef.by/) · [Маршрут](https://saas.templates.bx-shef.by/) · [Стол сервиса](https://chat.templates.bx-shef.by/) · [Методическая](https://chat-vue.templates.bx-shef.by/) · [Бригада](https://calendar.templates.bx-shef.by/)

[UI](https://b24-ui.bx-shef.by/) · [JS SDK](https://b24-js-sdk.bx-shef.by/) · [Icons](https://b24-icons.bx-shef.by/)

## Сборка и статистика

Меню «О шаблоне» ведёт в каталог и к запуску GitHub Actions, собравшему образ. В самостоятельной копии значения берутся из `template-build.json`. В каталоге staging CI формирует этот файл перед сборкой.

Публичные идентификаторы счётчиков задаются переменными GitHub Actions `TEMPLATES_GA4_ID` и `TEMPLATES_METRIKA_ID`. В локальной копии им соответствуют поля `ga4` и `metrika` в `template-build.json`. Пустые значения отключают интеграции. Посетитель может включить сбор событий и отозвать согласие в меню «О шаблоне». Счётчики получают тип маршрута, название действия, идентификатор шаблона и SHA сборки. Поля форм, текст документов, параметры URL и идентификаторы диалогов исключены.
