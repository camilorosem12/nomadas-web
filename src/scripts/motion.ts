import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const motionOK = document.documentElement.classList.contains('motion');
const EASE = 'expo.out';
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) =>
  Array.from(r.querySelectorAll<T>(s));

/* ---------- Reloj de Buenos Aires (header) ---------- */
const clock = $('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Argentina/Buenos_Aires',
  });
  const tick = () => (clock.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 15000);
}

/* ---------- Header ---------- */
const hdr = $('[data-hdr]');
const hero = $('[data-hero]');
if (hdr && hero) {
  ScrollTrigger.create({
    trigger: hero,
    start: 'bottom 72px',
    onEnter: () => hdr.classList.add('is-solid'),
    onLeaveBack: () => hdr.classList.remove('is-solid'),
  });
}

// Link activo según la sección visible
$$<HTMLAnchorElement>('.hdr-nav a').forEach((a) => {
  const target = $(a.getAttribute('href') || '');
  if (!target) return;
  ScrollTrigger.create({
    trigger: target,
    start: 'top 50%',
    end: 'bottom 50%',
    onToggle: (self) => a.classList.toggle('is-active', self.isActive),
  });
});

/* ---------- Menú móvil ---------- */
const menuBtn = $<HTMLButtonElement>('[data-menu-btn]');
const menu = $('[data-menu]');
if (menuBtn && menu) {
  const label = menuBtn.querySelector('span')!;
  const links = $$('[data-menu-link]', menu);
  const setOpen = (open: boolean) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Cerrar' : 'Menú';
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      menu.hidden = false;
      if (motionOK) {
        gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: EASE });
        gsap.fromTo(links, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: EASE, stagger: 0.05, delay: 0.1 });
      }
    } else if (motionOK) {
      gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.5, ease: 'expo.in', onComplete: () => (menu.hidden = true) });
    } else {
      menu.hidden = true;
    }
  };
  menuBtn.addEventListener('click', () => setOpen(menuBtn.getAttribute('aria-expanded') !== 'true'));
  links.forEach((l) => l.addEventListener('click', () => setOpen(false)));
  addEventListener('keydown', (e) => e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true' && setOpen(false));
}

