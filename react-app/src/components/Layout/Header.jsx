import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../store/AppContext';
import { useToast } from '../../store/ToastContext';
import { ini } from '../../utils/helpers';

export function Header({ onOpenCreate }) {
  const navigate = useNavigate();
  const { state, logout } = useApp();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [ddOpen, setDdOpen] = useState(false);
  const ddRef = useRef(null);

  useEffect(() => {
    function close(e) {
      if (ddRef.current && !ddRef.current.contains(e.target) && !e.target.closest('.user-ava')) setDdOpen(false);
    }
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const goHome = () => navigate('/');
  const doSearch = () => {
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header>
      <button className="hbtn" type="button" onClick={() => document.querySelector('aside')?.classList.toggle('collapsed')} aria-label="Меню">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
        </svg>
      </button>
      <div className="logo" onClick={goHome} onKeyDown={(e) => e.key === 'Enter' && goHome()} role="button" tabIndex={0}>
        <div className="logo-icon">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <ellipse cx="18" cy="20" rx="9" ry="9" fill="white" opacity=".95" />
            <ellipse cx="18" cy="18.5" rx="16" ry="4.5" stroke="white" strokeWidth="1.8" fill="none" opacity=".85" />
            <ellipse cx="18" cy="20" rx="5.5" ry="5.5" fill="var(--bg)" />
          </svg>
        </div>
        <div className="logo-name">Saturn<span>Tube</span></div>
      </div>
      <div className="srch-wrap">
        <div className="srch-row">
          <input
            className="srch-in"
            type="text"
            placeholder="Поиск видео..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && doSearch()}
          />
          <button className="srch-go" type="button" onClick={doSearch} aria-label="Искать">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5 14h-.79l-.28-.27A6.5 6.5 0 0 0 16 9.5 6.5 6.5 0 0 0 9.5 3 6.5 6.5 0 0 0 3 9.5 6.5 6.5 0 0 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
            </svg>
          </button>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
        {state.user && (
          <button className="create-btn vis" type="button" onClick={() => onOpenCreate?.()}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
            </svg>
            Создать
          </button>
        )}
        {!state.user && (
          <button className="sign-btn" type="button" onClick={() => navigate('/auth')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
            Войти
          </button>
        )}
        {state.user && (
          <div className="user-wrap" ref={ddRef}>
            <button
              className="user-ava vis"
              type="button"
              style={{ background: state.user.color }}
              onClick={() => setDdOpen((o) => !o)}
            >
              {state.user.avatar ? (
                <img src={state.user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
              ) : (
                ini(state.user.displayName || state.user.username)
              )}
            </button>
            <div className={`dropdown ${ddOpen ? 'open' : ''}`}>
              <div className="dd-head">
                <div
                  className="dd-ava"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: state.user.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'white',
                  }}
                >
                  {state.user.avatar ? (
                    <img src={state.user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                  ) : (
                    ini(state.user.displayName || state.user.username)
                  )}
                </div>
                <div>
                  <div className="dd-name">{state.user.displayName || state.user.username}</div>
                  <div className="dd-handle">{state.user.handle || '@' + state.user.username}</div>
                </div>
              </div>
              <div className="dd-row" onClick={() => { navigate('/profile'); setDdOpen(false); }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                Мой канал
              </div>
              <div className="dd-row" onClick={() => { toast('Творческая студия'); setDdOpen(false); }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
                Студия
              </div>
              <div className="dd-sep" />
              <div className="dd-row" onClick={() => { logout(); setDdOpen(false); navigate('/'); toast('Вы вышли'); }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" /></svg>
                Выйти
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
