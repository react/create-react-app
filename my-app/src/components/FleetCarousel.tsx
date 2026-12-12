import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from './SiteLink';
import type { Car } from '../data/cars';
import { CarCard } from './CarCard';
import { Reveal } from './Reveal';

/**
 * The fleet on the home page: one car in front, the rest fanned out behind.
 *
 * A grid of six is a grid of six -- the eye divides itself by six and lands
 * on none of them. One card in front gets looked at, and the ones angled
 * away behind it say there are more without asking for attention. On a home
 * page, where the job is to get somebody interested rather than to help them
 * compare, that is the better trade.
 *
 * Every card stays in the document. The ones behind are moved with transforms
 * only, so a crawler reads all six, the next one is already laid out when it
 * arrives, and nothing has to load on a tap. They are out of the tab order
 * until they come to the front -- see CarCard's `offstage`.
 *
 * The listing page still uses a grid, which is the right shape there: that is
 * where somebody is comparing.
 */

/** How far from the front a card can be and still be drawn. */
const WINGS = 2;

/**
 * How long each car holds the front, in milliseconds.
 *
 * Set by the owner, who watched it on his own phone and wanted it quicker --
 * three seconds first, and now half of that. It is up here rather than buried
 * in the timer because it is the one number in this file anybody is likely to
 * want to change.
 *
 * It is faster than a card this full really wants. There is a name, four
 * specs, a kilometre limit and two prices on it, and the slide itself takes
 * 450ms of this -- so each car is still for about a second, and the fan is
 * moving a third of the time rather than a seventh. Nobody reads two prices
 * in a second.
 *
 * What makes it defensible is that it stops dead the moment anybody touches
 * it: one click, swipe or arrow key and it never moves again, so a visitor
 * who wants to read one is never fighting the clock. It also never starts
 * for somebody who has asked their phone to stop animating things.
 */
const DWELL = 1500;

interface FleetCarouselProps {
  cars: Car[];
  /** Where "see all of them" goes. */
  moreHref: string;
  moreLabel: string;
}

