// Reproductor de la sección Music.
// Cada tema usa el reproductor oficial de SoundCloud, oculto, y se maneja con los controles de la web.
// Si el navegador no deja arrancar el audio desde afuera (pasa en algunos iPhone),
// se muestra el reproductor de SoundCloud debajo del tema para tocar play ahí.

type Widget = {
  bind: (ev: string, cb: (e?: any) => void) => void;
  play: () => void;
  pause: () => void;
  seekTo: (ms: number) => void;
  getDuration: (cb: (ms: number) => void) => void;
  getPosition: (cb: (ms: number) => void) => void;
};
declare global {
  interface Window {
    SC?: { Widget: ((el: HTMLIFrameElement) => Widget) & { Events: Record<string, string> } };
  }
}

const API = 'https://w.soundcloud.com/player/api.js';

type Track = {
  el: HTMLElement;
  url: string;
  widget?: Widget;
  ready: boolean;
  playing: boolean;
  wantPlay: boolean;
  duration: number;
  fallbackTimer?: number;
};

const items = Array.from(document.querySelectorAll<HTMLElement>('[data-mix]'));
const tracks: Track[] = items.map((el) => ({
  el,
  url: el.dataset.sc || '',
  ready: false,
  playing: false,
  wantPlay: false,
  duration: 0,
}));

let apiPromise: Promise<void> | null = null;
const loadApi = () =>
  (apiPromise ??= new Promise<void>((resolve, reject) => {
    if (window.SC?.Widget) return resolve();
    const s = document.createElement('script');
    s.src = API;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('No se pudo cargar SoundCloud'));
    document.head.append(s);
  }));

const fmt = (ms: number) => {
  if (!ms || !isFinite(ms)) return '0:00';
  const t = Math.floor(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

const q = <T extends Element>(t: Track, sel: string) => t.el.querySelector<T>(sel)!;

function setProgress(t: Track, ms: number) {
  const p = t.duration ? Math.min(100, (ms / t.duration) * 100) : 0;
  const wrap = q<HTMLElement>(t, '[data-seek]');
  wrap.style.setProperty('--p', `${p}%`);
  wrap.setAttribute('aria-valuenow', String(Math.round(p)));
  wrap.setAttribute('aria-valuetext', `${fmt(ms)} de ${fmt(t.duration)}`);
  q<HTMLElement>(t, '[data-cur]').textContent = fmt(ms);
}

function setPlaying(t: Track, on: boolean) {
  t.playing = on;
  t.el.classList.toggle('is-playing', on);
  const title = q<HTMLElement>(t, '.mix-title').textContent || '';
  const btn = q<HTMLButtonElement>(t, '[data-play]');
  btn.setAttribute('aria-label', `${on ? 'Pausar' : 'Escuchar'} ${title}`);
  q<HTMLElement>(t, '[data-play-label]').textContent = on ? 'Pausa' : 'Escuchar';
}

function showFallback(t: Track) {
  q<HTMLElement>(t, '[data-embed]').classList.add('is-visible');
}

function createWidget(t: Track) {
  if (t.widget || !window.SC) return;
  const iframe = document.createElement('iframe');
  const params = new URLSearchParams({
    url: t.url,
    auto_play: 'false',
    visual: 'false',
    show_artwork: 'true',
    show_comments: 'false',
    show_user: 'true',
    show_reposts: 'false',
    show_teaser: 'false',
    buying: 'false',
    sharing: 'false',
    download: 'false',
    color: '#d63af9',
  });
  iframe.src = `https://w.soundcloud.com/player/?${params}`;
  iframe.allow = 'autoplay';
  iframe.title = `Reproductor de SoundCloud: ${q<HTMLElement>(t, '.mix-title').textContent}`;
  iframe.loading = 'eager';
  q<HTMLElement>(t, '[data-embed]').append(iframe);

  const w = window.SC.Widget(iframe);
  const E = window.SC.Widget.Events;
  t.widget = w;
  w.bind(E.READY, () => {
    t.ready = true;
    w.getDuration((d) => {
      t.duration = d;
      q<HTMLElement>(t, '[data-dur]').textContent = fmt(d);
    });
    if (t.wantPlay) w.play();
  });
  w.bind(E.PLAY, () => {
    window.clearTimeout(t.fallbackTimer);
    tracks.forEach((o) => o !== t && o.playing && o.widget?.pause());
    if (!t.duration) w.getDuration((d) => {
      t.duration = d;
      q<HTMLElement>(t, '[data-dur]').textContent = fmt(d);
    });
    setPlaying(t, true);
  });
  w.bind(E.PAUSE, () => setPlaying(t, false));
  w.bind(E.FINISH, () => {
    setPlaying(t, false);
    setProgress(t, 0);
  });
  w.bind(E.PLAY_PROGRESS, (e) => setProgress(t, e?.currentPosition ?? 0));
}

async function ensureWidgets() {
  try {
    await loadApi();
    tracks.forEach(createWidget);
  } catch {
    // Sin SoundCloud: los links "SoundCloud" siguen funcionando
  }
}

async function play(t: Track) {
  t.wantPlay = true;
  await ensureWidgets();
  // SoundCloud no cargó (bloqueador, sin conexión): abrimos el tema en SoundCloud
  if (!t.widget) {
    window.open(t.url, '_blank', 'noopener');
    return;
  }
  if (t.ready) t.widget.play();
  // Si en 2,5 s no arrancó, el navegador lo bloqueó: mostramos el reproductor de SoundCloud
  window.clearTimeout(t.fallbackTimer);
  t.fallbackTimer = window.setTimeout(() => {
    if (!t.playing) showFallback(t);
  }, 2500);
}

function pause(t: Track) {
  t.wantPlay = false;
  t.widget?.pause();
}

if (tracks.length) {
  // Cargar los reproductores cuando la sección se acerca, así el play es instantáneo
  const music = document.getElementById('music');
  if (music && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          ensureWidgets();
        }
      },
      { rootMargin: '800px 0px' },
    );
    io.observe(music);
  }

  tracks.forEach((t) => {
    q<HTMLButtonElement>(t, '[data-play]').addEventListener('click', () => (t.playing ? pause(t) : play(t)));

    const wrap = q<HTMLElement>(t, '[data-seek]');
    const seekTo = (ratio: number) => {
      const go = () => {
        if (!t.widget || !t.duration) return;
        const ms = Math.max(0, Math.min(1, ratio)) * t.duration;
        t.widget.seekTo(ms);
        setProgress(t, ms);
        if (!t.playing) play(t);
      };
      if (t.ready) go();
      else play(t).then(() => window.setTimeout(go, 400));
    };
    wrap.addEventListener('click', (e) => {
      const r = wrap.getBoundingClientRect();
      seekTo((e.clientX - r.left) / r.width);
    });
    wrap.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || !t.widget || !t.duration) return;
      e.preventDefault();
      if (e.key === 'Home') return seekTo(0);
      if (e.key === 'End') return seekTo(0.999);
      t.widget.getPosition((pos) => seekTo((pos + (e.key === 'ArrowRight' ? 5000 : -5000)) / t.duration));
    });
  });
}

export {};
