import { useState } from 'react';
import { useApp } from '../../store/AppContext';
import { useToast } from '../../store/ToastContext';

export function PlaylistModal({ open, onClose, videoId }) {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [newPlName, setNewPlName] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  if (!open) return null;

  const inWatchLater = state.watchLater.includes(videoId);

  const toggleWatchLater = () => {
    dispatch({ type: 'TOGGLE_WATCH_LATER', payload: videoId });
    toast(inWatchLater ? 'Удалено из «Смотреть позже»' : 'Добавлено в «Смотреть позже»');
    onClose();
  };

  const togglePlaylist = (plIdx) => {
    const pl = state.playlists[plIdx];
    if (!pl) return;
    const has = pl.items.includes(videoId);
    dispatch({ type: 'TOGGLE_PLAYLIST_ITEM', payload: { plIdx, itemId: videoId } });
    toast(has ? `Удалено из «${pl.name}»` : `Добавлено в «${pl.name}»`);
  };

  const createPlaylist = () => {
    const name = newPlName.trim();
    if (!name) {
      toast('Введите название');
      return;
    }
    const item = state.currentItem;
    const pl = {
      id: Date.now(),
      name,
      items: item ? [item.id] : [],
    };
    dispatch({ type: 'ADD_PLAYLIST', payload: pl });
    setNewPlName('');
    setShowCreate(false);
    toast(`Плейлист «${name}» создан!`);
  };

  return (
    <div className="ovl open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: 420, maxWidth: '95vw' }} onClick={(e) => e.stopPropagation()}>
        <div className="mhd">
          <h2>Сохранить видео</h2>
          <button type="button" className="mclose" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        </div>
        <div className="mbody">
          <div className="pl-row" onClick={toggleWatchLater}>
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                border: `2px solid ${inWatchLater ? 'var(--blue)' : '#555'}`,
                background: inWatchLater ? 'var(--blue)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {inWatchLater && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--text2)">
                <path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z" />
              </svg>
              <span style={{ fontSize: 14 }}>Смотреть позже</span>
            </div>
          </div>
          <div style={{ height: 1, background: '#1e1e1e', margin: '8px 0' }} />
          <div id="plUserList">
            {state.playlists.map((pl, i) => {
              const has = pl.items.includes(videoId);
              return (
                <div key={pl.id} className="pl-row" onClick={() => togglePlaylist(i)}>
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 4,
                      border: `2px solid ${has ? 'var(--blue)' : '#555'}`,
                      background: has ? 'var(--blue)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {has && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                      </svg>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14 }}>{pl.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>{pl.items.length} видео</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div id="plCreateWrap" style={{ marginTop: 8 }}>
            {!showCreate ? (
              <button type="button" className="wbtn sec" style={{ width: '100%' }} onClick={() => setShowCreate(true)}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: 6 }}>
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                </svg>
                Создать плейлист
              </button>
            ) : (
              <div style={{ marginTop: 12 }}>
                <input
                  className="fin"
                  placeholder="Название плейлиста"
                  value={newPlName}
                  onChange={(e) => setNewPlName(e.target.value)}
                  style={{ marginBottom: 8 }}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="wbtn sec" style={{ flex: 1 }} onClick={() => { setShowCreate(false); setNewPlName(''); }}>
                    Отмена
                  </button>
                  <button type="button" className="wbtn pri" style={{ flex: 1 }} onClick={createPlaylist}>
                    Создать
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
