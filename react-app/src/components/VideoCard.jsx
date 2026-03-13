import { useNavigate } from 'react-router-dom';
import { Thumbnail } from './Thumbnail';
import { hx, ini, fmtViews, timeAgo } from '../utils/helpers';
import { useApp } from '../store/AppContext';

export function VideoCard({ item }) {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();

  const openVideo = (e) => {
    if (e.target.closest('.vava') || e.target.closest('.vchan')) return;
    navigate(`/player/${item.id}`);
    dispatch({ type: 'SET_CURRENT_ITEM', payload: item });
  };

  const openChannel = (e) => {
    e.stopPropagation();
    dispatch({ type: 'SET_VIEWING_CHANNEL', payload: item.channel });
    navigate('/profile');
  };

  return (
    <div className="vcard" onClick={openVideo}>
      <div className="thumb">
        <Thumbnail item={item} width={40} height={40} />
        <span className="dur">{item.dur || '0:00'}</span>
      </div>
      <div className="vinfo">
        <div
          className="vava"
          style={{ background: item.color, cursor: 'pointer' }}
          onClick={openChannel}
        >
          {ini(item.channel)}
        </div>
        <div className="vmeta">
          <div className="vtitle" dangerouslySetInnerHTML={{ __html: hx(item.title) }} />
          <div className="vchan" style={{ cursor: 'pointer' }} onClick={openChannel} dangerouslySetInnerHTML={{ __html: hx(item.channel) }} />
          <div className="vstats">{fmtViews(item.views)} · {timeAgo(item.date)}</div>
        </div>
      </div>
    </div>
  );
}
