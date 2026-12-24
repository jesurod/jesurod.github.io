// One work (or the about section) is open below the surface at a time, driven by the URL hash.
{
  const links = [...document.querySelectorAll('.berg, .scene a')];
  const articles = [...document.querySelectorAll('.deep article')];
  const scene = document.querySelector('.scene');
  const list = scene.querySelector('ul');
  const rope = document.querySelector('.rope');

  // Links shared from the previous version of the site
  const OLD_PREFIX = '#proyecto/';
  const OLD_IDS = {
    'olist-growth-engine': 'olist',
    'portfolio-optimization-metaheuristics': 'carteras',
    'np-completitud-p3-particion': 'particion',
    'mpa-metaheuristics-framework': 'mpa',
  };

  let current;
  const linkTo = id => links.find(a => a.hash === '#' + id);

  // Hang the rope from the open object. The iceberg has no rope.
  const placeRope = () => {
    const object = linkTo(current).querySelector('.obj');
    rope.hidden = !object;
    if (!object) return;
    const box = object.getBoundingClientRect();
    const top = Math.min(box.bottom - rope.parentNode.getBoundingClientRect().top, 0);
    rope.style.left = box.left + box.width / 2 + 'px';
    rope.style.top = top + 'px';
    rope.style.height = 40 - top + 'px';
  };

  const show = id => {
    current = id;
    for (const a of articles) a.hidden = a.id !== id;
    for (const l of links) {
      if (l.hash === '#' + id) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    }
    placeRope();
  };

  const route = move => {
    if (location.hash.startsWith(OLD_PREFIX)) {
      const id = OLD_IDS[location.hash.slice(OLD_PREFIX.length)];
      history.replaceState(null, '', id ? '#' + id : location.pathname);
    }
    const id = location.hash.slice(1);
    if (!articles.some(a => a.id === id)) {
      if (!current) show(articles[0].id);
      return;
    }
    show(id);
    if (!move) return;
    const link = linkTo(id);
    if (list.contains(link)) {
      list.scrollTo({ left: link.parentNode.offsetLeft - (list.clientWidth - link.offsetWidth) / 2 });
    }
    scrollTo({ top: scene.getBoundingClientRect().bottom + scrollY - innerHeight * .45 });
  };

  document.addEventListener('click', e => {
    // Switching language keeps whatever is open
    const lang = e.target.closest('.lang a');
    if (lang) lang.hash = location.hash;

    const a = e.target.closest('a[href^="#"]');
    if (!a || !articles.some(x => '#' + x.id === a.hash)) return;
    e.preventDefault();
    history.pushState(null, '', a.hash);
    route(true);
    if (a.closest('.next')) document.querySelector(a.hash).focus({ preventScroll: true });
  });

  // Arrows of the sliding row: each one hides when there is nothing left on its side
  const prev = document.querySelector('.prev-obj');
  const next = document.querySelector('.next-obj');
  const updateArrows = () => {
    prev.hidden = list.scrollLeft < 8;
    next.hidden = list.scrollLeft > list.scrollWidth - list.clientWidth - 8;
  };
  const slide = direction => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({ left: direction * list.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => slide(-1));
  next.addEventListener('click', () => slide(1));
  list.addEventListener('scroll', updateArrows, { passive: true });
  addEventListener('resize', updateArrows);
  updateArrows();

  addEventListener('popstate', () => route(true));
  addEventListener('resize', placeRope);
  addEventListener('load', placeRope);
  scene.addEventListener('transitionend', placeRope);
  list.addEventListener('scroll', placeRope, { passive: true });
  route(!!location.hash);
}
