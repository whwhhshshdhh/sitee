import { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { API_BASE } from '../utils/helpers';

function loadPersisted() {
  try {
    const h = localStorage.getItem('st_history');
    const wl = localStorage.getItem('st_watchlater');
    const pl = localStorage.getItem('st_playlists');
    return {
      history: h ? JSON.parse(h) : [],
      watchLater: wl ? JSON.parse(wl) : [],
      playlists: pl ? JSON.parse(pl) : [],
    };
  } catch (e) {
    return { history: [], watchLater: [], playlists: [] };
  }
}

const persisted = loadPersisted();

const initialState = {
  user: null,
  token: null,
  users: [],
  content: [],
  comments: {},
  subscribers: {},
  subscribersList: {},
  subscribed: new Set(),
  viewedThisSession: new Set(),
  liked: new Set(),
  disliked: new Set(),
  cLiked: {},
  currentItem: null,
  viewingChannel: null,
  profTab: 'all',
  homeFilter: 'all',
  history: persisted.history,
  watchLater: persisted.watchLater,
  playlists: persisted.playlists,
  themes: [],
  activeTheme: null,
  settings: { autoplay: true, preview: true, saveHistory: true },
  wiz: {},
};

function setToArray(s) {
  return s instanceof Set ? [...s] : [];
}

function arrayToSet(a) {
  return new Set(Array.isArray(a) ? a : []);
}

function stateToSerializable(state) {
  return {
    ...state,
    subscribed: setToArray(state.subscribed),
    viewedThisSession: setToArray(state.viewedThisSession),
    liked: setToArray(state.liked),
    disliked: setToArray(state.disliked),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token ?? state.token,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        liked: new Set(),
        disliked: new Set(),
        viewedThisSession: new Set(),
        cLiked: {},
      };
    case 'SET_CONTENT':
      return { ...state, content: (action.payload || []).map((x) => ({ ...x, id: String(x.id) })) };
    case 'ADD_CONTENT':
      return {
        ...state,
        content: [...state.content, { ...action.payload, id: String(action.payload.id) }],
      };
    case 'SET_CURRENT_ITEM':
      return { ...state, currentItem: action.payload };
    case 'SET_VIEWING_CHANNEL':
      return { ...state, viewingChannel: action.payload };
    case 'SET_HOME_FILTER':
      return { ...state, homeFilter: action.payload };
    case 'SET_PROF_TAB':
      return { ...state, profTab: action.payload };
    case 'SET_COMMENTS':
      return {
        ...state,
        comments: { ...state.comments, [action.payload.id]: action.payload.list },
      };
    case 'ADD_COMMENT': {
      const cid = action.payload.itemId;
      const list = state.comments[cid] || [];
      return {
        ...state,
        comments: { ...state.comments, [cid]: [action.payload.comment, ...list] },
      };
    }
    case 'TOGGLE_COMMENT_LIKE': {
      const { itemId: cItemId, commentIdx } = action.payload;
      const list = state.comments[cItemId] || [];
      const comment = list[commentIdx];
      if (!comment) return state;
      const key = (state.user?.username || '') + '_' + cItemId + '_' + commentIdx;
      const wasLiked = !!state.cLiked[key];
      const nextCLiked = { ...state.cLiked, [key]: !wasLiked };
      const updatedList = list.map((c, i) =>
        i === commentIdx ? { ...c, likes: Math.max(0, (c.likes || 0) + (wasLiked ? -1 : 1)) } : c
      );
      return {
        ...state,
        cLiked: nextCLiked,
        comments: { ...state.comments, [cItemId]: updatedList },
      };
    }
    case 'SET_SUBSCRIBED':
      return { ...state, subscribed: arrayToSet(action.payload) };
    case 'TOGGLE_SUBSCRIBE':
      const ch = action.payload;
      const next = new Set(state.subscribed);
      if (next.has(ch)) next.delete(ch);
      else next.add(ch);
      return {
        ...state,
        subscribed: next,
        subscribers: {
          ...state.subscribers,
          [ch]: Math.max(0, (state.subscribers[ch] || 1) + (next.has(ch) ? 1 : -1)),
        },
      };
    case 'SET_SUBSCRIBERS':
      return {
        ...state,
        subscribers: { ...state.subscribers, [action.payload.channel]: action.payload.count },
      };
    case 'SET_LIKED':
      return { ...state, liked: arrayToSet(action.payload) };
    case 'TOGGLE_LIKE':
      const itemId = action.payload;
      const nextLiked = new Set(state.liked);
      const item = state.content.find((x) => String(x.id) === String(itemId));
      if (nextLiked.has(itemId)) {
        nextLiked.delete(itemId);
        if (item) item.likes = Math.max(0, (item.likes || 1) - 1);
      } else {
        nextLiked.add(itemId);
        if (item) item.likes = (item.likes || 0) + 1;
      }
      return { ...state, liked: nextLiked };
    case 'ADD_VIEW':
      const vKey = state.user ? `${state.user.username}_${action.payload}` : `anon_${action.payload}`;
      if (state.viewedThisSession.has(vKey)) return state;
      const nextViewed = new Set(state.viewedThisSession);
      nextViewed.add(vKey);
      const contentItem = state.content.find((x) => String(x.id) === String(action.payload));
      if (contentItem) contentItem.views = (contentItem.views || 0) + 1;
      return { ...state, viewedThisSession: nextViewed };
    case 'SET_HISTORY': {
      const next = action.payload;
      try { localStorage.setItem('st_history', JSON.stringify(next)); } catch (e) {}
      return { ...state, history: next };
    }
    case 'ADD_HISTORY': {
      const next = [{ id: action.payload, ts: Date.now() }, ...state.history.filter((h) => h.id !== action.payload)];
      try { localStorage.setItem('st_history', JSON.stringify(next)); } catch (e) {}
      return { ...state, history: next };
    }
    case 'SET_WATCH_LATER': {
      const next = action.payload;
      try { localStorage.setItem('st_watchlater', JSON.stringify(next)); } catch (e) {}
      return { ...state, watchLater: next };
    }
    case 'TOGGLE_WATCH_LATER': {
      const wlId = action.payload;
      const inWL = state.watchLater.includes(wlId);
      const next = inWL ? state.watchLater.filter((x) => x !== wlId) : [wlId, ...state.watchLater];
      try { localStorage.setItem('st_watchlater', JSON.stringify(next)); } catch (e) {}
      return { ...state, watchLater: next };
    }
    case 'SET_PLAYLISTS': {
      const next = action.payload;
      try { localStorage.setItem('st_playlists', JSON.stringify(next)); } catch (e) {}
      return { ...state, playlists: next };
    }
    case 'ADD_PLAYLIST': {
      const next = [...state.playlists, action.payload];
      try { localStorage.setItem('st_playlists', JSON.stringify(next)); } catch (e) {}
      return { ...state, playlists: next };
    }
    case 'TOGGLE_PLAYLIST_ITEM': {
      const { plIdx, itemId } = action.payload;
      const pl = state.playlists[plIdx];
      if (!pl) return state;
      const has = pl.items.includes(itemId);
      const updated = state.playlists.map((p, i) =>
        i === plIdx ? { ...p, items: has ? p.items.filter((x) => x !== itemId) : [itemId, ...p.items] } : p
      );
      try { localStorage.setItem('st_playlists', JSON.stringify(updated)); } catch (e) {}
      return { ...state, playlists: updated };
    }
    case 'SET_WIZ':
      return { ...state, wiz: action.payload };
    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadContent = useCallback(async () => {
    try {
      const res = await fetch(API_BASE + '/content');
      const data = await res.json();
      if (data.ok) dispatch({ type: 'SET_CONTENT', payload: data.content });
    } catch (e) {
      console.warn('loadContent:', e);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('st_token');
    if (!token) {
      loadContent();
      return;
    }
    try {
      const res = await fetch(API_BASE + '/auth/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (data.ok && data.user) {
        dispatch({ type: 'SET_USER', payload: { user: data.user, token } });
        localStorage.setItem('st_token', token);
        localStorage.setItem('st_user', JSON.stringify(data.user));
      } else {
        localStorage.removeItem('st_token');
        localStorage.removeItem('st_user');
      }
    } catch (e) {}
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const setUser = useCallback((user, token) => {
    if (token) {
      try {
        localStorage.setItem('st_token', token);
        localStorage.setItem('st_user', JSON.stringify(user));
      } catch (e) {}
    }
    dispatch({ type: 'SET_USER', payload: { user, token } });
    loadContent();
  }, [loadContent]);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem('st_token');
      localStorage.removeItem('st_user');
    } catch (e) {}
    dispatch({ type: 'LOGOUT' });
  }, []);

  const value = {
    state,
    dispatch,
    setUser,
    logout,
    loadContent,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
