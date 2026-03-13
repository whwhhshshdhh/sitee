import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { useToast } from '../store/ToastContext';
import { Thumbnail } from '../components/Thumbnail';
import { CommentsSection } from '../components/CommentsSection';
import { PlaylistModal } from '../components/modals/PlaylistModal';
import { fmtSubs, fmtViews, timeAgo, ini, hx } from '../utils/helpers';
import { API_BASE } from '../utils/helpers';

export function PlayerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const videoRef = useRef(null);
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const found = state.content.find((x) => String(x.id) === String(id));
  const item = (state.currentItem && String(state.currentItem.id) === String(id)) ? state.currentItem : found;

  useEffect(() => {
    const found = state.content.find((x) => String(x.id) === String(id));
    if (found && (!state.currentItem || String(state.currentItem.id) !== String(id))) {
      dispatch({ type: 'SET_CURRENT_ITEM', payload: found });
    }
  }, [id, state.content, dispatch]);

  useEffect(() => {
    if (!item || item.type === 'post') return;
    dispatch({ type: 'ADD_VIEW', payload: item.id });
    if (state.settings?.saveHistory) {
      dispatch({ type: 'ADD_HISTORY', payload: item.id });
    }
    fetch(API_BASE + '/content/' + item.id + '/view', { method: 'PUT' }).catch(() => {});
  }, [item?.id]);

  if (!item) {
    return (
      <div className="page on" id="player-page">
        <div className="inner" style={{ padding: 24 }}>
          <div className="empty"><h2>Видео не найдено</h2></div>
        </div>
      </div>
    );
  }

  const isOwn = state.user && state.user.username === item.channel;
  const isSub = state.subscribed.has(item.channel);
  const isLiked = state.liked.has(item.id);

  const recs = state.content.filter((x) => String(x.id) !== String(item.id) && x.type !== 'post').slice(0, 15);

  return (
    <div className="page on" id="player-page">
      <div className="layout" style={{ display: 'flex', gap: 24, padding: 24 }}>
        <div className="pmain">
          <div className="pv-wrap" id="pvWrap">
            {item.fileUrl ? (
              <>
                <video
                  ref={videoRef}
                  src={item.fileUrl}
                  preload="metadata"
                  playsInline
                  controls
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', cursor: 'pointer' }}
                />
              </>
            ) : (
              <div className="pv-no-src">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="#444">
                  <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                </svg>
                Нет видеофайла
              </div>
            )}
          </div>
          <div className="ptitle">{item.title}</div>
          <div className="pchan-row">
            <div
              className="pchan-ava"
              style={{ background: item.color, cursor: 'pointer' }}
              onClick={() => { dispatch({ type: 'SET_VIEWING_CHANNEL', payload: item.channel }); navigate('/profile'); }}
            >
              {ini(item.channel)}
            </div>
            <div>
              <div
                className="pchan-name"
                style={{ cursor: 'pointer' }}
                onClick={() => { dispatch({ type: 'SET_VIEWING_CHANNEL', payload: item.channel }); navigate('/profile'); }}
              >
                {item.channel}
              </div>
              <div className="pchan-sub">{fmtSubs(state.subscribers[item.channel] || 0)}</div>
            </div>
            <button
              type="button"
              className={`sub-btn ${isOwn ? 'own' : isSub ? 'subbed' : ''}`}
              onClick={() => {
                if (isOwn) navigate('/profile');
                else dispatch({ type: 'TOGGLE_SUBSCRIBE', payload: item.channel });
                toast(isSub ? 'Подписка отменена' : 'Подписка оформлена!');
              }}
            >
              {isOwn ? 'Перейти на канал' : isSub ? '✓ Подписан' : 'Подписаться'}
            </button>
          </div>
          <div className="pactions">
            <button
              type="button"
              className={`pabtn ${isLiked ? 'on' : ''}`}
              onClick={() => {
                if (!state.user) navigate('/auth');
                else dispatch({ type: 'TOGGLE_LIKE', payload: item.id });
                toast(isLiked ? 'Лайк убран' : 'Понравилось!');
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>
              <span>{item.likes || 0}</span>
            </button>
            <div className="pa-sep" />
            <button type="button" className="pabtn" onClick={() => toast('Поделиться')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" />
              </svg>
              Поделиться
            </button>
            <button
              type="button"
              className="pabtn"
              onClick={() => (state.user ? setPlaylistModalOpen(true) : navigate('/auth'))}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z" />
              </svg>
              Сохранить
            </button>
          </div>
          <div className="pdesc">
            <div className="pdesc-meta">{fmtViews(item.views)} · {timeAgo(item.date)}</div>
            <div className="pdesc-body">{item.desc || 'Описание не добавлено'}</div>
          </div>
          <CommentsSection itemId={item.id} forKids={item.forKids} />
        </div>
        <PlaylistModal open={playlistModalOpen} onClose={() => setPlaylistModalOpen(false)} videoId={item.id} />
        <div className="rec-col">
          {recs.length > 0 ? (
            recs.map((r) => (
              <div
                key={r.id}
                className="rcard"
                onClick={() => { dispatch({ type: 'SET_CURRENT_ITEM', payload: r }); navigate('/player/' + r.id); }}
                role="button"
                tabIndex={0}
              >
                <div className="rthumb">
                  <Thumbnail item={r} />
                  <span className="dur" style={{ fontSize: 10 }}>{r.dur || ''}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0, padding: '2px 0' }}>
                  <div className="vtitle" style={{ fontSize: 13 }} dangerouslySetInnerHTML={{ __html: hx(r.title) }} />
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 3 }} dangerouslySetInnerHTML={{ __html: hx(r.channel) }} />
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>{fmtViews(r.views)}</div>
                </div>
              </div>
            ))
          ) : (
            <div style={{ color: 'var(--text3)', fontSize: 13, padding: '8px 0' }}>Нет других видео</div>
          )}
        </div>
      </div>
    </div>
  );
}
