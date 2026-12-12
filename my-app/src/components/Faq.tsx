import { useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link } from './SiteLink';
import { useHome } from '../content';
import { useReveal } from '../lib/useReveal';
import { Reveal } from './Reveal';

/**
 * The questions people ask before they book.
 *
 * Here because they are asked on the phone every day, and because a page that
 * answers a question in the words somebody typed is the page that gets found.
 * "Do I need a deposit for a self drive car in Nagercoil" is a search; a
 * tariff table is not an answer to it.
 *
 * <details> rather than a pile of JavaScript: it opens and closes with no
 * script at all, it is keyboard-operable and announced correctly without any
 * work, and -- the part that matters here -- the answers are in the HTML
 * whether they are open or shut, so a crawler reads every one of them.
 *
 * The same questions are turned into FAQPage structured data at build time by
 * scripts/prerender-seo.mjs, which builds each page's list exactly the way
 * this does -- same source, same slice. Google asks that such data match what
 * the page shows, and one list built twice from one rule is how that stays
 * true.
 *
 * No question is answered at two URLs. The home page takes the first six of
 * the panel's; the tariff page asks its own six about the table above it and
 * then picks up the panel's from the seventh. Before that split the tariff
 * page rendered all ten, so six questions and six answers were claimed by
 * both pages -- and of a duplicate pair Google shows one and the other earns
 * nothing.
 *
 * White cards on the warm band, and no photograph behind them. It was navy
 * panels over a darkened picture, and the picture won: a yellow car at
 * sunrise ran under the middle of the list, so one question was read against
 * a mountain and the next against a headlight, and a row of dark text on
 * dark with a gold hairline reads as a row only once you go looking for it.
 *
 * It was also the third dark band in a row this far down the page -- the
 * areas panel above and the call to action below are both dark -- so the
 * page had stopped alternating at the point where it most needed to.
 */

/** Shared by every card in the list, which is what makes them exclusive. */
const GROUP = 'faq';

function Item({
  question,
  answer,
  delay,
  onToggle,
}: {
  question: string;
  answer: string;
  delay: number;
  onToggle: (event: SyntheticEvent<HTMLDetailsElement>) => void;
}) {
  const ref = useReveal<HTMLDetailsElement>();

  return (
    <details
      ref={ref}
      data-reveal=""
      style={{ ['--reveal-delay' as string]: `${delay}ms` }}
      // Browsers that know this attribute close the open one themselves, with
      // no script at all. The handler below is for the ones that do not.
      name={GROUP}
      onToggle={onToggle}
      className="faq-panel group rounded-[16px] px-5 py-4 text-left sm:px-6 sm:py-4.5"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] leading-snug font-semibold text-navy marker:content-none sm:text-[16.5px]">
        {question}
        {/* A chevron that turns rather than a plus that becomes a minus: the
            rotation says "this opens downwards", which is what it does. */}
        <span
          aria-hidden="true"
          className="faq-chevron grid size-8 shrink-0 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold-deep"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </summary>
      <p className="faq-answer mt-3.5 border-t border-line pt-3.5 text-[14.5px] leading-relaxed text-ink-dim">
        {answer}
      </p>
    </details>
  );
}

export type FaqItem = { question: string; answer: string; category?: string };

