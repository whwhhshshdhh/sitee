import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { Thumbnail } from '../components/Thumbnail';
import { hx, fmtViews, timeAgo, ini } from '../utils/helpers';

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const q = searchParams.get('q') || '';

  const results = q
    ? state.content.filter((x) => {
        const t = (x.title + ' ' + x.channel + ' ' + (x.desc || '')).toLowerCase();
        return t.includes(q.toLowerCase());
      })
    : [];

  return (
    <div className="page on" id="search-page">
      <div className="inner" style={{ padding: 24 }}>
        {!q && <div className="empty"><h2>Введите запрос в поиск</h2></div>}
        {q && !results.length && (
          <div className="empty">
            <div className="empty-ico">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="#444">
                <path d="M15.5 14h-.79l-.28-.27A6.5 6.5 0 0 0 16 9.5 6.5 6.5 0 0 0 9.5 3 6.5 6.5 0 0 0 3 9.5 6.5 6.5 0 0 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
            </div>
            <h2>По запросу «{q}» ничего не найдено</h2>
          </div>
        )}
        {q && results.length > 0 && (
          <>
            <div style={{ fontSize: 14, color: 'var(--text3)', marginBottom: 18 }}>
              Найдено: {results.length} результатов по запросу «{q}»
            </div>
            {[...results].reverse().map((v) => (
              <div
                key={v.id}
                className="sr"
                onClick={() => navigate('/player/' + v.id)}
                role="button"
                tabIndex={0}
              >
                <div className="sr-thumb">
                  <Thumbnail item={v} />
                  <span className="dur">{v.dur || ''}</span>
                  {v.type === 'shorts' && <span className="tbadge">Shorts</span>}
                </div>
                <div className="sr-info">
                  <div className="sr-title" dangerouslySetInnerHTML={{ __html: hx(v.title) }} />
                  <div
                    className="sr-chan"
                    style={{ cursor: 'pointer' }}
                    onClick={(e) => { e.stopPropagation(); dispatch({ type: 'SET_VIEWING_CHANNEL', payload: v.channel }); navigate('/profile'); }}
                  >
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: v.color,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 700,
                        color: 'white',
                      }}
                    >
                      {ini(v.channel)}
                    </div>
                    {hx(v.channel)} · {fmtViews(v.views)} · {timeAgo(v.date)}
                  </div>
                  <div className="sr-desc" dangerouslySetInnerHTML={{ __html: hx(v.desc || '') }} />
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
