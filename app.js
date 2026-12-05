// >>> Enlace directo al APK del último Release (sube el archivo como "UTPay.apk").
//     Botones y QR se actualizan solos.
const APK_URL = 'https://github.com/NekoCoder-en/UTpay/releases/latest/download/UTPay.apk';

document.querySelectorAll('.js-apk').forEach(a => (a.href = APK_URL));
document.getElementById('anio').textContent = new Date().getFullYear();

/* ---------- Navegación ---------- */
const nav = document.getElementById('nav');
const toggle = document.getElementById('navToggle');
const menu = document.getElementById('menu');

const onScroll = () => nav.classList.toggle('solid', window.scrollY > 30 || menu.classList.contains('open'));
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const setMenu = open => {
  menu.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  onScroll();
};
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); } });

/* ---------- Tecnologías: carrusel infinito ----------
   Cada fila se clona hasta cubrir la pantalla y se desplaza exactamente
   el ancho de un juego de logos, así el bucle no tiene saltos. */
(() => {
  const marquee = document.querySelector('.tec-marquee');
  if (!marquee || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const filas = [...marquee.querySelectorAll('[data-marquee]')];
  const VELOCIDAD = 45; // px por segundo

  const armar = () => {
    filas.forEach(fila => {
      fila.querySelectorAll('.tec-set[aria-hidden]').forEach(c => c.remove());
      const set = fila.querySelector('.tec-set');
      const ancho = set.getBoundingClientRect().width;
      const copias = Math.ceil(window.innerWidth / ancho) + 1;
      for (let i = 0; i < copias; i++) {
        const c = set.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        fila.appendChild(c);
      }
      fila.style.setProperty('--tec-paso', ancho + 'px');
      fila.style.setProperty('--tec-dur', (ancho / VELOCIDAD).toFixed(1) + 's');
      fila.classList.add('is-loop');
    });
  };

  // Se arma cuando las imágenes ya tienen tamaño; se rehace al cambiar el ancho
  const listo = () => (document.fonts ? document.fonts.ready.then(armar) : armar());
  if (document.readyState === 'complete') listo(); else window.addEventListener('load', listo, { once: true });
  let anchoPrevio = window.innerWidth, t;
  window.addEventListener('resize', () => {
    if (window.innerWidth === anchoPrevio) return;
    anchoPrevio = window.innerWidth;
    clearTimeout(t); t = setTimeout(armar, 200);
  });

  // Solo corre mientras está en pantalla
  new IntersectionObserver(([e]) => marquee.classList.toggle('en-vista', e.isIntersecting), { rootMargin: '100px 0px' }).observe(marquee);
})();

/* ---------- QR y animaciones (los scripts usan defer, así que GSAP ya está cargado) ---------- */
(() => {
  if (window.QRCode) {
    new QRCode(document.getElementById('qr'), { text: APK_URL, width: 360, height: 360, colorDark: '#183C34', colorLight: '#ffffff' });
  }

  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || !window.ScrollTrigger || quieto) return;
  gsap.registerPlugin(ScrollTrigger);

  // Hero: entrada escalonada
  gsap.from('[data-hero]', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: .1, delay: .1 });
  gsap.from('#phone', { y: 120, rotate: 6, opacity: 0, duration: 1.3, ease: 'power3.out', delay: .25 });
  gsap.from('.float-card', { scale: .6, opacity: 0, duration: .8, ease: 'back.out(1.7)', stagger: .2, delay: .9 });

  // Contador del saldo
  const saldo = document.getElementById('saldo');
  const cuenta = { v: 0 };
  gsap.to(cuenta, { v: 1250, duration: 1.6, ease: 'power2.out', delay: .7,
    onUpdate: () => (saldo.textContent = '$' + cuenta.v.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })) });

  // Parallax del ciervo y el teléfono
  gsap.to('.hero-deer', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.phone-stage', { y: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Títulos de sección
  gsap.utils.toArray('[data-reveal]').forEach(el => {
    gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  // Tarjetas que suben
  ScrollTrigger.batch('[data-card]', {
    start: 'top 88%',
    onEnter: items => gsap.from(items, { y: 90, opacity: 0, rotate: 2, duration: 1, ease: 'power3.out', stagger: .12 }),
    once: true,
  });

  // Pasos: la línea se dibuja con el scroll
  const vertical = window.matchMedia('(max-width: 760px)').matches;
  gsap.fromTo('#stepsFill', { [vertical ? 'scaleY' : 'scaleX']: 0 }, { [vertical ? 'scaleY' : 'scaleX']: 1, ease: 'none',
    scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 60%', scrub: true } });
  gsap.from('[data-step]', { y: 50, opacity: 0, duration: .9, ease: 'power3.out', stagger: .2,
    scrollTrigger: { trigger: '.steps', start: 'top 80%' } });

  // QR
  gsap.from('.qr-card', { y: 80, rotate: 14, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.download', start: 'top 75%' } });

  // Equipo: suben una tras otra
  gsap.from('[data-member]', { y: 110, opacity: 0, duration: 1.1, ease: 'power4.out', stagger: .12,
    scrollTrigger: { trigger: '.team', start: 'top 85%' } });

  // Pie: la palabra UTPay sube
  gsap.from('.footer-word', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.footer', start: 'top 90%' } });

  // Inclinación 3D de las tarjetas del equipo (solo con mouse)
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-member]').forEach(card => {
      gsap.set(card, { transformPerspective: 900 });
      const rx = gsap.quickTo(card, 'rotateX', { duration: .5, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotateY', { duration: .5, ease: 'power3.out' });
      let caja = null;
      card.addEventListener('mouseenter', () => (caja = card.getBoundingClientRect()));
      card.addEventListener('mousemove', e => {
        if (!caja) caja = card.getBoundingClientRect();
        ry(((e.clientX - caja.left) / caja.width - .5) * 10);
        rx(-((e.clientY - caja.top) / caja.height - .5) * 10);
      });
      card.addEventListener('mouseleave', () => { caja = null; rx(0); ry(0); });
    });
  }
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
