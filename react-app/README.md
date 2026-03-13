# SaturnTube (React)

Версия SaturnTube на **React** + **Vite** + **React Router**.

## Запуск

```bash
cd react-app
npm install   # если ещё не ставили
npm run dev   # разработка (http://localhost:5173)
npm run build # сборка в dist/
npm run preview # просмотр собранной версии
```

## Что перенесено

- **Стили** — те же CSS-переменные и классы, что и в оригинальном HTML (скопированы в `src/index.css`).
- **Состояние** — глобальный store через React Context (`AppContext`) + reducer (пользователь, контент, подписки, лайки, история, «Смотреть позже», плейлисты, настройки). История, «Смотреть позже» и плейлисты сохраняются в `localStorage`.
- **Страницы**: Главная, Плеер, Поиск, Профиль, Shorts, Настройки, История, Смотреть позже, Каталог, Вход/регистрация.
- **Компоненты**: Header, Sidebar, VideoCard, Thumbnail, Toast, CommentsSection.
- **Модалки**: «Сохранить в плейлист» (Смотреть позже + свои плейлисты, создание плейлиста), «Создать» (видео / Shorts / посты, загрузка файла на Cloudinary для видео).
- **Плеер**: комментарии (добавление, лайк), кнопка «Сохранить» открывает модалку плейлистов. При открытии видео запись в историю (если включено в настройках).
- **API** — тот же бэкенд `https://server-production-9d11.up.railway.app` (контент, авторизация по коду в Telegram). Видео загружаются на Cloudinary (preset `presset`).

## Структура

- `src/store/` — AppContext (состояние, загрузка контента, авторизация, персист истории/плейлистов), ToastContext.
- `src/utils/helpers.js` — hx, ini, timeAgo, fmtViews, fmtSubs, fmtTime, API_BASE.
- `src/components/` — Layout (Header, Sidebar), VideoCard, Thumbnail, CommentsSection; `components/modals/` — PlaylistModal, CreateModal.
- `src/pages/` — HomePage, PlayerPage, SearchPage, ProfilePage, ShortsPage, SettingsPage, HistoryPage, WatchLaterPage, CatalogPage, AuthPage.

Не перенесены: редактор темы, редактирование профиля/баннера, ответы на комментарии, удаление видео с сервера.
