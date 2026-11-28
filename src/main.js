
import './style.css';
import 'lenis/dist/lenis.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// ========================================
// AUREL - PREMIUM BOTANICAL SKINCARE
// Version 2.1 - Composition Refinement
// ========================================


// ========================================
// 01. INGREDIENT DATA
// ========================================

const ingredients = [
  ['aloe-vera', 'Aloe Vera', 'Botanical hydration'],
  ['vitamin-e', 'Vitamin E', 'Antioxidant care'],
  ['squalane', 'Squalane', 'Moisture support'],
  ['green-tea', 'Green Tea', 'Botanical care'],
  ['shea-butter', 'Shea Butter', 'Rich nourishment']
];

document.querySelector('#ingredient-grid').innerHTML =
  ingredients.map(([file, name, copy]) => `
    <article class="ingredient">
      <img
        src="/assets/images/ingredients/${file}.webp"
        alt=""
        width="512"
        height="512"
      >
      <h3>${name}</h3>
      <p>${copy}</p>
    </article>
  `).join('');


// ========================================
// 02. RESPONSIVE ANIMATION SETUP
// ========================================

const mm = gsap.matchMedia();

mm.add(
  '(min-width: 701px) and (prefers-reduced-motion: no-preference)',
  () => {

    document.body.classList.add('animated');


    // ========================================
    // 03. LENIS SMOOTH SCROLLING
    // ========================================

    const lenis = new Lenis({
      anchors: true,
      duration: 1.2,
      smoothWheel: true
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);


    // ========================================
    // 04. PRODUCT INITIAL POSITION
    // ========================================

    const jar = document.querySelector('.floating-jar');

    gsap.set(jar, {
      xPercent: -50,
      yPercent: -50,
      x: 0,
      y: 0,
      rotation: -10,
      scale: 1
    });


    // ========================================
    // 05. INTRO ANIMATION
    // ========================================

    gsap.to('.intro', {
      opacity: 0,
      duration: 0.7,
      delay: 0.35,
      ease: 'power2.inOut',

      onComplete: () => {
        gsap.set('.intro', {
          display: 'none'
        });
      }
    });

    gsap.from('.hero-copy', {
      opacity: 0,
      y: 30,
      duration: 1.2,
      delay: 0.4,
      ease: 'power3.out'
    });


    // ========================================
    // 06. MASTER PRODUCT SCROLL TIMELINE
    // ========================================

    const timeline = gsap.timeline({
      defaults: {
        ease: 'none'
      },

      scrollTrigger: {
        trigger: '.story',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        invalidateOnRefresh: true
      }
    });


    timeline

      // SCENE 02 - BOTANICAL INGREDIENTS

      .to(jar, {
        x: 0,
        y: () => window.innerHeight * 0.025,
        rotation: 0,
        scale: 0.76,
        duration: 1
      })

      // SCENE 03 - THE EXPERIENCE

      .to(jar, {
        x: () => window.innerWidth * 0.24,
        y: () => -window.innerHeight * 0.15,
        rotation: -10,
        scale: 0.78,
        duration: 1
      })

      // ----------------------------------------
      // SCENE 04 - FINAL RITUAL
      // ----------------------------------------
      // Enlarge the product for the final CTA.

      .to(jar, {
        x: () => window.innerWidth * 0.23,
        y: 0,
        rotation: 8,
        scale: 1.12,
        duration: 1
      });


    // ========================================
    // 07. INGREDIENT REVEAL
    // ========================================

    gsap.from('.ingredient', {
      opacity: 0,
      y: 30,
      scale: 0.85,

      duration: 0.7,
      stagger: 0.12,

      ease: 'power2.out',

      scrollTrigger: {
        trigger: '#ingredients',
        start: 'top 85%',
        end: 'top 25%',
        scrub: 0.8
      }
    });


    // ========================================
    // 08. HAND REVEAL
    // ========================================

    gsap.from('.hand', {
      x: 100,
      opacity: 0,

      ease: 'power2.out',

      scrollTrigger: {
        trigger: '#benefits',
        start: 'top 85%',
        end: 'top 25%',
        scrub: 0.8
      }
    });


    // ========================================
    // 09. BENEFIT TEXT REVEAL
    // ========================================

    gsap.from('.benefit-copy', {
      opacity: 0,
      y: 35,

      duration: 1,
      ease: 'power3.out',

      scrollTrigger: {
        trigger: '#benefits',
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    });


    // ========================================
    // 10. FINAL CTA REVEAL
    // ========================================

    gsap.from('.ritual-copy', {
      opacity: 0,
      y: 35,

      duration: 1,
      ease: 'power3.out',

      scrollTrigger: {
        trigger: '.ritual',
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    });


    // ========================================
    // 11. REFRESH AFTER ASSETS LOAD
    // ========================================

    let active = true;

    const refresh = () => {
      if (active) {
        ScrollTrigger.refresh();
      }
    };

    window.addEventListener('load', refresh);

    document.fonts?.ready.then(refresh);

    refresh();


    // ========================================
    // 12. CLEANUP
    // ========================================

    return () => {

      active = false;

      document.body.classList.remove('animated');

      gsap.ticker.remove(tick);

      lenis.destroy();

      window.removeEventListener('load', refresh);

    };

  }
);
