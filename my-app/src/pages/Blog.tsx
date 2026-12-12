import { Link } from '../components/SiteLink';
import postData from '../data/posts.json';
import { Reveal } from '../components/Reveal';
import { PageHeader } from './PageHeader';
import { BrandPanel } from '../components/BrandPanel';
import { useSiteImageLookup } from '../content';
import { imageSrcSet } from '../lib/images';

/**
 * The article list.
 *
 * Posts live in posts.json and each one has its own page at /blog/<slug>.
 * The empty state is kept rather than deleted: an honest "nothing here yet" is
 * better than a list of invented articles, and if every post were ever removed
 * this page should say so rather than render a heading over nothing.
 *
 * It was five identical boxes stacked down the page, each the full 1376 of the
 * container, which gave two problems at once. Nothing said which article to
 * read -- five boxes of the same size and colour is a list that has made no
 * recommendation -- and the excerpt ran the whole width, around 150 characters
 * to the line where prose is read comfortably at 60 to 80.
 *
 * So: the newest one gets the room and the dark panel, and the rest sit in a
 * grid of two where the measure comes out right on its own.
 *
 * Each article can carry its own photograph now, uploaded against a slot of
 * its own in the panel ("Article: ..." under Website content, one per post).
 * Until one is, the card shows a plain band with a mark on it rather than a
 * gap or a borrowed picture -- so the blog can be filled in one article at a
 * time, which is the same bargain the offer cards and the banner tiles make.
 * The drawn scenes are not used here on purpose: they are all vehicles, and
 * "KM limits explained" beside a picture of a wedding car would be worse than
 * no picture at all.
 */

const { posts } = postData;

const readable = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

/**
 * Roughly how long the article takes, in minutes.
 *
 * Counted from the body rather than stored, so it cannot drift from the text
 * the way a hand-typed figure would. 200 words a minute is the usual figure
 * for ordinary prose, and the answer is rounded to a whole minute and never
 * less than one -- "0 min read" on a short post reads as a bug.
 *
 * It is here because a date alone does not help anybody choose. "4 min" is
 * the question somebody actually has at a list of five articles.
 */
function minutesToRead(body: readonly { v: string | string[] }[]): number {
  // A block's value is a paragraph or a heading, or the items of a list --
  // which are words somebody reads too, so they are counted rather than
  // skipped. The compiler is what caught that: the first version of this
  // took `v: string` and the list blocks would not have gone through it.
  const words = body.reduce((n, block) => {
    const text = Array.isArray(block.v) ? block.v.join(' ') : String(block.v ?? '');
    return n + text.trim().split(/\s+/).filter(Boolean).length;
  }, 0);
  return Math.max(1, Math.round(words / 200));
}

/**
 * The strip across the top of a card: the article's photograph, or a mark.
 *
 * The mark is not an apology for a missing picture. Four cards that are all
 * type and one that is a photograph would read as four broken cards, so the
 * empty state is a finished one: the cream the site already uses, a gold
 * hairline under it like the card headers elsewhere, and one bronze mark in
 * the middle.
 *
 * The picture is pinned with absolute inset-0 rather than left in flow.
 * aspect-ratio yields to whatever the content makes the box, so an in-flow
 * image takes its own proportions and the declared 16/9 is ignored -- which
 * is exactly what the car cards were doing until last week.
 */
