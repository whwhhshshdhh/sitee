import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { useToast } from '../store/ToastContext';
import { ini, timeAgo, hx } from '../utils/helpers';

export function CommentsSection({ itemId, forKids }) {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [text, setText] = useState('');
  const [showBtns, setShowBtns] = useState(false);

  const list = state.comments[itemId] || [];
  const isAuth = !!state.user;

  const addComment = () => {
    if (!state.user) {
      navigate('/auth');
      return;
    }
    const t = text.trim();
    if (!t) return;
    dispatch({
      type: 'ADD_COMMENT',
      payload: {
        itemId,
        comment: {
          user: state.user.username,
          color: state.user.color,
          ini: ini(state.user.displayName || state.user.username),
          text: t,
          date: Date.now(),
          likes: 0,
        },
      },
    });
    setText('');
    setShowBtns(false);
    toast('Комментарий добавлен!');
  };

  const likeComment = (commentIdx) => {
    if (!state.user) {
      navigate('/auth');
      return;
    }
    dispatch({ type: 'TOGGLE_COMMENT_LIKE', payload: { itemId, commentIdx } });
  };

  if (forKids) return null;

  return (
    <div className="csec">
      <div className="csec-hd">{list.length} комментариев</div>
      {isAuth ? (
        <div className="cinput-wrap" id="cinWrap">
          <div
            id="cinAva"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 700,
              color: 'white',
              background: state.user.color,
            }}
          >
            {state.user.avatar ? (
              <img src={state.user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            ) : (
              ini(state.user.displayName || state.user.username)
            )}
          </div>
          <div style={{ flex: 1 }}>
            <input
              className="cinput"
              type="text"
              placeholder="Добавить комментарий..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setShowBtns(true)}
              onKeyDown={(e) => e.key === 'Enter' && addComment()}
            />
            {showBtns && (
              <div className="cinput-btns" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="pabtn" onClick={() => { setShowBtns(false); setText(''); }}>
                  Отмена
                </button>
                <button type="button" className="pabtn" style={{ background: 'var(--blue)', color: 'white' }} onClick={addComment}>
                  Комментировать
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ padding: '8px 0 12px', fontSize: 14, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="pabtn"
            style={{ border: '1.5px solid var(--blue)', color: 'var(--blue)', background: 'transparent' }}
            onClick={() => navigate('/auth')}
          >
            Войти
          </button>
          чтобы оставить комментарий
        </div>
      )}
      <div id="cList">
        {!list.length && (
          <div style={{ color: 'var(--text3)', fontSize: 14, padding: '8px 0 12px' }}>
            Комментариев пока нет. Будьте первым!
          </div>
        )}
        {list.map((c, i) => {
          const likeKey = (state.user?.username || '') + '_' + itemId + '_' + i;
          const hasLiked = !!state.cLiked[likeKey];
          return (
            <div key={i} className="comment">
              <div className="c-ava" style={{ background: c.color || '#555' }}>
                {c.ini || ini(c.user)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="c-name">{hx(c.user)}</span>
                <span className="c-date">{timeAgo(c.date)}</span>
                <div className="c-body" dangerouslySetInnerHTML={{ __html: hx(c.text) }} />
                <div className="c-acts">
                  <button
                    type="button"
                    className={`c-like ${hasLiked ? 'liked' : ''}`}
                    onClick={() => likeComment(i)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
                    </svg>
                    {c.likes || 0}
                  </button>
                  <button type="button" className="c-reply" onClick={() => toast('Ответы — в разработке')}>
                    Ответить
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
