import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../store/AppContext';

export function Sidebar() {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();

  const openCatalog = (type) => {
    navigate('/catalog');
    dispatch({ type: 'SET_HOME_FILTER', payload: type });
  };

  const settingsIconPath = 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.57 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z';
  const navItem = (to, label, iconPath, id) => (
    <NavLink
      to={to}
      className={({ isActive }) => `ni ${isActive ? 'on' : ''}`}
      id={id}
    >
      <span className="ni-ic">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d={iconPath} />
        </svg>
      </span>
      <span>{label}</span>
    </NavLink>
  );

  return (
    <aside id="sidebar">
      {navItem('/', 'Главная', 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z', 'ni-home')}
      <div className="ni" onClick={() => navigate('/')}>
        <span className="ni-ic">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
          </svg>
        </span>
        <span>Посты</span>
      </div>
      <div className="ni" id="ni-shorts" onClick={() => navigate('/shorts')}>
        <span className="ni-ic">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z" />
          </svg>
        </span>
        <span>Shorts</span>
      </div>
      <div className="nsep" />
      {navItem('/history', 'История', 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z', 'ni-history')}
      {navItem('/watchlater', 'Смотреть позже', 'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z', 'ni-watchlater')}
      {state.user && (
        <div className="ni" id="ni-profile" style={{ display: 'flex' }} onClick={() => navigate('/profile')}>
          <span className="ni-ic">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
            </svg>
          </span>
          <span>Мои видео</span>
        </div>
      )}
      <div className="nsep" />
      <div className="nlbl">Разделы</div>
      <div className="ni" id="ni-trending" onClick={() => openCatalog('trending')}>
        <span className="ni-ic">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" />
          </svg>
        </span>
        <span>Трендовое</span>
      </div>
      <div className="ni" id="ni-music" onClick={() => openCatalog('music')}>
        <span className="ni-ic">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        </span>
        <span>Музыка</span>
      </div>
      <div className="ni" id="ni-games" onClick={() => openCatalog('games')}>
        <span className="ni-ic">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5S14.67 12 15.5 12s1.5.67 1.5 1.5S16.33 15 15.5 15zm3-3c-.83 0-1.5-.67-1.5-1.5S17.67 10 18.5 10s1.5.67 1.5 1.5S19.33 12 18.5 12z" />
          </svg>
        </span>
        <span>Игры</span>
      </div>
      <div className="ni" id="ni-news" onClick={() => openCatalog('news')}>
        <span className="ni-ic">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-1 9H5v-2h14v2zm0-4H5V7h14v2z" />
          </svg>
        </span>
        <span>Новости</span>
      </div>
      <div className="nsep" />
      {navItem('/settings', 'Настройки', settingsIconPath, 'ni-settings')}
    </aside>
  );
}
