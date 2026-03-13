import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { useToast } from '../store/ToastContext';
import { Thumbnail } from '../components/Thumbnail';
import { hx, fmtViews, timeAgo } from '../utils/helpers';

export function WatchLaterPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const watchLater = state.watchLater || [];
  const items = watchLater.map((id) => state.content.find((x) => String(x.id) === String(id))).filter(Boolean);

  const clearList = () => {
    dispatch({ type: 'SET_WATCH_LATER', payload: [] });
    toast('Список очищен');
  };

  return (
    <div className="page on" id="watchlater-page">
      <div style={{ padding: '28px 28px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Смотреть позже</h2>
        <button type="button" className="wbtn sec" style={{ fontSize: 13, padding: '8px 16px' }} onClick={clearList}>
          Очистить список
        </button>
      </div>
      <div style={{ padding: '16px 24px' }}>
        {!items.length && (
          <div className="empty"><h2>Список пуст</h2><p>Нажмите «Сохранить» на любом видео чтобы добавить</p></div>
        )}
        {items.length > 0 && (
          <>
            <div style={{ marginBottom: 8, fontSize: 13, color: 'var(--text3)' }}>{items.length} видео</div>
            {items.map((item) => (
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
                  <div className="hw-meta">{fmtViews(item.views)}</div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
