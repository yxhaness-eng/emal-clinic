/* ═══════════════════════════════════════════
   EMAL — интерактив клиники
   ═══════════════════════════════════════════ */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ── Прелоадер ── */
  const preloader = $('#preloader');
  const hidePreloader = () => preloader.classList.add('hide');
  window.addEventListener('load', () => setTimeout(hidePreloader, 400));
  setTimeout(hidePreloader, 1800); // страховка

  /* ── Шапка при скролле + кнопка «наверх» ── */
  const header = $('#header');
  const toTop  = $('#toTop');
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 12);
    toTop.classList.toggle('show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () =>
    scrollTo({ top: 0, behavior: 'smooth' })
  );

  /* ── Мобильное меню ── */
  const burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  $$('.nav__link').forEach(l =>
    l.addEventListener('click', () => document.body.classList.remove('nav-open'))
  );

  /* ── Scroll-reveal с каскадом ── */
  $$('[data-stagger]').forEach(group =>
    $$('.reveal', group).forEach((el, i) => el.style.transitionDelay = `${i * 90}ms`)
  );
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: .14 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ── Активный пункт меню ── */
  const sections = ['services', 'doctors', 'certificates', 'reviews', 'faq', 'location']
    .map(id => document.getElementById(id));
  const navLinks = $$('.nav__link');
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(l =>
          l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => s && navIO.observe(s));

  /* ── Счётчики в герое ── */
  const fmt = n => n.toLocaleString('ru-RU');
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      counterIO.unobserve(e.target);
      const el = e.target;
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const dur = 1700, t0 = performance.now();
      (function tick(now) {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(target * eased)) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => counterIO.observe(el));

  /* ── Лёгкий параллакс фото врача ── */
  const heroPhoto = $('#heroPhoto');
  if (heroPhoto && matchMedia('(pointer: fine)').matches) {
    const hero = $('.hero');
    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      heroPhoto.style.transform = `translate(${x * 10}px, ${y * 10}px)`;
    });
    hero.addEventListener('mouseleave', () => heroPhoto.style.transform = '');
  }

  /* ── Аккордеон (универсальный) ── */
  const accordion = (itemSel, headSel) => {
    $$(itemSel).forEach(item => {
      $(headSel, item).addEventListener('click', () => {
        const wasOpen = item.classList.contains('open');
        $$(itemSel).forEach(i => {
          i.classList.remove('open');
          const b = $(headSel, i);
          if (b) b.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          item.classList.add('open');
          $(headSel, item).setAttribute('aria-expanded', 'true');
        }
      });
    });
  };
  accordion('.srv', '.srv__head');
  accordion('.faq-item', '.faq-item__q');

  /* ── Слайдер врачей ── */
  const docTrack = $('#doctorsTrack');
  const docStep = () => ($('.doc-card', docTrack)?.offsetWidth || 300) + 26;
  $('#docNext').addEventListener('click', () =>
    docTrack.scrollBy({ left: docStep(), behavior: 'smooth' }));
  $('#docPrev').addEventListener('click', () =>
    docTrack.scrollBy({ left: -docStep(), behavior: 'smooth' }));

  /* ── Слайдер отзывов ── */
  const revTrack = $('#reviewsTrack');
  const revSlides = $$('.review', revTrack);
  const dotsBox = $('#reviewsDots');
  let revIndex = 0, revTimer;

  revSlides.forEach((_, i) => {
    const d = document.createElement('button');
    d.setAttribute('aria-label', `Отзыв ${i + 1}`);
    d.addEventListener('click', () => revGo(i, true));
    dotsBox.appendChild(d);
  });
  const dots = $$('button', dotsBox);

  function revGo(i, manual) {
    revIndex = (i + revSlides.length) % revSlides.length;
    revTrack.style.transform = `translateX(-${revIndex * 100}%)`;
    dots.forEach((d, k) => d.classList.toggle('active', k === revIndex));
    if (manual) revRestart();
  }
  function revRestart() {
    clearInterval(revTimer);
    revTimer = setInterval(() => revGo(revIndex + 1), 6000);
  }
  $('#revNext').addEventListener('click', () => revGo(revIndex + 1, true));
  $('#revPrev').addEventListener('click', () => revGo(revIndex - 1, true));

  const revSlider = $('#reviewsSlider');
  revSlider.addEventListener('mouseenter', () => clearInterval(revTimer));
  revSlider.addEventListener('mouseleave', revRestart);

  // Свайп на сенсорных
  let touchX = null;
  revSlider.addEventListener('touchstart', e => touchX = e.touches[0].clientX, { passive: true });
  revSlider.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) revGo(revIndex + (dx < 0 ? 1 : -1), true);
    touchX = null;
  }, { passive: true });

  revGo(0);
  revRestart();

  /* ── Модалка записи ── */
  const modal = $('#modal');
  const formWrap = $('#modalFormWrap');
  const success = $('#modalSuccess');
  const bookForm = $('#bookForm');
  let lastFocused = null;

  const openModal = () => {
    lastFocused = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#fName')?.focus(), 350);
  };
  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocused?.focus();
    // сброс к форме после закрытия
    setTimeout(() => {
      formWrap.hidden = false;
      success.hidden = true;
    }, 400);
  };

  $$('.js-open-modal').forEach(b => b.addEventListener('click', openModal));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // Мин. дата — сегодня
  const dateInput = $('#fDate');
  dateInput.min = new Date().toISOString().split('T')[0];

  // Маска телефона
  const phoneInput = $('#fPhone');
  phoneInput.addEventListener('input', () => {
    let d = phoneInput.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    let out = '+7';
    if (d.length > 1)  out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ') ' + d.slice(4, 7);
    if (d.length >= 7) out += '-' + d.slice(7, 9);
    if (d.length >= 9) out += '-' + d.slice(9, 11);
    phoneInput.value = d.length > 1 ? out : (d ? '+7' : '');
  });

  // Отправка формы
  bookForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    const name = $('#fName'), phone = $('#fPhone'), agree = $('#fAgree');

    [name, phone].forEach(f => f.classList.remove('error'));

    if (name.value.trim().length < 2) { name.classList.add('error'); valid = false; }
    if (phone.value.replace(/\D/g, '').length < 11) { phone.classList.add('error'); valid = false; }
    if (!agree.checked) { agree.focus(); valid = false; }
    if (!valid) return;

    // Здесь можно подключить реальный бэкенд / CRM
    console.log('Заявка:', Object.fromEntries(new FormData(bookForm)));

    formWrap.hidden = true;
    success.hidden = false;
    bookForm.reset();
  });

  /* ── Год в подвале ── */
  $('#year').textContent = new Date().getFullYear();
})();