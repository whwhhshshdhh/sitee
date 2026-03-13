import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { useToast } from '../store/ToastContext';
import { Thumbnail } from '../components/Thumbnail';
import { hx, fmtViews, timeAgo } from '../utils/helpers';

export function HistoryPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const history = state.history || [];

  const groups = {};
  history.forEach((h) => {
    const d = new Date(h.ts);
    const key = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    if (!groups[key]) groups[key] = [];
    const item = state.content.find((x) => String(x.id) === String(h.id));
    if (item) groups[key].push({ item, ts: h.ts });
  });

  const clearHistory = () => {
    dispatch({ type: 'SET_HISTORY', payload: [] });
    toast('История очищена');
  };

  return (
    <div className="page on" id="history-page">
      <div style={{ padding: '28px 28px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>История просмотров</h2>
        <button type="button" className="wbtn sec" style={{ fontSize: 13, padding: '8px 16px' }} onClick={clearHistory}>
          Очистить историю
        </button>
      </div>
      <div style={{ padding: '16px 24px' }}>
        {!history.length && (
          <div className="empty"><h2>История пуста</h2><p>Видео которые вы смотрели появятся здесь</p></div>
        )}
        {Object.entries(groups).map(([day, items]) => (
          <div key={day} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text2)', marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #1e1e1e' }}>{day}</div>
            {items.map(({ item, ts }) => (
              <div
                key={item.id}
                className="hw-item"
                onClick={() => navigate('/player/' + item.id)}
                role="button"
                tabIndex={0}
              >
                <div className="hw-thumb">
                  <Thumbnail item={item} />
                  <span className="dur">{item.dur || '0:00'}</span>
                </div>
                <div className="hw-info">
                  <div className="hw-title" dangerouslySetInnerHTML={{ __html: hx(item.title) }} />
                  <div className="hw-chan">{hx(item.channel)}</div>
                  <div className="hw-meta">{fmtViews(item.views)} · {timeAgo(ts)}</div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
