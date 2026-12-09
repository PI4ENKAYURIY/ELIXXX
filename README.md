[README.md](https://github.com/user-attachments/files/36123105/README.md)
# ELIX TEAM — CS2 Team Hub

Внутрішня платформа команди: Tactical Board, бібліотека тактик, відео-розкидки, графік тренувань, склад.

## Запуск (Windows / macOS / Linux)

Потрібен Node.js 20 LTS або новіший (https://nodejs.org).

```bash
npm install
npm run dev
```

Відкрийте http://localhost:5173. Для інших гравців у локальній мережі Vite покаже адресу `Network: http://192.168.x.x:5173` — відкрийте її з іншого ПК
(при першому запуску дозвольте Node.js доступ у брандмауері Windows).

Постійний режим (одна збірка, порт 3001): `npm start` → http://localhost:3001 і адреса в мережі в консолі.

## Де що лежить

| Що | Де |
|---|---|
| Початковий склад (лише для першого запуску) | `src/config/roster.ts` — далі редагується на сторінці Roster |
| Початковий список карт | `src/config/maps.ts` (або кнопка «Карти» на дошці) |
| Категорії тактик, типи гранат | `src/config/categories.ts` |
| Зображення карт | завантажте на дошці, або покладіть `public/maps/mirage.png`, `dust2.png`… |
| База даних SQLite | `server/database/elix.db` |
| Відео, фото, аватарки, превʼю тактик | `server/uploads/` (у базі лише шляхи) |
| Резервні копії бази | `server/backups/` (авто-копія раз на день) |
| Кольори / вигляд кнопок і полів | `tailwind.config.js`, `src/styles/index.css` |

## Структура

```
src/pages/                 сторінки (Dashboard, BoardPage, Tactics, Lineups, Training, Roster, Data)
src/features/tactical-board/  дошка: BoardCanvas (Konva), панелі, історія Undo/Redo
src/features/{tactics,lineups,training,roster}/  компоненти розділів
src/components/            Layout, Modal, спільні UI-елементи
server/routes/             API (Express)
server/database/db.ts      схема SQLite
```

## Tactical Board: керування

V вибір · H рука · P олівець · L лінія · A стрілка · D пунктирна стрілка · C коло · Z зона · T текст.
Колесо миші — масштаб, Пробіл+перетягування — пересування, Delete — видалити, Ctrl+Z / Ctrl+Y — undo/redo, Ctrl+D — дублювати, Esc — скасувати.
Гравців, гранати й маркери перетягуйте з правої панелі на карту (або клікніть елемент, потім карту).
Для траєкторії гранати чи маршруту гравця виберіть маркер і натисніть «Намалювати маршрут».

Тактики зберігаються як JSON з об’єктами та координатами (можна відкрити й продовжити редагування) + PNG-превʼю.
