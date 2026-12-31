# Wolfcliff Labs: сайт

Лендінг Wolfcliff Labs українською та англійською. Astro, без фреймворків у браузері, без cookies і сторонніх запитів.

## Запуск

Потрібен Node.js 22.23.4 або новіший.

```bash
npm install
npm run dev
```

## Перевірки

```bash
npm run lint && npm run types && npm test
npm run build && npm run build:root && npm run check:release && npm run test:e2e
```

Перед першим запуском `test:e2e`: `npx playwright install chromium firefox webkit`. Ті самі перевірки GitHub запускає перед кожним викладанням; якщо хоч одна не пройшла, сайт не оновлюється.

## Де що змінити

| Що | Де |
| --- | --- |
| Тексти | `src/i18n/uk.ts`, `src/i18n/en.ts` |
| Адреса пошти, головна кнопка, дата політики | `src/config.ts` |
| Розділи сторінки | `src/sections/` |
| Анімації прокрутки | `src/styles/scrub.css`, `--kf/--from/--to` у розділах |
| Кольори й шрифти | створює `npm run sync` з папки бренду; `src/styles/tokens.css` руками не міняти |

## Перехід на власний домен

1. У налаштуваннях GitHub Pages вказати домен і налаштувати DNS.
2. Додати змінні репозиторію (Settings → Secrets and variables → Actions → Variables): `SITE_URL=https://wolfclifflabs.com`, `BASE_PATH=/`.
3. Коли поштова скринька запрацює, додати `PUBLIC_CONTACT_ACTIVE=true`: з'являться кнопки «Написати» і «Скопіювати», зникне примітка.
4. Запустити workflow «Site» ще раз.

Без власного домену файл `robots.txt` пошуковики не читають, бо він лежить не в корені адреси.

## Права

Код і матеріали бренду належать Wolfcliff Labs. Шрифти Manrope та Inter поширюються за SIL Open Font License 1.1.