export function Faq({
  /** How many to show. Everything, unless a page says otherwise. */
  limit,
  /** Where the ones that did not fit can be read, when some did not. */
  moreHref,
  moreLabel,
  /**
   * Questions belonging to this page, asked before the panel's.
   *
   * The tariff page's questions are about how its own table is written --
   * what a per-day column means, how the allowance is counted -- which is
   * not something the owner edits when the figures change, so they live in
   * src/data and arrive here.
   */
  items: own,
  /**
   * Panel questions to drop from the front, because another page answers
   * them. The home page shows the first six; the tariff page skips those six
   * and shows the rest, so no question on this site is answered at two URLs
   * -- which is also what keeps each page's FAQPage data its own.
   */
  skip = 0,
  /**
   * Overrides the panel's own, for a page whose questions are not its.
   *
   * A heading on its own drops the panel's intro rather than keeping it:
   * "if yours is not here" is written about that list of questions, and
   * under a different heading it is a sentence about something else.
   */
  heading,
  intro,
}: {
  limit?: number;
  moreHref?: string;
  moreLabel?: string;
  items?: readonly FaqItem[];
  skip?: number;
  heading?: string;
  intro?: string;
} = {}) {
  const { faq } = useHome();
  const all = [...(own ?? []), ...(faq?.items ?? []).slice(skip)];
  const title = heading ?? faq?.heading;
  const blurb = intro ?? (heading ? undefined : faq?.intro);
  const list = useRef<HTMLDivElement>(null);

  // "All" to begin with, which is what the prerendered HTML holds: every
  // question and every answer in the markup, which is what a crawler reads
  // and what the FAQPage data on this page is built from. The chips filter
  // what a person is looking at, not what is published.
  const [group, setGroup] = useState<string>('');

  if (all.length === 0) return null;

  const items = limit === undefined ? all : all.slice(0, limit);
  const rest = all.length - items.length;

  // The groups actually present, in the order the questions are listed, so
  // the owner controls the order of the buttons by the order of the rows.
  // One group is not a filter, it is a label -- no buttons for that.
  const groups: string[] = [];
  for (const item of items) {
    const name = item.category?.trim();
    if (name && !groups.includes(name)) groups.push(name);
  }
  const chips = groups.length > 1 ? groups : [];
  const shown = group === '' ? items : items.filter((i) => i.category?.trim() === group);

  // One open at a time, which is what the shared name does in Chrome 120,
  // Safari 17.2 and Firefox 130 and later. Older browsers ignore the
  // attribute and would leave every answer someone had opened on the screen,
  // so the same rule is applied here by hand. In a browser that already did
  // it, this finds nothing to close.
  const closeTheRest = (event: SyntheticEvent<HTMLDetailsElement>) => {
    const opened = event.currentTarget;
    if (!opened.open) return;

    for (const other of list.current?.querySelectorAll('details[open]') ?? []) {
      if (other !== opened) (other as HTMLDetailsElement).open = false;
    }
  };

  return (
    <section className="bg-cream py-20">
      <div className="mx-auto grid max-w-[86rem] gap-9 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-14 lg:px-12">
        {/* The heading on one side and the questions on the other, rather
            than a centred heading over two columns of cards. Two columns of
            accordions is the layout that put half the questions where the
            eye does not go; one column reads straight down, and the space
            that frees is where the group buttons live. */}
        <Reveal className="lg:pt-2">
          {title ? (
            <h2 className="text-[1.6rem] font-bold tracking-tight text-navy sm:text-[2.1rem]">
              {title}
            </h2>
          ) : null}
          {blurb ? (
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-dim">
              {blurb}
            </p>
          ) : null}

          {chips.length > 0 ? (
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter the questions">
              <button
                type="button"
                onClick={() => setGroup('')}
                aria-pressed={group === ''}
                className="faq-chip"
              >
                All
              </button>
              {chips.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setGroup(name)}
                  aria-pressed={group === name}
                  className="faq-chip"
                >
                  {name}
                </button>
              ))}
            </div>
          ) : null}

          {/* Only when there are some, and only when the page has somewhere
              to send them. A link saying "and four more" that goes nowhere
              is worse than not mentioning them. */}
          {rest > 0 && moreHref ? (
            <Link
              to={moreHref}
              className="group mt-7 hidden items-center gap-2 rounded-xl border border-gold/50 px-5 py-2.5 text-[15px] font-semibold text-gold-deep transition hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:inline-flex"
            >
              {moreLabel ?? `${rest} more question${rest === 1 ? '' : 's'}`}
              <span aria-hidden="true" className="transition group-hover:translate-x-1">
                →
              </span>
            </Link>
          ) : null}

        </Reveal>

        <div ref={list} className="flex flex-col gap-2.5 sm:gap-3">
          {shown.map((item, i) => (
            <Item
              key={item.question}
              question={item.question}
              answer={item.answer}
              delay={Math.min(i, 5) * 60}
              onToggle={closeTheRest}
            />
          ))}

          {/* The same link again for a phone, where the column above it is
              the heading and nothing would follow the questions at all. */}
          {rest > 0 && moreHref ? (
            <Link
              to={moreHref}
              className="group mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-gold/50 px-5 py-2.5 text-[15px] font-semibold text-gold-deep transition hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:hidden"
            >
              {moreLabel ?? `${rest} more question${rest === 1 ? '' : 's'}`}
              <span aria-hidden="true" className="transition group-hover:translate-x-1">
                →
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
