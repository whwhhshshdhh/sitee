import { hx } from '../utils/helpers';

export function Thumbnail({ item, width, height }) {
  const w = width || 40;
  if (item?.thumbnail) {
    return (
      <div className="thumb-inner">
        <img src={item.thumbnail} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
    );
  }
  const color = item?.color || '#555';
  return (
    <div className="thumb-inner">
      <div className="thumb-empty" style={{ background: `linear-gradient(135deg,${color}18,${color}40)` }}>
        <svg width={w} height={w} viewBox="0 0 24 24" fill={`${color}99`}>
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>
    </div>
  );
}
