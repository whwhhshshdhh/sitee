import { useApp } from '../store/AppContext';
import { VideoCard } from '../components/VideoCard';
import { Thumbnail } from '../components/Thumbnail';
import { hx } from '../utils/helpers';

export function CatalogPage() {
  const { state } = useApp();
  const filter = state.homeFilter || 'trending';
  let items = state.content.filter((x) => x.type !== 'post');
  if (filter === 'trending') {
    items = [...items].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 50);
  }
  const vids = items.filter((x) => x.type === 'video');
  const shrts = items.filter((x) => x.type === 'shorts');

  return (
    <div className="page on" id="catalog-page">
      <div className="chips">
        <button type="button" className={`chip ${filter === 'trending' ? 'on' : ''}`}>Трендовое</button>
        <button type="button" className={`chip ${filter === 'music' ? 'on' : ''}`}>Музыка</button>
        <button type="button" className={`chip ${filter === 'games' ? 'on' : ''}`}>Игры</button>
        <button type="button" className={`chip ${filter === 'news' ? 'on' : ''}`}>Новости</button>
      </div>
      <div id="catalogContent" style={{ padding: 24 }}>
        {!items.length && (
          <div className="empty">
            <h2>Пока нет видео</h2>
            <p>Добавьте контент или выберите другую категорию</p>
          </div>
        )}
        {shrts.length > 0 && (
          <>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 8 }}>Shorts</div>
            <div className="sgrid">
              {shrts.map((v) => (
                <div key={v.id} className="scard" style={{ cursor: 'pointer' }}>
                  <div className="sthumb"><Thumbnail item={v} /><span className="dur" style={{ fontSize: 10 }}>{v.dur || ''}</span></div>
                  <div className="stitle" dangerouslySetInnerHTML={{ __html: hx(v.title) }} />
                </div>
              ))}
            </div>
          </>
        )}
        {vids.length > 0 && (
          <div className="vgrid">
            {vids.map((v) => <VideoCard key={v.id} item={v} />)}
          </div>
        )}
      </div>
    </div>
  );
}
