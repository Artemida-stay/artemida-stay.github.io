(() => {
  'use strict';
  const get = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const nav = get('#navigation');
  const menu = get('.menu');
  const stage = get('.hero-copy');
  const heroScenes = all('.scene');
  const gallery = get('#gallery');
  const showAll = get('#show-all');
  const viewer = get('#lightbox');
  const largePhoto = get('.viewer-photo img');
  const thumbnails = get('.thumbnails');
  const names = { angela: get('#angela-title').textContent, george: get('#george-title').textContent };
  const labels = [
    {
      el: ['ΑΝΑΤΟΛΙΚΗ ΑΤΤΙΚΗ, ΕΛΛΑΔΑ', 'Διαμονή στην', 'Αρτέμιδα',
        'Δύο ανεξάρτητα διαμερίσματα κοντά στη θάλασσα και στο αεροδρόμιο της Αθήνας.', 'Δείτε τα διαμερίσματα'],
      en: ['EAST ATTICA, GREECE', 'Stay in', 'Artemida',
        'Two private apartments near the sea and Athens International Airport.', 'Explore the apartments'],
      target: '#apartments'
    },
    {
      el: ['ΑΡΤΕΜΙΔΑ, ΑΤΤΙΚΗ', 'Angela’s', 'Apartment',
        'Έως 4 άτομα, ένα υπνοδωμάτιο και παιχνίδια για όλη την οικογένεια.', 'Δείτε το διαμέρισμα'],
      en: ['ARTEMIDA, ATTICA', 'Angela’s', 'Apartment',
        'A cosy one-bedroom apartment for up to four guests, with games for the whole family.', 'View apartment'],
      target: '#angela'
    },
    {
      el: ['ΑΡΤΕΜΙΔΑ, ΑΤΤΙΚΗ', 'George', 'Modern Flat',
        'Έως 5 άτομα, δύο υπνοδωμάτια και άνετο σαλόνι για όλη την παρέα.', 'Δείτε το διαμέρισμα'],
      en: ['ARTEMIDA, ATTICA', 'George', 'Modern Flat',
        'Two bedrooms and a spacious living room for up to five guests.', 'View apartment'],
      target: '#george'
    }
  ];
  let lang = 'el';
  let slide = 0;
  let album = 'angela';
  let expanded = false;
  let current = 0;
  let previousFocus;
  const tr = (el, en) => lang === 'el' ? el : en;
  const number = n => String(n).padStart(2, '0');
  const photoURL = (i, small = false) => 'assets/images/' + album + '/' + number(i + 1) + (small ? '-small' : '') + '.jpg';
  const caption = i => photoCaptions[album][i][lang === 'el' ? 0 : 1];

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!get('.topbar').contains(event.target)) setMenu(false);
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Tab' && !event.shiftKey && nav.classList.contains('open')) {
      event.preventDefault();
      nav.querySelector('a').focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1020) setMenu(false);
  });

  // Preserve vertical page scrolling and native pinch-to-zoom on touch screens.
  function enableSwipe(element, move) {
    let origin;
    element.addEventListener('touchstart', event => {
      origin = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    element.addEventListener('touchcancel', () => { origin = null; });
    element.addEventListener('touchend', event => {
      if (!origin || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - origin.clientX;
      const dy = event.changedTouches[0].clientY - origin.clientY;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.65) move(dx < 0 ? 1 : -1);
      origin = null;
    }, { passive: true });
  }

  function showSlide(index, animate = true) {
    slide = (index + labels.length) % labels.length;
    const scene = heroScenes[slide];
    const image = scene.querySelector('img');
    if (!image.getAttribute('src')) image.src = image.dataset.src;
    heroScenes.forEach(item => item.classList.toggle('is-active', item === scene));
    const [where, first, second, description, call] = labels[slide][lang];
    get('#kicker').textContent = where;
    get('h1').lang = slide ? 'en' : lang;
    get('h1 span').textContent = first;
    get('h1 em').textContent = second;
    get('#hero-text').textContent = description;
    get('#explore span').textContent = call;
    get('#explore').href = labels[slide].target;
    get('#slide-number').textContent = number(slide + 1);
    get('.track').style.setProperty('--offset', (100 * slide) + '%');
    if (animate) {
      stage.classList.remove('reveal-copy');
      void stage.offsetHeight;
      stage.classList.add('reveal-copy');
    }
  }
  all('.hero-controls button').forEach((button, i) => button.addEventListener('click', () => showSlide(slide + (i ? 1 : -1))));
  enableSwipe(get('.hero'), step => showSlide(slide + step));
  get('#explore').addEventListener('click', () => {
    if (slide) selectAlbum(slide === 1 ? 'angela' : 'george');
  });

  function photoButton(i, thumbnail) {
    const button = document.createElement('button');
    const img = document.createElement('img');
    button.type = 'button';
    button.setAttribute('aria-label', tr('Φωτογραφία ', 'Photo ') + (i + 1) + ', ' + caption(i));
    img.alt = caption(i);
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = photoURL(i, true);
    button.appendChild(img);
    button.addEventListener('click', () => thumbnail ? showPhoto(i) : openViewer(i));
    return button;
  }
  function drawAlbum() {
    const count = photoCaptions[album].length;
    all('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === album)));
    gallery.classList.toggle('expanded', expanded);
    gallery.textContent = '';
    for (let i = 0; i < (expanded ? count : 5); i++) gallery.appendChild(photoButton(i, false));
    showAll.setAttribute('aria-expanded', String(expanded));
    showAll.querySelector('span').textContent = expanded
      ? tr('Λιγότερες φωτογραφίες', 'Show fewer photos')
      : tr('Δείτε και τις ' + count + ' φωτογραφίες', 'View all ' + count + ' photos');
  }
  function selectAlbum(which) {
    if (which === album) return;
    album = which;
    expanded = false;
    drawAlbum();
  }
  all('.jump-links a').forEach(link => link.addEventListener('click', () => selectAlbum(link.hash.slice(1))));
  all('[data-filter]').forEach(button => button.addEventListener('click', () => selectAlbum(button.dataset.filter)));
  showAll.addEventListener('click', () => {
    expanded = !expanded;
    drawAlbum();
    if (expanded) {
      gallery.children[5].focus({ preventScroll: true });
      gallery.children[5].scrollIntoView({ block: 'center' });
    } else {
      get('#photos').scrollIntoView({ block: 'start' });
    }
  });
  all('[data-gallery]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectAlbum(link.dataset.gallery);
    openViewer(0);
  }));

  function showPhoto(index) {
    const count = photoCaptions[album].length;
    current = (index + count) % count;
    const source = photoURL(current);
    if (largePhoto.getAttribute('src') !== source) {
      largePhoto.classList.add('loading');
      largePhoto.onload = () => largePhoto.classList.remove('loading');
      largePhoto.src = source;
    }
    largePhoto.alt = caption(current);
    get('.caption').textContent = caption(current);
    get('.viewer-index').textContent = (current + 1) + ' / ' + count;
    for (const thumb of thumbnails.children) thumb.removeAttribute('aria-current');
    const active = thumbnails.children[current];
    active.setAttribute('aria-current', 'true');
    thumbnails.scrollLeft = active.offsetLeft - thumbnails.offsetLeft - (thumbnails.clientWidth - active.clientWidth) / 2;
  }
  function openViewer(index) {
    previousFocus = document.activeElement;
    get('#lightbox-title').textContent = names[album];
    thumbnails.textContent = '';
    photoCaptions[album].forEach((_, i) => thumbnails.appendChild(photoButton(i, true)));
    root.classList.add('locked');
    if (typeof viewer.showModal === 'function') viewer.showModal();
    else viewer.setAttribute('open', '');
    get('.dismiss').focus({ preventScroll: true });
    showPhoto(index);
  }
  function closeViewer() {
    if (typeof viewer.close === 'function') viewer.close();
    else viewer.removeAttribute('open');
    root.classList.remove('locked');
    if (previousFocus) previousFocus.focus({ preventScroll: true });
  }
  get('.dismiss').addEventListener('click', closeViewer);
  viewer.addEventListener('cancel', event => { event.preventDefault(); closeViewer(); });
  get('.prev').addEventListener('click', () => showPhoto(current - 1));
  get('.next').addEventListener('click', () => showPhoto(current + 1));
  enableSwipe(get('.viewer-photo'), step => showPhoto(current + step));
  document.addEventListener('keydown', event => {
    if (!viewer.hasAttribute('open')) {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menu.focus();
      }
      return;
    }
    if (event.key === 'Escape') { event.preventDefault(); closeViewer(); }
    else if (event.key === 'ArrowLeft') showPhoto(current - 1);
    else if (event.key === 'ArrowRight') showPhoto(current + 1);
    else if (event.key === 'Home') showPhoto(0);
    else if (event.key === 'End') showPhoto(-1);
    else if (event.key === 'Tab' && typeof viewer.showModal !== 'function') {
      const first = get('.dismiss'), last = thumbnails.lastChild;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  // Greek is present in the HTML, including the direct links, without JavaScript.
  const textNodes = all('[data-en]').map(el => [el, el.textContent, el.dataset.en]);
  const attrs = [['aria-label', 'data-en-label'], ['alt', 'data-en-alt'], ['href', 'data-en-url']];
  const translated = [];
  for (const [attribute, data] of attrs) {
    all('[' + data + ']').forEach(el => translated.push([el, attribute, el.getAttribute(attribute), el.getAttribute(data)]));
  }
  const greekTitle = document.title;
  function setLanguage(next) {
    lang = next === 'en' ? 'en' : 'el';
    root.lang = lang;
    get('#lang').value = lang;
    get('#current-lang').textContent = lang.toUpperCase();
    document.title = tr(greekTitle, 'Artemida Stays | Two apartments in Artemida, Greece');
    textNodes.forEach(([node, el, en]) => { node.textContent = tr(el, en); });
    translated.forEach(([node, attribute, el, en]) => node.setAttribute(attribute, tr(el, en)));
    showSlide(slide, false);
    drawAlbum();
  }
  get('#lang').addEventListener('change', event => {
    setLanguage(event.target.value);
    try { localStorage.setItem('artemida-stays-language', lang); } catch (_) {}
  });
  try { lang = localStorage.getItem('artemida-stays-language') || 'el'; } catch (_) {}
  setLanguage(lang);
  root.classList.add('js');
})();
