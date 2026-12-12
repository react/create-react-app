import { Link } from './SiteLink';
import { useHome, useSiteImageLookup } from '../content';
import { Reveal } from './Reveal';
import { Reviews } from './Reviews';
import { CircleBadge } from './CircleBadge';
import { imageSrcSet } from '../lib/images';

/**
 * Why hire from us: the pictures, the claims, and what customers said.
 *
 * Three columns rather than the two it was. The claims used to be an
 * accordion, which is the wrong shape for them -- an accordion is for things
 * most people do not want to read, and these are the three reasons the page
 * exists. Shut by default they were three headings and nothing else; open
 * they were one. As cards all three are read at a glance, which is all any
 * of them needs.
 *
 * The right-hand column is customers' own words, and it is empty until the
 * owner puts real ones in: see Reviews. With none the section is two columns
 * and looks deliberate, which is what lets it ship honest.
 */

/** The photographs, in the order the collage lays them out. */
const PHOTO_SLOTS = ['why-us-1', 'why-us-2', 'why-us-3', 'why-us-4', 'why-us-5', 'why-us-6'];

/**
 * Pictures the site already has that suit this collage, in the order they get
 * used, once the six slots above run out.
 *
 * The owner filled why-us-1 and why-us-2 and stopped, so the collage was two
 * frames where the layout wants six -- a wall with two pictures on it reads
 * as a wall somebody gave up on. These are all photographs of this business's
 * own vehicles, already uploaded for other parts of the site, so topping up
 * with them invents nothing and costs no upload.
 *
 * Site-image slots rather than the fleet's own photographs on purpose. The
 * fleet's arrive only in the browser -- fetch-fleet.mjs deliberately leaves
 * them out of the build, because a panel URL can be gone by the time a
 * crawler reads the markup -- so using those would mean a collage that is two
 * frames in the prerendered HTML and six a moment later. These are baked, so
 * it is six from the first paint.
 *
 * Anything the owner uploads to why-us-3 and up pushes these out, oldest
 * first, which is the right way round: their choice beats a sensible guess.
 */
const TOP_UP = [
  'cars',
  'bikes',
  'wedding-cars',
  'tourist-vehicles',
  'chooser-1',
  'chooser-2',
  'chooser-3',
  'chooser-4',
];

/** How many frames the collage lays out. */
const WANTED = 6;

/** Shipped with the site, so the collage is never empty on a fresh install. */
const BAKED = [
  '/self-drive-car-rental-nitesha-cars-and-bikes.webp',
  '/maruti-brezza-self-drive-car-rental-nagercoil.avif',
];

