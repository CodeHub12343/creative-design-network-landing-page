'use client';

import { useEffect } from 'react';

/**
 * One IntersectionObserver for the whole page.
 *
 * Nothing wraps the sections: an element opts into the scroll reveal by
 * carrying `data-reveal`, and this flips `data-shown` on it the first time it
 * comes into view. The transition itself lives in GlobalStyle, so the reveal
 * costs no extra DOM and cannot disturb a grid or flex layout.
 *
 * Elements can tune themselves with CSS custom properties:
 *   --reveal-delay    stagger, e.g. '90ms'
 *   --reveal-y        travel distance (default --reveal-distance)
 *   --reveal-scale    starting scale, e.g. 0.96
 */
export function MotionRoot() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('js-motion');
    (window as unknown as { __cdnMotion?: boolean }).__cdnMotion = true;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const show = (element: Element) => element.setAttribute('data-shown', 'true');

    if (reduced.matches || typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll('[data-reveal]').forEach(show);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target);
          observer.unobserve(entry.target);
        }
      },
      // Fires a little before the element's top edge arrives, so the motion
      // has finished by the time it is properly in the reading area.
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    );

    const arm = () => {
      document.querySelectorAll('[data-reveal]:not([data-shown])').forEach((element) => {
        // Anything already on screen at load reveals immediately rather than
        // waiting for a scroll that may never come.
        const box = element.getBoundingClientRect();
        if (box.top < window.innerHeight * 0.9) {
          show(element);
          return;
        }
        observer.observe(element);
      });
    };

    arm();

    // Catches sections that mount later (route changes, expanded panels).
    const mutations = new MutationObserver(arm);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
