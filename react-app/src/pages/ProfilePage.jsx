import { useApp } from '../store/AppContext';
import { useNavigate } from 'react-router-dom';
import { ini, fmtSubs } from '../utils/helpers';
import { VideoCard } from '../components/VideoCard';

export function ProfilePage() {
  const { state } = useApp();
  const navigate = useNavigate();
  const channel = state.viewingChannel || state.user?.username;
  const u = channel === state.user?.username ? state.user : state.users.find((x) => x.username === channel) || state.user;
  const viewingOwn = !channel || (state.user && channel === state.user.username);

  if (!u) {
    return (
      <div className="page on" id="profile-page">
        <div className="empty"><h2>Войдите в аккаунт</h2><p>Или выберите канал</p></div>
      </div>
    );
  }

  const items = state.content.filter((x) => x.channel === u.username).reverse();
  const subs = state.subscribers[u.username] || 0;

  return (
    <div className="page on" id="profile-page">
      <div className="prof-bg" id="profBg">
        <div className="prof-banner" id="profBanner" style={{ background: u.bannerGrad || `linear-gradient(135deg,${u.color}44 0%,${u.color}22 60%,#0d1117 100%)` }} />
        <div className="prof-head">
          <div className="prof-ava" id="profAva" style={{ background: u.color }}>
            {u.avatar ? <img src={u.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : ini(u.displayName || u.username)}
          </div>
          <div className="prof-details" style={{ flex: 1, minWidth: 0 }}>
            <div className="prof-name">{u.displayName || u.username}</div>
            <div className="prof-meta">{(u.handle || '@' + u.username)} · {fmtSubs(subs)} · {items.length} материалов</div>
          </div>
          {viewingOwn && (
            <button type="button" className="edit-prof-btn" onClick={() => navigate('/settings')}>
              Редактировать профиль
            </button>
          )}
        </div>
        <div className="prof-tabs">
          <div className="ptab on">Главная</div>
        </div>
        <div className="prof-content">
          {!items.length && <div className="empty"><h2>Пусто</h2><p>Загрузите контент через кнопку «Создать»</p></div>}
          {items.filter((x) => x.type === 'video').length > 0 && (
            <div className="vgrid">
              {items.filter((x) => x.type === 'video').map((v) => <VideoCard key={v.id} item={v} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
