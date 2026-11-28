import './style.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const ingredients = [
  ['aloe-vera', 'Aloe Vera', 'Botanical hydration'],
  ['vitamin-e', 'Vitamin E', 'Antioxidant care'],
  ['squalane', 'Squalane', 'Moisture support'],
  ['green-tea', 'Green Tea', 'Botanical care'],
  ['shea-butter', 'Shea Butter', 'Rich nourishment']
];
document.querySelector('#ingredient-grid').innerHTML = ingredients.map(([file, name, copy]) => `
  <article class="ingredient"><img src="/assets/images/ingredients/${file}.webp" alt="" width="512" height="512"><h3>${name}</h3><p>${copy}</p></article>`).join('');

const scenes = [...document.querySelectorAll('.scene')];
const navLinks = [...document.querySelectorAll('nav a, .nav-cta')];
const progress = document.querySelector('.scroll-progress');
let frame = 0;
function updateNavigation() {
  frame = 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0})`;
  const current = scenes.reduce((active, scene) => scene.getBoundingClientRect().top <= window.innerHeight * .5 ? scene : active, scenes[0]);
  navLinks.forEach(link => {
    if (link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function requestNavigation() { if (!frame) frame = requestAnimationFrame(updateNavigation); }
window.addEventListener('scroll', requestNavigation, { passive: true });
window.addEventListener('resize', requestNavigation);
updateNavigation();

const mm = gsap.matchMedia();
let introPlayed = false;
mm.add('(min-width: 701px) and (prefers-reduced-motion: no-preference)', () => {
  document.body.classList.add('animated');
  const lenis = new Lenis({ anchors: true, duration: 1.2, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = time => lenis.raf(time * 1000);
  gsap.ticker.add(tick);

  const jar = document.querySelector('.floating-jar');
  const parallax = document.querySelector('.jar-parallax');
  const image = document.querySelector('.jar-image');
  gsap.set(jar, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: -10, scale: 1 });
  // Independent layers prevent transform conflicts with the scroll timeline.
  gsap.to(image, { y: -7, duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  const moveX = gsap.quickTo(parallax, 'x', { duration: .8, ease: 'power3.out' });
  const moveY = gsap.quickTo(parallax, 'y', { duration: .8, ease: 'power3.out' });
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const onPointer = event => {
    if (!finePointer.matches || event.pointerType === 'touch') return;
    moveX((event.clientX / window.innerWidth - .5) * 14);
    moveY((event.clientY / window.innerHeight - .5) * 10);
  };
  const resetPointer = () => { moveX(0); moveY(0); };
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  window.addEventListener('blur', resetPointer);

  if (!introPlayed && window.scrollY < 20 && !location.hash) {
    introPlayed = true;
    gsap.timeline().from('.intro-word', { y: 18, opacity: 0, duration: .45 })
      .from('.intro-tag', { opacity: 0, y: 8, duration: .35 }, '-=.2')
      .fromTo('.intro-line', { scaleX: 0 }, { scaleX: 1, duration: .5 }, '-=.3')
      .to('.intro', { opacity: 0, duration: .5, ease: 'power2.inOut' })
      .set('.intro', { display: 'none' })
      .from('.hero-copy > *', { y: 18, opacity: 0, duration: .65, stagger: .09, ease: 'power3.out' }, '-=.2');
  } else gsap.set('.intro', { display: 'none' });

  // Preserve the approved V2.2 scene poses and scroll timing.
  const timeline = gsap.timeline({
    defaults: { ease: 'none' }, scrollTrigger: {
      trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: .85, invalidateOnRefresh: true
    }
  });
 timeline
  .to(jar, {
    x: 0,
    y: () => -innerHeight * .045,
    rotation: 0,
    scale: .76,
    duration: 1
  })
  .to(jar, {
    x: () => innerWidth * .24,
    y: () => innerWidth <= 1024
      ? innerHeight * .035
      : -innerHeight * .15,
    rotation: -10,
    scale: .78,
    duration: 1
  })
  .to(jar, {
    x: () => innerWidth * .23,
    y: 0,
    rotation: 8,
    scale: 1.12,
    duration: 1
  });

  gsap.from('.ingredient', {
    opacity: 0, y: 24, scale: .92, stagger: .12, ease: 'power2.out', scrollTrigger: {
      trigger: '#ingredients', start: 'top 85%', end: 'top 25%', scrub: .8
    }
  });
  gsap.from('.ingredient-copy > .eyebrow, .ingredient-copy > h2', {
    opacity: 0, y: 18, stagger: .1, duration: .7, scrollTrigger: {
      trigger: '#ingredients', start: 'top 85%', toggleActions: 'play none none reverse'
    }
  });
  gsap.from('.hand', {
    x: 70, opacity: 0, ease: 'power2.out', scrollTrigger: {
      trigger: '#benefits', start: 'top 85%', end: 'top 25%', scrub: .8
    }
  });
  for (const [selector, trigger] of [['.benefit-copy > *', '#benefits'], ['.ritual-copy > *', '#ritual']]) {
    gsap.from(selector, {
      opacity: 0, y: 22, duration: .65, stagger: .1, ease: 'power3.out', scrollTrigger: {
        trigger, start: 'top 80%', toggleActions: 'play none none reverse'
      }
    });
  }
  let active = true;
  const refresh = () => { if (active) { ScrollTrigger.refresh(); requestNavigation(); } };
  window.addEventListener('load', refresh);
  document.fonts?.ready
    .then(refresh)
    .catch(error => {
      console.warn('AUREL: Font refresh failed.', error);
    });
  refresh();
  return () => {
    active = false;
    document.body.classList.remove('animated');
    gsap.ticker.remove(tick);
    lenis.destroy();
    window.removeEventListener('load', refresh);
    window.removeEventListener('pointermove', onPointer);
    document.documentElement.removeEventListener('pointerleave', resetPointer);
    window.removeEventListener('blur', resetPointer);
    moveX.tween.kill(); moveY.tween.kill();
  };
});

// Mobile keeps the existing static product layout and native scrolling.
mm.add('(max-width: 700px) and (prefers-reduced-motion: no-preference)', () => {
  for (const scene of scenes.slice(1)) {
    gsap.from(scene.querySelector('h2'), {
      opacity: 0, y: 12, duration: .55, ease: 'power2.out', scrollTrigger: {
        trigger: scene, start: 'top 85%', once: true
      }
    });
  }
});

if (import.meta.hot) import.meta.hot.dispose(() => {
  mm.revert();
  window.removeEventListener('scroll', requestNavigation);
  window.removeEventListener('resize', requestNavigation);
  cancelAnimationFrame(frame);
});
