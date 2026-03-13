import { useState, useRef } from 'react';
import { useApp } from '../../store/AppContext';
import { useToast } from '../../store/ToastContext';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../utils/helpers';

const TYPES = [
  { id: 'video', label: 'Видео', desc: 'Полноценный ролик любой длины', icon: 'M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z' },
  { id: 'shorts', label: 'Shorts', desc: 'Вертикальное видео до 60 сек', icon: 'M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z' },
  { id: 'post', label: 'Пост', desc: 'Текст, мысли, новости', icon: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-1 9H5v-2h14v2zm0-4H5V7h14v2z' },
];

export function CreateModal({ open, onClose }) {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [step, setStep] = useState(1);
  const [type, setType] = useState(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [textBody, setTextBody] = useState('');
  const [postPhoto, setPostPhoto] = useState(null);
  const [file, setFile] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [forKids, setForKids] = useState(false);
  const [uploading, setUploading] = useState(false);

  const reset = () => {
    setStep(1);
    setType(null);
    setTitle('');
    setDesc('');
    setTextBody('');
    setPostPhoto(null);
    setFile(null);
    setFileUrl(null);
    setForKids(false);
    setUploading(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setFileUrl(URL.createObjectURL(f));
    e.target.value = '';
  };

  const publishPost = async () => {
    const t = title.trim() || textBody.trim().slice(0, 60);
    const b = textBody.trim();
    if (!t && !b) {
      toast('Добавьте заголовок или текст');
      return;
    }
    const u = state.user;
    const newItem = {
      id: String(Date.now() + Math.floor(Math.random() * 1000)),
      type: 'post',
      title: t || b.slice(0, 60),
      desc: '',
      textContent: b,
      channel: u.username,
      color: u.color,
      fileUrl: null,
      thumbnail: postPhoto || null,
      views: 0,
      likes: 0,
      forKids: false,
      date: Date.now(),
      dur: '',
    };
    if (state.token) {
      try {
        const res = await fetch(API_BASE + '/content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: state.token,
            item: { type: 'post', title: newItem.title, desc: '', textContent: b, thumbnail: postPhoto, forKids: false },
          }),
        });
        const data = await res.json();
        if (data.ok && data.item) {
          dispatch({ type: 'ADD_CONTENT', payload: { ...data.item, id: String(data.item.id) } });
        } else {
          dispatch({ type: 'ADD_CONTENT', payload: newItem });
        }
      } catch (e) {
        dispatch({ type: 'ADD_CONTENT', payload: newItem });
      }
    } else {
      dispatch({ type: 'ADD_CONTENT', payload: newItem });
    }
    toast('Пост опубликован!');
    handleClose();
    navigate('/');
  };

  const publishVideo = async () => {
    const t = title.trim();
    if (!t) {
      toast('Добавьте название');
      return;
    }
    const u = state.user;
    let finalFileUrl = fileUrl;
    let thumbnail = null;

    if (file && state.token) {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'presset');
      formData.append('resource_type', 'video');
      try {
        const res = await fetch('https://api.cloudinary.com/v1_1/df3cpdp8h/video/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (data.secure_url) {
          finalFileUrl = data.secure_url;
          thumbnail = data.secure_url.replace('/video/upload/', '/video/upload/so_0,w_640,h_360,c_fill,f_jpg/').replace(/\.[^.]+$/, '.jpg');
        }
      } catch (e) {
        toast('Ошибка загрузки на Cloudinary');
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    const newItem = {
      id: String(Date.now() + Math.floor(Math.random() * 1000)),
      type: type || 'video',
      title: t,
      desc: desc.trim(),
      textContent: '',
      channel: u.username,
      color: u.color,
      fileUrl: finalFileUrl,
      thumbnail,
      views: 0,
      likes: 0,
      forKids,
      date: Date.now(),
      dur: '',
    };
    if (state.token && finalFileUrl) {
      try {
        const res = await fetch(API_BASE + '/content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: state.token,
            item: { type: type || 'video', title: t, desc: desc.trim(), fileUrl: finalFileUrl, thumbnail, forKids },
          }),
        });
        const data = await res.json();
        if (data.ok && data.item) {
          dispatch({ type: 'ADD_CONTENT', payload: { ...data.item, id: String(data.item.id) } });
        } else {
          dispatch({ type: 'ADD_CONTENT', payload: newItem });
        }
      } catch (e) {
        dispatch({ type: 'ADD_CONTENT', payload: newItem });
      }
    } else {
      dispatch({ type: 'ADD_CONTENT', payload: newItem });
    }
    toast(type === 'shorts' ? 'Shorts опубликован!' : 'Видео опубликовано!');
    handleClose();
    navigate('/');
  };

  if (!open) return null;

  const step1 = (
    <>
      <div className="ctypes">
        {TYPES.map((t) => (
          <div
            key={t.id}
            className={`ctype ${type === t.id ? 'on' : ''}`}
            onClick={() => setType(t.id)}
          >
            <div className="ctype-ico" style={{ background: t.id === 'video' ? '#ff000022' : t.id === 'shorts' ? '#ff990022' : '#3ea6ff22' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill={t.id === 'video' ? 'var(--red)' : t.id === 'shorts' ? '#ff9900' : 'var(--blue)'}>
                <path d={t.icon} />
              </svg>
            </div>
            <div className="ctype-name">{t.label}</div>
            <div className="ctype-desc">{t.desc}</div>
          </div>
        ))}
      </div>
      <div className="wbtns">
        <button type="button" className="wbtn sec" onClick={handleClose}>Отмена</button>
        <button type="button" className="wbtn pri" onClick={() => type && setStep(2)} disabled={!type}>
          Далее
        </button>
      </div>
    </>
  );

  const step2Post = (
    <>
      <label className="flbl">Заголовок</label>
      <input className="fin" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Заголовок поста..." />
      <label className="flbl">Текст</label>
      <textarea className="fin" rows={6} value={textBody} onChange={(e) => setTextBody(e.target.value)} placeholder="Что хотите рассказать?" />
      <label className="flbl" style={{ marginTop: 4 }}>Фото <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(по желанию)</span></label>
      <div
        className="uzn"
        style={{ marginBottom: 4, cursor: 'pointer', borderColor: postPhoto ? 'var(--blue)' : undefined }}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              const r = new FileReader();
              r.onload = (ev) => setPostPhoto(ev.target?.result);
              r.readAsDataURL(f);
            }
            e.target.value = '';
          }}
        />
        {postPhoto ? (
          <>
            <img src={postPhoto} alt="" style={{ width: 72, height: 56, objectFit: 'cover', borderRadius: 8 }} />
            <span>Фото добавлено. Нажмите чтобы изменить</span>
            <button type="button" className="pabtn" style={{ flexShrink: 0 }} onClick={(e) => { e.stopPropagation(); setPostPhoto(null); }}>✕ Убрать</button>
          </>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#666"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" /></svg>
            <p>Добавить фото</p>
            <span>JPG, PNG, WebP</span>
          </>
        )}
      </div>
      <div className="wbtns">
        <button type="button" className="wbtn sec" onClick={() => setStep(1)}>Назад</button>
        <button type="button" className="wbtn pub" onClick={publishPost}>
          Опубликовать
        </button>
      </div>
    </>
  );

  const step2Video = (
    <>
      <div className="sbar">
        <div className="sdot done" /><div className="sdot cur" /><span className="slbl">Файл и детали</span>
      </div>
      <div
        className="uzn"
        style={{ cursor: 'pointer' }}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        {file ? (
          <>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="#4caf50"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" /></svg>
            <p style={{ color: '#4caf50' }}>{file.name}</p>
            <span>{(file.size / 1024 / 1024).toFixed(1)} МБ</span>
          </>
        ) : (
          <>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="#555"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" /></svg>
            <p>Перетащите {type === 'shorts' ? 'вертикальное ' : ''}видео сюда или нажмите</p>
            <span>MP4, MOV, WebM</span>
          </>
        )}
      </div>
      <label className="flbl">Название *</label>
      <input className="fin" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Введите название..." maxLength={120} />
      <label className="flbl">Описание</label>
      <textarea className="fin" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Расскажите о видео..." />
      <div className="trow">
        <div className="trow-info"><strong>Для детей</strong><p>Отключает комментарии</p></div>
        <label className="toggle">
          <input type="checkbox" checked={forKids} onChange={(e) => setForKids(e.target.checked)} />
          <span className="ts" />
        </label>
      </div>
      <div className="wbtns">
        <button type="button" className="wbtn sec" onClick={() => setStep(1)}>Назад</button>
        <button type="button" className="wbtn pub" onClick={publishVideo} disabled={uploading}>
          {uploading ? 'Загрузка...' : 'Опубликовать'}
        </button>
      </div>
    </>
  );

  const body = step === 1
    ? step1
    : type === 'post'
      ? step2Post
      : step2Video;

  return (
    <div className="ovl open" onClick={(e) => e.target === e.currentTarget && handleClose()}>
      <div className="modal" style={{ width: 640, maxWidth: '96vw' }} onClick={(e) => e.stopPropagation()}>
        <div className="mhd">
          <h2>
            {step === 1 ? 'Создать контент' : type === 'post' ? 'Новый пост' : type === 'shorts' ? 'Shorts' : 'Видео'}
          </h2>
          <button type="button" className="mclose" onClick={handleClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" /></svg>
          </button>
        </div>
        <div className="mbody" id="wBody">
          {body}
        </div>
      </div>
    </div>
  );
}
