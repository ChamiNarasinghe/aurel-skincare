
import './style.css';
import 'lenis/dist/lenis.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);


/* ========================================
   01. BOTANICAL INGREDIENTS
   ======================================== */

const ingredients = [
  ['aloe-vera', 'Aloe Vera', 'Botanical hydration'],
  ['vitamin-e', 'Vitamin E', 'Antioxidant care'],
  ['squalane', 'Squalane', 'Moisture support'],
  ['green-tea', 'Green Tea', 'Botanical care'],
  ['shea-butter', 'Shea Butter', 'Rich nourishment']
];

const ingredientGrid = document.querySelector('#ingredient-grid');

if (ingredientGrid) {
  ingredientGrid.innerHTML = ingredients
    .map(([file, name, copy]) => `
      <article class="ingredient">
        <img
          src="/assets/images/ingredients/${file}.webp"
          alt=""
          width="512"
          height="512"
          decoding="async"
        >
        <h3>${name}</h3>
        <p>${copy}</p>
      </article>
    `)
    .join('');
}


/* ========================================
   02. DOM REFERENCES
   ======================================== */

const scenes = [...document.querySelectorAll('.scene')];

const navLinks = [
  ...document.querySelectorAll('nav a, .nav-cta')
];

const progress = document.querySelector('.scroll-progress');

let frame = 0;
let activeSection = '';
let sectionPositions = [];
let maxScroll = 0;
let viewportHeight = window.innerHeight;


/* ========================================
   03. OPTIMIZED NAVIGATION
   ======================================== */

function measureNavigation() {
  viewportHeight = window.innerHeight;

  const scrollY = window.scrollY;

  maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - viewportHeight
  );

  sectionPositions = scenes.map(scene => ({
    id: scene.id,
    top: scene.getBoundingClientRect().top + scrollY
  }));
}