export function FleetCarousel({ cars, moreHref, moreLabel }: FleetCarouselProps) {
  const [at, setAt] = useState(0);
  const [motion, setMotion] = useState(true);
  // Whether the carousel is still advancing itself. It stops for good the
  // first time somebody takes the wheel -- see `nudge`.
  const [driving, setDriving] = useState(true);
  // On screen, and in a tab that is actually being looked at.
  const [showing, setShowing] = useState(false);
  // The keyboard focus is inside it. Not the mouse: see the note on the
  // timer below.
  const [held, setHeld] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const count = cars.length;

  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => setMotion(!q.matches);
    read();
    q.addEventListener('change', read);
    return () => q.removeEventListener('change', read);
  }, []);

  /*
   * The stage's height is not set here any more. It used to be measured from
   * the tallest card and written back as an inline height, and that could not
   * work: the card is h-full of the slide, the slide takes its height from the
   * stage, and the stage was taking its height from the card. Once a number
   * had been set, offsetHeight only ever reported that number back, so the
   * first measurement -- taken before anything had settled -- was the last.
   *
   * On a phone it settled 19px short. The cards came out at four different
   * heights, the tallest one's content overflowed the box it was given, and
   * that is exactly the complaint the measuring was added to fix: a card
   * sitting on the row of dots underneath.
   *
   * The slides are stacked in one grid cell instead, so the row is as tall as
   * the tallest card's own content and every card stretches to it. The
   * browser does that at layout time, every time, with nothing to measure and
   * nothing to go round in a circle. See .fleet-stage in index.css.
   */

  // Wrapping, so the arrows never dead-end and the fan always has something
  // in it on both sides.
  const go = useCallback(
    (n: number) => setAt((was) => (was + n + count) % count),
    [count],
  );

  /*
   * The same move, but made by a person -- which also ends the autoplay.
   *
   * Pausing while they touch it and resuming afterwards sounds friendlier and
   * is worse: it means the card can still change itself while somebody is
   * halfway through reading the one they chose. Once a visitor has said which
   * car they want to look at, the page should stop having opinions.
   */
  const nudge = useCallback(
    (n: number) => {
      setDriving(false);
      go(n);
    },
    [go],
  );

  /** Jump straight to one, from the dots. Also takes the wheel. */
  const jump = useCallback((i: number) => {
    setDriving(false);
    setAt(i);
  }, []);

  /*
   * Advancing on its own, one car at a time.
   *
   * Four things stop it, and all four matter on the device most of this site
   * is read on:
   *
   *  - prefers-reduced-motion. Somebody who has asked their phone to stop
   *    animating things has asked this too, and a carousel that moves by
   *    itself is the clearest case of it.
   *  - Being off screen, or in a background tab. A timer firing twice a
   *    second against a fan of transformed cards nobody is looking at is
   *    battery spent on nothing, and it matters more the quicker it runs.
   *  - The keyboard focus being inside it. Advancing then would move the
   *    focused link offstage and out of the tab order while somebody is on
   *    it, which loses their place entirely.
   *
   * A mouse resting on it deliberately does NOT stop it. That was here, and
   * it is the obvious thing to do, but it made the carousel look broken: on
   * a desktop you move the pointer towards whatever you are looking at, so
   * the one person actually watching the cars was the one person who never
   * saw them change. Measured on the live site -- cursor away, three
   * advances one DWELL apart; cursor on it, none at all.
   *
   * The cost is that a card can change while somebody is reading it with the
   * mouse over it. One click, swipe or arrow stops it for good, which is the
   * control that matters.
   *  - Any deliberate move, for good.
   *
   * The interval itself is DWELL, at the top of the file.
   */
  useEffect(() => {
    if (!driving || !motion || !showing || held || count < 2) return;
    const id = window.setInterval(() => go(1), DWELL);
    return () => window.clearInterval(id);
  }, [driving, motion, showing, held, count, go]);

  /* Whether it is worth running at all: on screen, and the tab in front. */
  useEffect(() => {
    const el = frame.current;
    if (!el) return;

    let onScreen = false;
    const settle = () => setShowing(onScreen && !document.hidden);

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        settle();
      },
      // A third of it showing: enough that somebody is plausibly looking at
      // it, rather than it having just crossed the bottom edge.
      { threshold: 0.34 },
    );
    io.observe(el);
    document.addEventListener('visibilitychange', settle);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', settle);
    };
  }, []);

  /** How far round the ring, by the shorter way. */
  const offsetOf = (i: number) => {
    const raw = i - at;
    const half = count / 2;
    return raw > half ? raw - count : raw < -half ? raw + count : raw;
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); nudge(1); }
  };

  // A swipe, but only a horizontal one: a diagonal drag down the page is
  // somebody scrolling past, and stealing that is how a carousel becomes a
  // trap on a phone.
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - from.x;
    const dy = t.clientY - from.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) nudge(dx < 0 ? 1 : -1);
  };

  if (count === 0) return null;

  return (
    <div className="mt-10">
      <div
        ref={frame}
        role="group"
        aria-roledescription="carousel"
        aria-label="Our cars"
        tabIndex={0}
        onKeyDown={onKey}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onFocusCapture={() => setHeld(true)}
        onBlurCapture={() => setHeld(false)}
        // No height here, and none in the markup either: the grid in
        // .fleet-stage takes it from the tallest card, which is correct on the
        // first paint and in the prerendered HTML as well.
        className="fleet-stage relative mx-auto max-w-5xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      >
        {cars.map((car, i) => {
          const d = offsetOf(i);
          const away = Math.abs(d);
          const here = d === 0;
          // Past the wings it is parked behind the front card at zero size
          // rather than removed: removing it would relayout the row every
          // time the carousel moves.
          const hidden = away > WINGS;
          return (
            <div
              key={car.id}
              aria-hidden={hidden || undefined}
              style={{
                transform: hidden
                  ? 'translateX(0) scale(0.6)'
                  : `translateX(${d * 62}%) scale(${1 - away * 0.13}) rotateY(${-d * 13}deg)`,
                opacity: hidden ? 0 : 1 - away * 0.45,
                zIndex: WINGS + 1 - away,
                transitionDuration: motion ? '450ms' : '0ms',
              }}
              className="fleet-slide w-[21rem] sm:w-[24rem]"
            >
              <CarCard car={car} offstage={!here} />
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Previous car"
          className="fleet-arrow left-0 sm:-left-2"
        >
          <Chevron dir="left" />
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Next car"
          className="fleet-arrow right-0 sm:-right-2"
        >
          <Chevron dir="right" />
        </button>
      </div>

      {/* Which of them is in front, and a way to any of them directly. A live
          region would announce every step of a held-down arrow key, so the
          card itself carries the name and this is only the map. */}
      {/* The button is the target, the span inside it is the dot. They were
          the same element, which made each one a 10px by 10px thing to hit on
          a phone -- under the 24px WCAG asks for, and well under what a thumb
          actually lands on. The dot looks exactly as it did; what grew is the
          part that listens for the tap. The gap moved into the buttons'
          padding so the dots still sit apart by eye. */}
      <div className="mt-3 flex flex-wrap items-center justify-center">
        {cars.map((car, i) => (
          <button
            key={car.id}
            type="button"
            onClick={() => jump(i)}
            aria-label={`Show ${car.brand} ${car.name}`}
            aria-current={i === at ? 'true' : undefined}
            className="fleet-dot group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <span
              aria-hidden="true"
              className={`block h-2.5 rounded-full transition-all ${
                i === at ? 'w-7 bg-navy' : 'w-2.5 bg-line group-hover:bg-gold'
              }`}
            />
          </button>
        ))}
      </div>

      <Reveal className="mt-8 text-center">
        <Link
          to={moreHref}
          className="btn-amber tap-target group inline-flex items-center gap-2 rounded-xl px-6 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {moreLabel}
          <span aria-hidden="true" className="transition group-hover:translate-x-1">
            →
          </span>
        </Link>
      </Reveal>
    </div>
  );
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  );
}
