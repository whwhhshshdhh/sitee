import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { Thumbnail } from '../components/Thumbnail';
import { fmtViews, hx, ini } from '../utils/helpers';

export function ShortsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const vid = searchParams.get('v');
  const shorts = state.content.filter((x) => x.type === 'shorts');
  const currentIdx = vid ? shorts.findIndex((x) => String(x.id) === vid) : 0;
  const current = shorts[currentIdx >= 0 ? currentIdx : 0];

  const go = (delta) => {
    const next = Math.max(0, Math.min(shorts.length - 1, (currentIdx >= 0 ? currentIdx : 0) + delta));
    const item = shorts[next];
    if (item) navigate('/shorts?v=' + item.id, { replace: true });
  };

  if (!shorts.length) {
    return (
      <div className="page on" id="shorts-page" style={{ position: 'relative', height: 'calc(100vh - var(--header))', overflow: 'hidden', background: '#000' }}>
        <div className="sp-empty">
          <h2>Нет Shorts</h2>
          <p>Загрузите вертикальное видео через «Создать»</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page on" id="shorts-page" style={{ position: 'relative', height: 'calc(100vh - var(--header))', overflow: 'hidden', background: '#000' }}>
      <div className="sp-feed">
        {current && (
          <div className="sp-item active">
            <div className="sp-inner">
              <div className="sp-video-wrap">
                {current.fileUrl ? (
                  <video src={current.fileUrl} autoPlay playsInline muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                ) : (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg3)' }}>
                    <Thumbnail item={current} />
                  </div>
                )}
                <div className="sp-info">
                  <div className="sp-chan-row">
                    <div className="sp-ava" style={{ background: current.color }}>{ini(current.channel)}</div>
                    <span className="sp-chan-name">{current.channel}</span>
                  </div>
                  <div className="sp-title" dangerouslySetInnerHTML={{ __html: hx(current.title) }} />
                </div>
              </div>
              <div className="sp-actions">
                <button type="button" className="sp-btn"><div className="sp-btn-circle">👍</div><span className="sp-btn-label">Нравится</span></button>
                <button type="button" className="sp-btn"><div className="sp-btn-circle">💬</div><span className="sp-btn-label">Комментарии</span></button>
                <button type="button" className="sp-btn"><div className="sp-btn-circle">↗</div><span className="sp-btn-label">Поделиться</span></button>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="sp-nav">
        <button type="button" className="sp-arrow" onClick={() => go(-1)} disabled={currentIdx <= 0}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z" /></svg>
        </button>
        <button type="button" className="sp-arrow" onClick={() => go(1)} disabled={currentIdx >= shorts.length - 1}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z" /></svg>
        </button>
      </div>
    </div>
  );
}
