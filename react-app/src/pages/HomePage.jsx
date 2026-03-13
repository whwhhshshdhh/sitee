import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { useToast } from '../store/ToastContext';
import { VideoCard } from '../components/VideoCard';
import { Thumbnail } from '../components/Thumbnail';
import { hx, ini, fmtViews, timeAgo } from '../utils/helpers';

export function HomePage() {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [homeFilter, setHomeFilter] = useState(state.homeFilter || 'all');

  let items = [...(state.content || [])].reverse();
  if (homeFilter !== 'all') items = items.filter((x) => x.type === homeFilter);
  const vids = items.filter((x) => x.type === 'video');
  const shrts = items.filter((x) => x.type === 'shorts');
  const psts = items.filter((x) => x.type === 'post');

  const chips = [
    { value: 'all', label: 'Все' },
    { value: 'video', label: 'Видео' },
    { value: 'shorts', label: 'Shorts' },
    { value: 'post', label: 'Посты' },
  ];

  return (
    <div className="page on" id="home-page">
      <div className="chips" id="chips">
        {chips.map((c) => (
          <button
            key={c.value}
            type="button"
            className={`chip ${homeFilter === c.value ? 'on' : ''}`}
            onClick={() => {
              setHomeFilter(c.value);
              if (c.value === 'shorts') navigate('/shorts');
              else dispatch({ type: 'SET_HOME_FILTER', payload: c.value });
            }}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div id="homeContent">
        {!items.length && (
          <div className="empty">
            <div className="empty-ico">
              <svg width="100" height="100" viewBox="0 0 24 24" fill="#555">
                <path d="M21 3H3v18h18V3zm-10 7H5V8h6v2zm0 4H5v-2h6v2zm8 4H5v-2h14v2zm0-4h-6v-2h6v2zm0-4h-6V8h6v2z" />
              </svg>
            </div>
            <h2>Здесь пока ничего нет</h2>
            <p>Попробуйте загрузить своё видео и станьте первым на SaturnTube!</p>
            {state.user ? (
              <button className="empty-cta" type="button" onClick={() => toast('Создать — в разработке')}>
                Загрузить первое видео
              </button>
            ) : (
              <button className="empty-cta" type="button" onClick={() => navigate('/auth')}>
                Войти и загрузить видео
              </button>
            )}
          </div>
        )}
        {(homeFilter === 'all' || homeFilter === 'post') && psts.length > 0 && (
          <>
            {psts.map((p) => (
              <div
                key={p.id}
                className="pcard"
                onClick={() => toast('Пост: ' + (p.title || ''))}
                role="button"
                tabIndex={0}
              >
                <div className="pcard-hd">
                  <div
                    className="vava"
                    style={{ background: p.color, width: 38, height: 38, cursor: 'pointer' }}
                    onClick={(e) => { e.stopPropagation(); dispatch({ type: 'SET_VIEWING_CHANNEL', payload: p.channel }); navigate('/profile'); }}
                  >
                    {ini(p.channel)}
                  </div>
                  <div>
                    <strong
                      style={{ cursor: 'pointer' }}
                      onClick={(e) => { e.stopPropagation(); dispatch({ type: 'SET_VIEWING_CHANNEL', payload: p.channel }); navigate('/profile'); }}
                    >
                      {hx(p.channel)}
                    </strong>
                    <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 8 }}>{timeAgo(p.date)}</span>
                  </div>
                </div>
                {p.title && <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }} dangerouslySetInnerHTML={{ __html: hx(p.title) }} />}
                <div className="pcard-body" dangerouslySetInnerHTML={{ __html: hx(p.textContent || p.desc || '') }} />
                {p.thumbnail && (
                  <img src={p.thumbnail} alt="" style={{ width: '100%', maxHeight: 360, objectFit: 'cover', borderRadius: 10, marginTop: 12, display: 'block' }} />
                )}
              </div>
            ))}
          </>
        )}
        {(homeFilter === 'all' || homeFilter === 'shorts') && shrts.length > 0 && (
          <>
            <div style={{ padding: '12px 24px 4px', fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>Shorts</div>
            <div className="sgrid">
              {shrts.map((v) => (
                <div
                  key={v.id}
                  className="scard"
                  onClick={() => navigate(`/shorts?v=${v.id}`)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="sthumb">
                    <Thumbnail item={v} width={28} height={28} />
                    <span className="dur" style={{ fontSize: 10 }}>{v.dur || ''}</span>
                  </div>
                  <div className="stitle" dangerouslySetInnerHTML={{ __html: hx(v.title) }} />
                  <div className="vstats" style={{ fontSize: 12, padding: '0 2px', marginTop: 2 }}>{fmtViews(v.views)}</div>
                </div>
              ))}
            </div>
          </>
        )}
        {(homeFilter === 'all' || homeFilter === 'video') && vids.length > 0 && (
          <div className="vgrid">
            {vids.map((v) => (
              <VideoCard key={v.id} item={v} />
            ))}
          </div>
        )}
        {items.length > 0 && (homeFilter === 'video' && !vids.length) && (homeFilter === 'shorts' && !shrts.length) && (homeFilter === 'post' && !psts.length) && (
          <div className="empty"><h2>Нет контента этого типа</h2></div>
        )}
      </div>
    </div>
  );
}