if (motionOK) {
  /* ---------- Hero: el logo se arma fragmento por fragmento ---------- */
  const frags = $$<SVGPathElement>('[data-frag]');
  const heroImg = $('[data-hero-media] img');
  const heroMeta = $$('[data-hero-meta]');
  const n = (el: Element, k: string) => parseFloat((el as HTMLElement).dataset[k] || '0');

  const intro = gsap.timeline({ defaults: { ease: EASE } });
  if (heroImg) intro.fromTo(heroImg, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 2.4 }, 0);
  intro.fromTo(
    frags,
    {
      opacity: 0,
      x: (_, el) => n(el, 'dx') * 160 + n(el, 'r') * 60,
      y: (_, el) => n(el, 's') * 90,
      rotation: (_, el) => n(el, 'r') * 28,
    },
    {
      opacity: 1,
      x: 0,
      y: 0,
      rotation: 0,
      duration: 1.6,
      stagger: { each: 0.018, from: 'center' },
    },
    0.25,
  );
  intro.fromTo(heroMeta, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 1.1);

  // Al bajar, el logo se fractura y la foto se apaga
  intro.eventCallback('onComplete', () => {
    const shatter = gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 },
    });
    shatter.to(
      frags,
      {
        x: (_, el) => n(el, 'dx') * 120,
        y: (_, el) => n(el, 's') * 70 - 30,
        rotation: (_, el) => n(el, 'r') * 14,
        ease: 'none',
      },
      0,
    );
    if (heroImg) shatter.to(heroImg, { scale: 1.08, opacity: 0.35, ease: 'none' }, 0);
  });

  /* ---------- Marquee: velocidad atada al scroll ---------- */
  const track = $('[data-marquee-track]');
  if (track) {
    const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    let dir = 1;
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (self.direction !== dir) dir = self.direction;
        gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 400, 5)), duration: 0.3, overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.3, overwrite: false });
      },
    });
  }

  /* ---------- Recorrido: una noche entera en un scroll horizontal ---------- */
  const rec = $('[data-recorrido]');
  const recTrack = $('[data-recorrido-track]');
  const recClock = $('[data-recorrido-clock]');
  const recBar = $('[data-recorrido-bar]');
  const tints = ['#E8A15A', '#D63AF9', '#EDEAE4'];
  const pad = (v: number) => String(v).padStart(2, '0');
  // 19:40 → 05:30 del día siguiente
  const T0 = 19 * 60 + 40;
  const T1 = 29 * 60 + 30;
  const setClock = (p: number) => {
    if (!recClock) return;
    const m = Math.round(T0 + (T1 - T0) * p);
    recClock.textContent = `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
    recClock.style.color = tints[Math.min(2, Math.floor(p * 2.999))];
  };

  ScrollTrigger.matchMedia({
    '(min-width: 901px)': () => {
      if (!rec || !recTrack) return;
      const dist = () => recTrack.scrollWidth - recTrack.clientWidth + 48;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rec,
          pin: '[data-recorrido-pin]',
          start: 'top top',
          end: () => `+=${dist() * 1.2}`,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => setClock(self.progress),
        },
      });
      tl.to(recTrack, { x: () => -dist(), ease: 'none' }, 0);
      if (recBar) tl.fromTo(recBar, { scaleX: 0.02 }, { scaleX: 1, ease: 'none' }, 0);
      $$('[data-stop] .stop-img img').forEach((img) => {
        gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: rec, start: 'top top', end: () => `+=${dist() * 1.2}`, scrub: true } });
      });
    },
    '(max-width: 900px)': () => {
      if (!rec) return;
      ScrollTrigger.create({ trigger: rec, start: 'top 60%', end: 'bottom 60%', onUpdate: (s) => setClock(s.progress) });
      if (recBar) gsap.fromTo(recBar, { scaleX: 0.02 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: rec, start: 'top 60%', end: 'bottom 60%', scrub: true } });
    },
  });

  /* ---------- Títulos: suben desde una máscara ---------- */
  $$('[data-reveal-line]').forEach((el) => {
    gsap.from(el, { yPercent: 105, duration: 1.2, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* ---------- Bloques: aparecen al entrar ---------- */
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, { opacity: 0, y: 32, duration: 1, ease: EASE, scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  /* ---------- Imágenes: se abren como una persiana ---------- */
  $$('[data-clip]').forEach((el) => {
    const img = el.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } });
    tl.fromTo(el, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: EASE });
    if (img) tl.from(img, { scale: 1.25, duration: 1.8, ease: EASE, clearProps: 'scale' }, 0);
  });

  // Foto de bio con movimiento lento dentro del marco
  const bioImg = $('[data-bio-img]');
  if (bioImg) {
    gsap.fromTo(bioImg, { yPercent: -6 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '#bio', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------- Tour: filas en cascada + foto que sigue al cursor ---------- */
  const rows = $$('[data-tour-row]');
  gsap.from(rows, {
    opacity: 0,
    y: 24,
    duration: 0.9,
    ease: EASE,
    stagger: 0.07,
    scrollTrigger: { trigger: '[data-tour]', start: 'top 80%' },
  });

  const follow = $('[data-tour-follow]');
  const followImg = follow?.querySelector('img');
  if (follow && followImg && matchMedia('(hover: hover) and (min-width: 1101px)').matches) {
    const xTo = gsap.quickTo(follow, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(follow, 'y', { duration: 0.6, ease: 'power3.out' });
    const rTo = gsap.quickTo(follow, 'rotation', { duration: 0.8, ease: 'power3.out' });
    let lastX = 0;
    addEventListener('mousemove', (e) => {
      xTo(e.clientX + 32);
      yTo(e.clientY - 160);
      rTo(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.4));
      lastX = e.clientX;
    });
    rows.forEach((row) => {
      row.addEventListener('mouseenter', () => {
        const src = row.dataset.img;
        if (src && followImg.getAttribute('src') !== src) followImg.src = src;
        gsap.to(follow, { opacity: 1, scale: 1, duration: 0.5, ease: EASE });
      });
      row.addEventListener('mouseleave', () => gsap.to(follow, { opacity: 0, scale: 0.92, duration: 0.4, ease: EASE }));
    });
  }

  // Recalcular cuando cargan las fuentes e imágenes
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
} else {
  // Sin motion: mostrar todo tal cual
  $$('[data-frag], [data-hero-meta], [data-hero-media] img').forEach((el) => ((el as HTMLElement).style.opacity = '1'));
}
