import { useHome, useSiteImage } from '../content';
import { ContentLink } from './ContentLink';
import { Chooser } from './Chooser';
import { Icon } from './Icon';

export function Hero() {
  const home = useHome();
  const h = home.hero;
  // Absent until the panel has been saved once since the field was added, so
  // the hero has to work without it rather than throw on the map below.
  const stats = h.stats ?? [];

  // The banner photograph. The one that used to be here was a 383px-wide
  // portrait stretched across the whole width, which is why it looked wrong --
  // not because a banner should not have a picture. This one is 1920x1080 and
  // landscape, which is the shape the space actually is.
  //
  // It is the site's only photograph of that size, and it was being spent on
  // a band halfway down the page. The banner is where it earns its weight.
  const uploaded = useSiteImage('home-hero');
  const BAKED = '/mountain-road-at-sunrise-self-drive-car-rental.webp';
  const background = uploaded ?? BAKED;

  // Narrower copies of the committed photograph, so a phone is not sent a
  // 1920-pixel-wide file to paint across 390 points. At 800 wide it is 44 KB
  // rather than 166 -- and this image is the largest thing above the fold,
  // which is to say it is what Google measures this page's loading speed by.
  //
  // Only for the committed one. A photograph uploaded in the panel is served
  // by the panel at whatever size it was cropped to, and inventing -800w
  // addresses for it would be inventing files that 404.
  const widths = [800, 1280];
  const set = (ext: string) =>
    [
      ...widths.map((w) => `${BAKED.replace('.webp', `-${w}w${ext}`)} ${w}w`),
      `${BAKED.replace('.webp', ext)} 1920w`,
    ].join(', ');

  const sources = uploaded ? undefined : set('.webp');
  // The same picture again in AVIF, offered first. Measured against the
  // original, it is as faithful as the WebP at 42 per cent of the size -- and
  // this is the home page's largest contentful paint, so those bytes are the
  // number Google reports. A browser too old to read it skips the source and
  // takes the img below, which is the file it gets today.
  const avif = uploaded ? undefined : set('.avif');

  return (
    <section id="top" className="relative isolate overflow-hidden bg-navy text-white">
      {/* Under the photograph, not instead of it. The gold glows still do the
          work while the picture is decoding, and they fill the band at the
          bottom that a 16:9 image cannot reach on a tall phone. */}
      <div aria-hidden="true" className="hero-backdrop absolute inset-0 -z-10" />

      {/* The largest thing above the fold, so it is what Google measures the
          page's loading speed by: fetched first, never lazily.

          Described rather than hidden. The sitemap lists this picture as the
          one representing the home page, and alt text is most of what image
          search has besides the file name -- a page cannot tell a crawler
          "this is the photograph of the business" and a screen reader "there
          is nothing here". The words are editable beside the heading. */}
      {/* display:contents, so the picture is a wrapper for the browser's
          choosing and not a box in the layout -- the img inside is absolutely
          positioned and an inline <picture> around it would still generate a
          line box in the band. */}
      <picture className="contents">
      {avif ? <source type="image/avif" srcSet={avif} sizes="100vw" /> : null}
      <img
        src={background}
        srcSet={sources}
        // The band is full width at every size, so the browser needs no more
        // than that to pick from the set above.
        sizes={sources ? '100vw' : undefined}
        alt={h.imageAlt ?? `${h.headingLead} ${h.headingAccent}`}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        // Stated so the space is reserved before the file lands. The element
        // is absolutely positioned and object-cover, so these are the source's
        // proportions rather than a size it will be drawn at.
        width={1920}
        height={1080}
        className="hero-photo absolute inset-0 -z-10 h-full w-full object-cover object-center"
      />
      </picture>
      <div aria-hidden="true" className="hero-scrim absolute inset-0 -z-10" />

      <div className="relative mx-auto max-w-[86rem] px-5 pt-12 pb-14 sm:px-8 sm:pt-16 sm:pb-20 lg:px-12 lg:pt-20">
        {/* Words and the form side by side from lg up, stacked below it.
            Twelve columns rather than a half each: the form needs about 380px
            to stop its two date boxes wrapping, and the headline needs the
            rest -- an even split gave the words a column so narrow the heading
            broke over four lines. */}
        {/* Three blocks, placed rather than stacked: the words, the card, and
            the points. On a phone they run in that order, which puts the form
            a screen-height higher than it sat when it simply followed
            everything in the left column -- on the device most likely to want
            it. On a desktop the points return to under the words, where the
            card has room beside both. */}
        <div className="grid items-start gap-8 md:grid-cols-12 md:gap-x-8 md:gap-y-7 lg:gap-x-12 lg:gap-y-9">
          <div className="hero-col md:col-span-7 md:col-start-1 md:row-start-1">
            <p data-hero-item="" style={{ ['--hero-delay' as string]: '40ms' }} className="hero-eyebrow eyebrow-gold mb-3 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-[11px]">
              {h.eyebrow}
            </p>

            {/* Two lines from the laptop up, two or three on a phone.

                The sizes here are measured, not chosen. At 1.85rem the lead
                alone took two lines on every phone width and the gold line
                under it took two more: the heading was four lines and 135px
                of the first screen, on the device most of this site is read
                on. The lead fits one line at 1.55rem even at 360 wide, which
                is the narrowest Android worth drawing for here, and steps up
                once there is room for it.

                Keep this in step with the copy. The heading is the panel's,
                so a lead longer than "Self drive car & bike rental" will
                wrap again -- survivable, but measure before assuming it is
                fine. */}
            <h1 data-hero-item="" style={{ ['--hero-delay' as string]: '120ms' }} className="hero-h1 leading-[1.14] font-bold tracking-tight">
              {h.headingLead}
              <span className="block text-gold">{h.headingAccent}</span>
            </h1>

            <p data-hero-item="" style={{ ['--hero-delay' as string]: '200ms' }} className="mt-3.5 max-w-xl text-base font-semibold text-white sm:text-lg">
              {h.tagline}
            </p>

            <p data-hero-item="" style={{ ['--hero-delay' as string]: '260ms' }} className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-white/85 sm:text-white/75">
              {h.intro}
            </p>

            {/* Three figures, where the reference site puts them: under the
                sentence that makes the claim, before the buttons that ask
                for the click. The panel's words and the panel's numbers --
                a figure in a component is a figure nobody can correct
                without a deploy, and these are the ones that go stale. */}
            {stats.length > 0 ? (
              <ul data-hero-item="" style={{ ['--hero-delay' as string]: '300ms' }} className="hero-stats mt-8 grid grid-cols-3 gap-x-3 gap-y-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6">
                {stats.map((s) => (
                  <li key={s.label} className="hero-stat flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
                    {/* The icon names a drawing; an unknown one is a dot
                        rather than a gap, so a typo in the panel cannot
                        leave a hole in the row. */}
                    <span
                      aria-hidden="true"
                      className="hero-stat-badge grid shrink-0 place-items-center text-gold-light"
                    >
                      <Icon name={s.icon} strokeWidth={2} />
                    </span>
                    <span>
                      <span className="block text-lg leading-none font-bold text-white min-[420px]:text-xl sm:text-2xl">
                        {s.figure}
                      </span>
                      <span className="mt-1 block text-[12px] leading-tight font-medium text-white/65 sm:text-[12.5px]">
                        {s.label}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div data-hero-item="" style={{ ['--hero-delay' as string]: '340ms' }} className="mt-8 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:flex sm:flex-wrap">
              <ContentLink
                to={h.primaryHref}
                className="btn-amber rounded-xl px-3 py-3 text-center text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 sm:text-base"
              >
                {h.primaryLabel}
              </ContentLink>
              <ContentLink
                to={h.secondaryHref}
                className="rounded-xl border border-gold/40 px-3 py-3 text-center text-[14px] font-semibold text-gold-light transition hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:px-6 sm:text-base"
              >
                {h.secondaryLabel}
              </ContentLink>
            </div>

          </div>

          {/* Second on a phone, beside the words on a desktop. It spans both
              rows there so the points can sit under the heading without
              leaving a hole next to them.

              The enquiry form used to hold this corner. It is a bar under
              the banner now: a chooser and a form in the same corner are two
              things asking at once, and of the two it is the chooser that
              answers the question somebody arrives with. The form is wider
              down there and still above the fold on a laptop. */}
          <div data-hero-item="" style={{ ['--hero-delay' as string]: '300ms' }} className="md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1">
            <Chooser />
          </div>

          {/* Three promises, as badges rather than as a bulleted row.
              They were three sentences of small grey type -- "Unlimited-choice
              pickup across the city" and two more -- and three sentences side
              by side under a headline are read as a paragraph, which means
              they are not read. A badge is read, because there is nothing in
              it to skip: a tick and two or three words. The words are still
              the panel's. */}
          <ul data-hero-item="" style={{ ['--hero-delay' as string]: '420ms' }} className="hero-promises flex flex-wrap gap-2.5 md:col-span-7 md:col-start-1 md:row-start-2">
            {h.points.map((p) => (
              <li key={p} className="hero-chip inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/[0.08] py-2 pr-4 pl-2.5 text-[13px] font-semibold text-white sm:text-sm">
                <span aria-hidden="true" className="hero-chip-tick grid size-5 shrink-0 place-items-center rounded-full bg-gold/20 text-gold-light">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6.4l2.3 2.3L9.5 3.9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