function updateNavigation() {
  frame = 0;

  const scrollY = window.scrollY;

  const scrollProgress = maxScroll > 0
    ? Math.max(0, Math.min(1, scrollY / maxScroll))
    : 0;

  if (progress) {
    progress.style.transform = `scaleX(${scrollProgress})`;
  }

  const threshold = scrollY + viewportHeight * 0.5;

  let current = sectionPositions[0]?.id || 'home';

  for (const section of sectionPositions) {
    if (section.top <= threshold) {
      current = section.id;
    }
  }

  // Avoid updating navigation attributes unnecessarily.
  if (current === activeSection) return;

  activeSection = current;

  navLinks.forEach(link => {
    if (link.hash === `#${current}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function requestNavigation() {
  if (!frame) {
    frame = requestAnimationFrame(updateNavigation);
  }
}

function refreshNavigation() {
  measureNavigation();
  requestNavigation();
}

window.addEventListener(
  'scroll',
  requestNavigation,
  { passive: true }
);

window.addEventListener(
  'resize',
  refreshNavigation,
  { passive: true }
);

window.addEventListener('load', refreshNavigation);

measureNavigation();
updateNavigation();


/* ========================================
   04. RESPONSIVE ANIMATION CONTROLLER
   ======================================== */

const mm = gsap.matchMedia();

let introPlayed = false;


/* ========================================
   05. DESKTOP AND TABLET EXPERIENCE
   ======================================== */

mm.add(
  '(min-width: 701px) and (prefers-reduced-motion: no-preference)',
  () => {

    document.body.classList.add('animated');


    /* ------------------------------------
       05.1 LENIS SMOOTH SCROLLING
       ------------------------------------ */

    const lenis = new Lenis({
      anchors: true,
      duration: 1.2,
      smoothWheel: true
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = time => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);


    /* ------------------------------------
       05.2 FLOATING PRODUCT REFERENCES
       ------------------------------------ */

    const jar = document.querySelector('.floating-jar');
    const parallax = document.querySelector('.jar-parallax');
    const image = document.querySelector('.jar-image');


    /* ------------------------------------
       05.3 INITIAL PRODUCT POSITION
       ------------------------------------ */

    gsap.set(jar, {
      xPercent: -50,
      yPercent: -50,
      x: 0,
      y: 0,
      rotation: -10,
      scale: 1
    });


    /* ------------------------------------
       05.4 SUBTLE PRODUCT LEVITATION
       ------------------------------------ */

    gsap.to(image, {
      y: -7,
      duration: 2.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });


    /* ------------------------------------
       05.5 MOUSE PARALLAX
       ------------------------------------ */

    const moveX = gsap.quickTo(parallax, 'x', {
      duration: 0.8,
      ease: 'power3.out'
    });

    const moveY = gsap.quickTo(parallax, 'y', {
      duration: 0.8,
      ease: 'power3.out'
    });

    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    );

    const onPointer = event => {
      if (
        !finePointer.matches ||
        event.pointerType === 'touch'
      ) {
        return;
      }

      const x = (
        event.clientX / window.innerWidth - 0.5
      ) * 14;

      const y = (
        event.clientY / window.innerHeight - 0.5
      ) * 10;

      moveX(x);
      moveY(y);
    };

    const resetPointer = () => {
      moveX(0);
      moveY(0);
    };

    window.addEventListener(
      'pointermove',
      onPointer,
      { passive: true }
    );

    document.documentElement.addEventListener(
      'pointerleave',
      resetPointer
    );

    window.addEventListener('blur', resetPointer);


    /* ------------------------------------
       05.6 OPTIMIZED BRAND INTRO
       ------------------------------------ */

    if (
      !introPlayed &&
      window.scrollY < 20 &&
      !window.location.hash
    ) {

      introPlayed = true;

      gsap.timeline()

        .from('.intro-word', {
          y: 12,
          opacity: 0,
          duration: 0.25,
          ease: 'power2.out'
        })

        .from('.intro-tag', {
          opacity: 0,
          y: 6,
          duration: 0.2
        }, '-=0.15')

        .fromTo('.intro-line', {
          scaleX: 0
        }, {
          scaleX: 1,
          duration: 0.3,
          ease: 'power2.out'
        }, '-=0.15')

        .to('.intro', {
          opacity: 0,
          duration: 0.3,
          ease: 'power2.inOut'
        })

        .set('.intro', {
          display: 'none'
        });

      // Keep hero content visible to avoid delaying LCP.
      gsap.from('.hero-copy > *', {
        y: 10,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out'
      });

    } else {

      gsap.set('.intro', {
        display: 'none'
      });

    }


    /* ------------------------------------
       05.7 MASTER PRODUCT SCROLL TIMELINE
       ------------------------------------ */

    const timeline = gsap.timeline({
      defaults: {
        ease: 'none'
      },

      scrollTrigger: {
        trigger: '.story',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.85,
        invalidateOnRefresh: true
      }
    });


    /* Scene 02 — Botanical Ingredients */

    timeline.to(jar, {
      x: 0,

      y: () => -window.innerHeight * 0.045,

      rotation: 0,
      scale: 0.76,
      duration: 1
    });


    /* Scene 03 — Product Benefits */

    timeline.to(jar, {
      x: () => window.innerWidth * 0.24,

      // Preserve the corrected tablet position.
      y: () => window.innerWidth <= 1024
        ? window.innerHeight * 0.035
        : -window.innerHeight * 0.15,

      rotation: -10,
      scale: 0.78,
      duration: 1
    });


    /* Scene 04 — Final Ritual */

    timeline.to(jar, {
      x: () => window.innerWidth * 0.23,

      y: 0,
      rotation: 8,
      scale: 1.12,
      duration: 1
    });


    /* ------------------------------------
       05.8 INGREDIENT REVEAL
       ------------------------------------ */

    gsap.from('.ingredient', {
      opacity: 0,
      y: 24,
      scale: 0.92,
      stagger: 0.12,
      ease: 'power2.out',

      scrollTrigger: {
        trigger: '#ingredients',
        start: 'top 85%',
        end: 'top 25%',
        scrub: 0.8
      }
    });


    /* ------------------------------------
       05.9 INGREDIENT HEADING REVEAL
       ------------------------------------ */

    gsap.from(
      '.ingredient-copy > .eyebrow, .ingredient-copy > h2',
      {
        opacity: 0,
        y: 18,
        stagger: 0.1,
        duration: 0.7,

        scrollTrigger: {
          trigger: '#ingredients',
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      }
    );


    /* ------------------------------------
       05.10 HAND REVEAL
       ------------------------------------ */

    gsap.from('.hand', {
      x: 70,
      opacity: 0,
      ease: 'power2.out',

      scrollTrigger: {
        trigger: '#benefits',
        start: 'top 85%',
        end: 'top 25%',
        scrub: 0.8
      }
    });


    /* ------------------------------------
       05.11 EDITORIAL TEXT REVEALS
       ------------------------------------ */

    const textReveals = [
      ['.benefit-copy > *', '#benefits'],
      ['.ritual-copy > *', '#ritual']
    ];

    for (const [selector, trigger] of textReveals) {

      gsap.from(selector, {
        opacity: 0,
        y: 22,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',

        scrollTrigger: {
          trigger,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      });

    }


    /* ------------------------------------
       05.12 LAYOUT REFRESH
       ------------------------------------ */

    let active = true;
    let refreshFrame = 0;

    const refresh = () => {
      if (!active || refreshFrame) return;

      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;

        if (!active) return;

        ScrollTrigger.refresh();
        refreshNavigation();
      });
    };

    window.addEventListener('load', refresh);

    refresh();


    /* ------------------------------------
       05.13 ANIMATION CLEANUP
       ------------------------------------ */

    return () => {

      active = false;

      cancelAnimationFrame(refreshFrame);

      document.body.classList.remove('animated');

      gsap.ticker.remove(tick);

      lenis.destroy();

      window.removeEventListener('load', refresh);

      window.removeEventListener(
        'pointermove',
        onPointer
      );

      document.documentElement.removeEventListener(
        'pointerleave',
        resetPointer
      );

      window.removeEventListener(
        'blur',
        resetPointer
      );

      moveX.tween.kill();
      moveY.tween.kill();

      requestAnimationFrame(refreshNavigation);

    };

  }
);


/* ========================================
   06. MOBILE EXPERIENCE
   ======================================== */

mm.add(
  '(max-width: 700px) and (prefers-reduced-motion: no-preference)',
  () => {

    // Mobile uses static product images and native scrolling.

    for (const scene of scenes.slice(1)) {

      const heading = scene.querySelector('h2');

      if (!heading) continue;

      gsap.from(heading, {
        opacity: 0,
        y: 12,
        duration: 0.55,
        ease: 'power2.out',

        scrollTrigger: {
          trigger: scene,
          start: 'top 85%',
          once: true
        }
      });

    }

    refreshNavigation();

  }
);


/* ========================================
   07. REDUCED MOTION ACCESSIBILITY
   ======================================== */

mm.add(
  '(prefers-reduced-motion: reduce)',
  () => {

    document.body.classList.remove('animated');

    refreshNavigation();

  }
);


/* ========================================
   08. FONT AND LAYOUT SYNCHRONIZATION
   ======================================== */

let disposed = false;

if (document.fonts?.ready) {

  document.fonts.ready

    .then(() => {

      if (disposed) return;

      ScrollTrigger.refresh();
      refreshNavigation();

    })

    .catch(error => {

      console.warn(
        'AUREL: Font refresh failed.',
        error
      );

    });

}

ScrollTrigger.addEventListener(
  'refresh',
  refreshNavigation
);


/* ========================================
   09. VITE HOT MODULE CLEANUP
   ======================================== */

if (import.meta.hot) {

  import.meta.hot.dispose(() => {

    disposed = true;

    mm.revert();

    window.removeEventListener(
      'scroll',
      requestNavigation
    );

    window.removeEventListener(
      'resize',
      refreshNavigation
    );

    window.removeEventListener(
      'load',
      refreshNavigation
    );

    ScrollTrigger.removeEventListener(
      'refresh',
      refreshNavigation
    );

    cancelAnimationFrame(frame);

  });

}