function CardArt({ src, title }: { src: string | undefined; title: string }) {
  if (!src) {
    // A strip, not a frame. The first version of this kept the picture's
    // 16/9 for the empty state so every card would be the same shape, and
    // with no photographs uploaded that was four cream rectangles 355 points
    // tall with one small mark in the middle of each -- it put 724 points on
    // the page to say nothing. A card with a photograph is taller than one
    // without now, which is what the grid stretching to the tallest in a row
    // is for.
    return (
      <span
        aria-hidden="true"
        className="grid h-14 place-items-center border-b border-line bg-cream text-bronze"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M3 16l4.5-4.2a2 2 0 0 1 2.7 0L15 16" />
          <path d="M14 14.4l1.6-1.5a2 2 0 0 1 2.7 0L21 15.7" />
          <circle cx="9" cy="9" r="1.4" />
        </svg>
      </span>
    );
  }

  return (
    <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-cream">
      {src ? (
        <img
          src={src}
          srcSet={imageSrcSet(src, 1200)}
          // Measured: 630 across at 1280, 350 on a phone. Twice the largest
          // is 1260 and the file is stored at 1200, so that is the top.
          sizes="(min-width: 640px) 50vw, 92vw"
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
    </div>
  );
}

/** Date and length, in the one line that sits above every title. */
function Meta({ date, minutes, tone }: { date: string; minutes: number; tone: 'dark' | 'light' }) {
  return (
    <p
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tracking-wide uppercase ${
        tone === 'dark' ? 'text-gold-light' : 'text-gold-deep'
      }`}
    >
      <time dateTime={date}>{readable(date)}</time>
      {/* The same gold hairline the car cards use between their terms. */}
      <span
        aria-hidden="true"
        className={`h-3 w-0.5 shrink-0 rounded-full ${tone === 'dark' ? 'bg-gold/70' : 'bg-gold-mid'}`}
      />
      <span>{minutes} min read</span>
    </p>
  );
}

export function Blog() {
  // Newest first, decided here rather than relied on in the file: a post added
  // at the bottom of posts.json should not land at the bottom of the page.
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const [latest, ...rest] = ordered;

  // One slot per article, named after its address. useSiteImageLookup rather
  // than a useSiteImage call per post: the number of articles is not fixed,
  // and a hook cannot be called in a loop.
  const imageFor = useSiteImageLookup();
  const photoOf = (slug: string) => imageFor(`blog-${slug}`);
  const leadPhoto = photoOf(latest.slug);

  return (
    <>
      <PageHeader
        photo="blog-hero"
        imageAlt="Driving routes and travel tips around Kanyakumari district"
        scene="coast"
        title="Blog"
        intro="Answers to the things people ask before they rent a vehicle — documents, distances, what a day out really takes, and what the roads are like."
      />

      <section className="mx-auto max-w-[86rem] px-5 py-16 sm:px-8 lg:px-12">
        {ordered.length === 0 ? (
          <BrandPanel title="Nothing here yet">
            We have not published anything so far. In the meantime, the fastest
            way to get an answer is to ask us directly.
          </BrandPanel>
        ) : (
          <>
            {/* The newest one, given the room. One link around the whole
                panel rather than a heading link and a "Read it" link to the
                same page: two links to one article is two tab stops and two
                announcements for one destination. */}
            <Reveal>
              <Link
                to={`/blog/${latest.slug}`}
                // Two columns only when there is a picture to put in the
                // second one. It was always two, which left the words
                // crushed into 1.15 of the width and the other 0.85 an
                // empty navy rectangle on every blog page with no uploads
                // -- which is every one of them today.
                className={`group grid overflow-hidden rounded-[20px] bg-navy text-white transition hover:bg-navy-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
                  leadPhoto ? 'lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch' : ''
                }`}
              >
                <div className="order-2 p-7 sm:p-10 lg:order-1 lg:p-12">
                <p className="eyebrow-gold text-[11px]">Latest</p>
                <div className={`mt-5 ${leadPhoto ? 'max-w-2xl' : 'max-w-3xl'}`}>
                  <Meta date={latest.date} minutes={minutesToRead(latest.body)} tone="dark" />
                  <h2 className="mt-3 text-[1.6rem] leading-tight font-bold tracking-tight sm:text-4xl">
                    {latest.title}
                  </h2>
                  <p className="mt-4 text-[15px] leading-relaxed text-white/75 sm:text-base">
                    {latest.excerpt}
                  </p>
                  <span className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-navy transition group-hover:bg-gold-light">
                    Read it
                    <span aria-hidden="true" className="transition group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </div>
                </div>

                {/* Only when there is one. With no picture the panel is the
                    words on navy across the full width, which is a finished
                    thing -- there is no frame standing empty to apologise
                    for, so the lead takes no placeholder. */}
                {leadPhoto ? (
                  <div className="relative order-1 aspect-[16/9] overflow-hidden lg:order-2 lg:aspect-auto lg:min-h-[22rem]">
                    <img
                      src={leadPhoto}
                      srcSet={imageSrcSet(leadPhoto, 1200)}
                      // Measured: 537 across at 1280, the full 390 on a phone.
                      sizes="(min-width: 1024px) 540px, 100vw"
                      alt={latest.title}
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </div>
                ) : null}
              </Link>
            </Reveal>

            {rest.length === 0 ? null : (
              <>
                <h2 className="mt-16 text-xl font-bold tracking-tight text-navy sm:text-2xl">
                  More from the blog
                </h2>

                {/* Two across, and not three. The measure is half the
                    reason for a grid at all -- at the full width of this
                    container an excerpt ran about 150 characters to the
                    line -- and two is what leaves no orphan: four articles
                    in threes is a row of three and one card sitting beside
                    a hole the size of two. */}
                <ul className="mt-6 grid gap-5 sm:grid-cols-2">
                  {rest.map((post, i) => (
                    <li key={post.slug} className="h-full">
                      <Reveal delay={i * 60} className="h-full">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="card-lift group flex h-full flex-col overflow-hidden rounded-[16px] border border-line bg-white shadow-[0_10px_30px_rgba(60,42,12,0.07)] transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                        >
                          <CardArt src={photoOf(post.slug)} title={post.title} />
                          <div className="flex flex-1 flex-col p-6">
                          <Meta date={post.date} minutes={minutesToRead(post.body)} tone="light" />
                          <h3 className="mt-2.5 text-lg leading-snug font-bold tracking-tight text-navy transition group-hover:text-gold-deep">
                            {post.title}
                          </h3>
                          {/* Clamped so the cards in a row end level. The
                              whole excerpt is on the article itself, which
                              is one tap away. */}
                          <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-relaxed text-ink-dim">
                            {post.excerpt}
                          </p>
                          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-gold-deep">
                            Read it
                            <span aria-hidden="true" className="transition group-hover:translate-x-1">
                              →
                            </span>
                          </span>
                          </div>
                        </Link>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}
