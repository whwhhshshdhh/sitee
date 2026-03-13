import { useApp } from '../store/AppContext';

export function SettingsPage() {
  const { state, dispatch } = useApp();

  return (
    <div className="page on" id="settings-page">
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '28px 24px' }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Настройки</h2>
        <div className="sset-section">
          <div className="sset-title">Оформление</div>
          <div style={{ fontSize: 13, color: 'var(--text3)' }}>Темы и мастерская — в разработке</div>
        </div>
        <div className="sset-section">
          <div className="sset-title">Автовоспроизведение</div>
          <div className="sset-row">
            <div>
              <div style={{ fontSize: 14 }}>Следующее видео</div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Автоматически воспроизводить похожие видео</div>
            </div>
            <div
              className={`tog ${state.settings?.autoplay ? 'on' : ''}`}
              onClick={() => dispatch({ type: 'SET_SETTINGS', payload: { autoplay: !state.settings?.autoplay } })}
              role="button"
              tabIndex={0}
            >
              <div className="tog-thumb" style={{ left: state.settings?.autoplay ? 18 : 2 }} />
            </div>
          </div>
        </div>
        <div className="sset-section">
          <div className="sset-title">Конфиденциальность</div>
          <div className="sset-row">
            <div style={{ fontSize: 14 }}>Сохранять историю просмотров</div>
            <div
              className={`tog ${state.settings?.saveHistory ? 'on' : ''}`}
              onClick={() => dispatch({ type: 'SET_SETTINGS', payload: { saveHistory: !state.settings?.saveHistory } })}
              role="button"
              tabIndex={0}
            >
              <div className="tog-thumb" style={{ left: state.settings?.saveHistory ? 18 : 2 }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
