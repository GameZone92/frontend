import { useCallback, useEffect, useRef, useState } from 'react';

/** Landing sections in page order (the spy picks the last one scrolled past). */
const SECTION_IDS = ['catalog', 'how-it-works', 'pricing', 'stack', 'faq'];
/** Just below the header: a section is current once its top touches this line. */
const SPY_OFFSET = 80;

/** Tab that owns each section while scrolling (null = above the catalog). */
const TAB_FOR_SECTION: Record<string, string> = {
  catalog: 'explore',
  'how-it-works': 'how',
  pricing: 'licences',
  stack: 'stack',
  faq: 'faq',
  /** Scrolled all the way down (not a real section id). */
  bottom: 'help',
};

/**
 * Key of the single active nav tab (sidebar and mobile nav). Scrolling follows
 * the section touching the header; `activate` pins a tab right after a click,
 * since its target may not reach the top of the page. The pin drops on the next
 * manual scroll.
 */
export function useActiveTab(enabled: boolean) {
  const [section, setSection] = useState<string | null>(null);
  const [pinnedTab, setPinnedTab] = useState<string | null>(null);
  const pinned = useRef(false);

  const activate = useCallback((tab: string) => {
    pinned.current = true;
    setPinnedTab(tab);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setSection(null);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      if (pinned.current) return;
      let current: string | null = null;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= SPY_OFFSET) current = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) current = 'bottom';
      setSection(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const unpin = () => {
      pinned.current = false;
      setPinnedTab(null);
      onScroll();
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('wheel', unpin, { passive: true });
    window.addEventListener('touchmove', unpin, { passive: true });
    window.addEventListener('keydown', unpin);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', unpin);
      window.removeEventListener('touchmove', unpin);
      window.removeEventListener('keydown', unpin);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  const tab = !enabled
    ? null
    : (pinnedTab ?? (section ? TAB_FOR_SECTION[section]! : 'catalog'));
  return [tab, activate] as const;
}