export function WhyUs() {
  const home = useHome();
  const imageFor = useSiteImageLookup();
  const { badge, heading, intro, items } = home.whyUs;

  // The owner's own choices first, then the site's other photographs of its
  // vehicles until the collage is full. De-duplicated by address, because the
  // same file can sit in two slots -- the car in chooser-1 is quite likely the
  // one already chosen for why-us-1, and showing it twice would look like a
  // mistake rather than a collage.
  const chosen = PHOTO_SLOTS.map(imageFor).filter((src): src is string => Boolean(src));
  const spare = TOP_UP.map(imageFor).filter((src): src is string => Boolean(src));
  const photos = [...new Set([...chosen, ...spare])].slice(0, WANTED);

  // Still nothing uploaded at all: the two committed photographs, rather than
  // six empty frames. A collage of placeholders says the business has no
  // pictures of itself.
  const collage = photos.length > 0 ? photos : BAKED;

  const hasReviews = (home.reviews?.items ?? []).length > 0;

  return (
    <section className="bg-cream py-20">
      <div
        className={`mx-auto grid max-w-[86rem] gap-10 px-5 sm:px-8 md:grid-cols-2 md:items-center md:gap-8 lg:gap-12 lg:px-12 ${
          hasReviews
            ? 'lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,0.85fr)]'
            : 'lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-center'
        }`}
      >
        {/* The photographs. Two columns of frames offset against each other,
            which is what stops a grid of snapshots reading as a contact
            sheet. The odd ones sit a little lower.

            Square and capped, not tall and as wide as the column. Six 3:4
            frames at the column's full width made a block 772px tall on a
            phone and 1352px at 1440 -- a screenful of snapshots before the
            three claims that are what the section actually says, and on the
            wide screens the collage was setting the height of the section
            rather than the words were. A square also crops these photographs
            less: they are landscape to begin with, so 3:4 was cutting the
            sides off every one of them.

            The cap is what makes the pictures cheap as well as short. A frame
            no wider than ~200 points means 400 is a dense screen's worth,
            where 276 and 300 point frames were asking for 600 and six of
            those is 173 KB. */}
        <Reveal className="order-2 lg:order-1">
          <div className="relative mx-auto max-w-[25rem]">
          <ul className="why-collage grid grid-cols-2 gap-3 sm:gap-4">
            {collage.map((src, i) => (
              <li key={src} className={i % 2 === 1 ? 'mt-5 sm:mt-7' : ''}>
                <img
                  src={src}
                  // Measured: 169 on a phone, 160 at 768, 192 from 1024 up.
                  // Twice the largest is under 400, and these are stored at
                  // 1200 -- offering 600 only let a 3x phone take it.
                  srcSet={imageSrcSet(src, 400)}
                  sizes="(min-width: 1024px) 192px, 45vw"
                  // Decorative: every one of them is a photograph of the
                  // fleet or the people, and the three claims beside them
                  // are what the section actually says. Describing six
                  // snapshots individually would be six announcements
                  // between the heading and the first claim.
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="why-photo aspect-square w-full rounded-[14px] object-cover"
                />
              </li>
            ))}
          </ul>

          {/* The spinning badge, over the corner of the collage. It is the
              one thing in this column that is not a photograph, which is
              what stops two or three frames reading as a gap waiting for
              more -- and it is a link to the contact page, which is where
              somebody who has read this far is going. */}
          <div className="absolute -bottom-5 left-2 hidden sm:block">
            <CircleBadge />
          </div>
          </div>
        </Reveal>

        {/* The claims. First on a phone: in one column the photographs came
            before the heading, so the section opened with two pictures and
            no reason for them. Beside them again from the laptop up, where
            they are a column of their own. */}
        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold tracking-wide text-navy uppercase shadow-[0_10px_30px_rgba(60, 42, 12,0.06)]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
              {badge}
            </p>

            <h2 className="mt-5 text-3xl leading-tight font-bold tracking-tight text-navy sm:text-[2.35rem]">
              {heading}
            </h2>

            <p className="mt-4 leading-relaxed text-ink-dim">{intro}</p>
          </Reveal>

          <ul className="mt-7 space-y-3">
            {items.map((item, i) => (
              <li key={item.title}>
                <Reveal delay={i * 70}>
                  <div className="why-claim rounded-[14px] bg-white p-4 sm:p-5">
                    <div className="min-w-0">
                      <h3 className="text-[17px] leading-snug font-bold text-navy">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-ink-dim">
                        {item.body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>

          <Reveal delay={120}>
            <Link
              to="/about"
              className="tap-target group mt-7 inline-flex items-center gap-1.5 font-semibold text-navy transition hover:text-gold-deep"
            >
              More about us
              <span aria-hidden="true" className="transition group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Reveal>
        </div>

        {/* What customers said, when there are any. Below the claims on a
            laptop and beside them on a desktop: three columns at 1024 would
            give each of them about 300 points, and a review card at that
            width is four words a line. */}
        {hasReviews ? (
          <div className="order-3 lg:col-span-2 xl:col-span-1">
            <Reviews />
          </div>
        ) : null}
      </div>
    </section>
  );
}
