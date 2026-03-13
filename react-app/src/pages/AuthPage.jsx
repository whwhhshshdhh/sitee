import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { useToast } from '../store/ToastContext';
import { API_BASE } from '../utils/helpers';
import { rndColor, ini } from '../utils/helpers';

export function AuthPage() {
  const navigate = useNavigate();
  const { setUser } = useApp();
  const { toast } = useToast();
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tgId, setTgId] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sendCode = async () => {
    setError('');
    if (mode === 'login') {
      if (!username.trim() || !password) { setError('Введите логин и пароль'); return; }
    } else {
      if (!username.trim() || !password || !tgId.trim()) { setError('Заполните все поля'); return; }
      if (/\s/.test(username)) { setError('Имя не должно содержать пробелы'); return; }
      if (password.length < 4) { setError('Пароль минимум 4 символа'); return; }
      if (!/^\d+$/.test(tgId)) { setError('Telegram ID должен быть числом'); return; }
    }
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/request-login' : '/auth/request-register';
      const body = mode === 'login'
        ? { username: username.trim(), password }
        : { username: username.trim(), password, tg_id: tgId.trim() };
      const res = await fetch(API_BASE + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || data.message || 'Ошибка сервера');
        setLoading(false);
        return;
      }
      setStep(2);
      setCode('');
    } catch (e) {
      setError('Нет связи с сервером. Попробуйте позже.');
    }
    setLoading(false);
  };

  const verifyCode = async () => {
    if (!code.trim()) { setError('Введите код'); return; }
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/verify-login' : '/auth/verify-register';
      const res = await fetch(API_BASE + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), code: code.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || data.message || 'Неверный код');
        setLoading(false);
        return;
      }
      const usr = data.user || data;
      const user = {
        username: username.trim(),
        displayName: usr.displayName || usr.display_name || username.trim(),
        color: usr.color || rndColor(),
        handle: '@' + (usr.handle || username.trim()).toLowerCase().replace(/^@/, ''),
        bio: usr.bio || '',
        avatar: usr.avatar || null,
        socials: usr.socials || [],
      };
      setUser(user, data.token);
      toast(mode === 'login' ? 'С возвращением, ' + user.username + '!' : 'Добро пожаловать на SaturnTube!');
      navigate('/');
    } catch (e) {
      setError('Нет связи с сервером.');
    }
    setLoading(false);
  };

  return (
    <div className="page on" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24 }}>
      <div className="modal" style={{ width: 420, maxWidth: '95vw' }}>
        <div className="mhd">
          <h2>Добро пожаловать в SaturnTube</h2>
          <button type="button" className="mclose" onClick={() => navigate('/')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" /></svg>
          </button>
        </div>
        <div className="mbody">
          <div className="atabs">
            <button type="button" className={`atab ${mode === 'login' ? 'on' : ''}`} onClick={() => { setMode('login'); setStep(1); setError(''); }}>Войти</button>
            <button type="button" className={`atab ${mode === 'reg' ? 'on' : ''}`} onClick={() => { setMode('reg'); setStep(1); setError(''); }}>Регистрация</button>
          </div>
          {error && <div className="aerr" style={{ display: 'block' }}>{error}</div>}
          {step === 1 && (
            <>
              <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 14, lineHeight: 1.6 }}>
                {mode === 'login' ? 'Введите логин и пароль, затем подтвердите вход кодом из бота ' : 'Заполните данные, затем подтвердите регистрацию кодом из бота '}
                <a href="https://t.me/saturntube_bot" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)' }}>@saturntube_bot</a>
              </div>
              <input className="finp" type="text" placeholder="Имя пользователя" value={username} onChange={(e) => setUsername(e.target.value)} />
              <input className="finp" type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} />
              {mode === 'reg' && (
                <>
                  <input className="finp" type="text" placeholder="Ваш Telegram ID (числовой)" value={tgId} onChange={(e) => setTgId(e.target.value)} />
                  <div style={{ background: '#1a2a1a', border: '1px solid #2a4a2a', borderRadius: 8, padding: '10px 12px', marginBottom: 14, fontSize: 12, color: '#8fcf8f', lineHeight: 1.7 }}>
                    <strong style={{ color: '#aee8ae' }}>Как узнать свой Telegram ID?</strong><br />
                    1. Откройте <a href="https://t.me/userinfobot" target="_blank" rel="noopener noreferrer" style={{ color: '#6bd16b' }}>@userinfobot</a><br />
                    2. Напишите /start — он пришлёт ваш числовой ID
                  </div>
                </>
              )}
              <button className="asub" type="button" onClick={sendCode} disabled={loading}>
                {loading ? 'Отправляем...' : 'Получить код в Telegram'}
              </button>
            </>
          )}
          {step === 2 && (
            <>
              <div style={{ textAlign: 'center', marginBottom: 18 }}>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Код отправлен!</div>
                <div style={{ fontSize: 13, color: 'var(--text3)' }}>Введите код из бота @saturntube_bot</div>
              </div>
              <input className="finp" type="text" placeholder="Введите код" value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} style={{ textAlign: 'center', fontSize: 22, letterSpacing: 8, fontWeight: 700 }} />
              <button className="asub" type="button" onClick={verifyCode} disabled={loading}>
                {loading ? 'Проверяем...' : 'Подтвердить'}
              </button>
              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setStep(1)}>← Назад</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
