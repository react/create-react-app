import { useParams } from 'react-router-dom';
import { useFleet } from '../lib/useFleet';
import { Link } from '../components/SiteLink';
import seo from '../data/seo.json';
import townData from '../data/towns.json';
import modelData from '../data/models.json';
import { readablePhone } from '../lib/phone';
import { Reveal } from '../components/Reveal';
import { PageHeader } from './PageHeader';
import { NotFound } from './NotFound';

/**
 * One page per town we deliver to.
 *
 * Someone in Marthandam searching for a car does not search for "Kanyakumari
 * district" -- they search for Marthandam. A single page naming twelve towns
 * competes for none of them properly, because it has nothing specific to say
 * about any one.
 *
 * The risk in doing this is the opposite failure: twelve pages that are one
 * page with the name swapped. Google calls those doorway pages and treats them
 * as a reason to trust the whole site less, which would be worse than not
 * having them. So every page here is written from its own data -- what the
 * town is, what the roads around it are like, what people actually hire there
 * and where they drive -- and none of it is generated from a template with a
 * placeholder in it. If a town has nothing particular to say, it should not
 * have a page.
 */

const { towns } = townData;

export function Town() {
  const { slug } = useParams<{ slug: string }>();
  const town = towns.find((t) => t.slug === slug);

  // A slug nobody has written a town for is genuinely not a page, and saying
  // so is better than rendering an empty frame with a name in it.
  if (!town) return <NotFound />;

  const others = towns.filter((t) => t.slug !== town.slug);
  const enquire = `/contact?town=${encodeURIComponent(town.name)}`;

  // The cheapest daily rate in each shape of vehicle, from the live fleet
  // rather than written down here: a figure typed into a component is a
  // figure nobody can correct without a deploy, and these are exactly the
  // ones that go stale.
  //
  // These pages carried no price at all, which is what the rest of the first
  // page of results leads with -- "From Rs 1990/Day", "from Rs 2,000". A
  // visitor comparing three rental firms has no reason to click the one that
  // will not say.
  const fleet = useFleet();
  const cheapest = new Map<string, number>();
  if (fleet.status === 'ready') {
    for (const car of fleet.cars) {
      const rate = Number(car.rateDaily);
      if (!Number.isFinite(rate) || rate <= 0) continue;
      const kind: string = car.bodyType ?? 'Other';
      const seen = cheapest.get(kind);
      if (seen === undefined || rate < seen) cheapest.set(kind, rate);
    }
  }
  const bands = [...cheapest.entries()]
    .map(([kind, rate]) => ({ kind, rate }))
    .sort((a, b) => a.rate - b.rate);
  const rupees = (n: number) => '\u20b9' + n.toLocaleString('en-IN');

  // Where a service has a page written for this particular town, the list
  // below points at that rather than at the general one -- which is the more
  // useful link for the reader and the one that gets those pages crawled.

  return (
    <>
      <PageHeader
        photo="cars-hero"
        scene="/cars"
        title={`Self drive car & bike rental in ${town.name}`}
        imageAlt={`Self drive cars and bikes for rent in ${town.name}, ${seo.site.district} district`}
        intro={town.intro}
      />

      <div className="mx-auto max-w-[86rem] px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <Reveal>
              <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                Getting a vehicle in {town.name}
              </h2>
              <p className="mt-4 leading-relaxed text-ink-dim">
                {town.distanceKm === 0 ? (
                  <>
                    {town.name} is where the vehicles are kept, so there is no
                    delivery to wait for. Tell us when you want it and it is
                    ready when you arrive — or we bring it to you anywhere in
                    town.
                  </>
                ) : (
                  <>
                    {town.name} is about {town.distanceKm} km from our base in{' '}
                    {townData.base}, and we deliver rather than asking you to
                    come and collect. Give us the address and a time; the
                    vehicle arrives with its papers, a full tank noted down and
                    the KM reading written in front of you.
                  </>
                )}
              </p>
              <p className="mt-4 leading-relaxed text-ink-dim">{town.local}</p>
            </Reveal>

            <Reveal delay={90}>
              <h2 className="mt-12 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                Around {town.name}
              </h2>
              <p className="mt-3 text-ink-dim">
                Known for {town.knownFor}.
              </p>
              <ul className="mt-5 space-y-2.5">
                {town.landmarks.map((landmark) => (
                  <li key={landmark} className="flex items-start gap-2.5 text-ink-dim">
                    <span aria-hidden="true" className="bullet-dot" />
                    {landmark}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={140}>
              <h2 className="mt-12 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                Drives from {town.name}
              </h2>
              {/* Distances are the thing people actually want before they
                  decide whether a day's rental is worth it, and they are
                  approximate road distances rather than straight lines. */}
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {town.trips.map((trip) => (
                  <li key={trip.to} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3">
                    <span className="font-semibold text-navy">{trip.to}</span>
                    <span className="text-sm font-semibold text-gold-deep">
                      about {trip.km} km
                    </span>
                    <span className="w-full text-sm text-ink-dim sm:w-auto sm:flex-1">
                      {trip.note}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <div>
            <Reveal delay={60}>
              <div className="rounded-[14px] border border-line bg-cream p-6 sm:p-7">
                <h2 className="text-lg font-bold text-navy">
                  Rental cars in {town.name}
                </h2>
                {/* Each of these had a page, and some had one written for
                    this town. Both are gone; the section on /services is
                    where that service is described now. */}
                <ul className="mt-4 space-y-3">
                  {[
                    { to: '/services#cars', label: 'Self drive cars', note: 'Hatchbacks, sedans and SUVs' },
                    { to: '/services#bikes', label: 'Bikes and scooters', note: 'By the hour, day or week' },
                    { to: '/services#wedding-cars', label: 'Wedding cars', note: 'Decorated, for the season' },
                    { to: '/services#tourist-vehicles', label: 'Tourist vehicles', note: 'With a driver, for groups' },
                    { to: '/services#monthly', label: 'Monthly rental', note: 'Cheaper the longer you keep it' },
                  ].map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="tap-target group flex items-baseline gap-2 font-semibold text-navy transition hover:text-gold-deep"
                      >
                        {item.label}
                        <span
                          aria-hidden="true"
                          className="text-gold-deep transition group-hover:translate-x-0.5"
                        >
                          →
                        </span>
                      </Link>
                      <p className="text-sm text-ink-dim">{item.note}</p>
                    </li>
                  ))}
                </ul>

                <Link
                  to={enquire}
                  className="btn-amber group mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  Check availability in {town.name}
                  <span aria-hidden="true" className="transition group-hover:translate-x-1">
                    →
                  </span>
                </Link>
                {/* tap-target on the number: on a phone this is the second
                    way to act on the page and it was 116x20 points, which is
                    a thumb's width short. The class takes it to 44 on touch.
                    The words around it stay as they are -- a link inside a
                    sentence is exempt, and padding one would break the
                    line. */}
                <p className="mt-3 text-center text-sm text-ink-dim">
                  or call{' '}
                  <a
                    href={`tel:${seo.site.phone}`}
                    className="tap-target font-semibold text-navy hover:text-gold-deep"
                  >
                    {readablePhone(seo.site.phone)}
                  </a>
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* The vehicles by name, from every town page -- as a line of links
            rather than six cards.

            The cards were the same six names, the same six specifications and
            the same six calls to action on all twelve town pages, which is
            about eighty words of identical text added to pages whose whole
            justification is that they are not each other. Measured, it pushed
            the average overlap between two town pages from the high twenties
            to nearly thirty-six per cent at worst. A crawler reaches the car
            pages from here either way; only one of the two versions costs the
            town pages their distinctness. */}
        <Reveal delay={60}>
          <h2 className="mt-16 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            What we would bring
          </h2>
          <p className="mt-3 text-ink-dim">
            {/* Named, not linked: each car had a page and they are gone.
                The tariff below is where all of them are listed. */}
            {modelData.models.map((model, i) => (
              <span key={model.slug}>
                {i > 0 ? (i === modelData.models.length - 1 ? ' and ' : ', ') : ''}
                <span className="font-semibold text-navy">{model.name}</span>
              </span>
            ))}
            . Rates for all of them are on the{' '}
            <Link to="/tariff" className="font-semibold text-navy hover:text-gold-deep">
              tariff page
            </Link>
            , and they come down on a longer rental.
          </p>
        </Reveal>

        {/* What it costs, on the page about the town rather than only on the
            tariff.

            The heading says "car rental" and not "self drive car rental" on
            purpose. Every page on this site is written for the longer phrase
            and ranks for it -- first for "self drive car kanyakumari", second
            for "self drive car nagercoil" -- while the plainer "car rental
            nagercoil" does not reach the first page at all, because nothing
            here is written in those words.

            Kept to four figures and two sentences. The cards that used to be
            here were taken out for pushing the overlap between two town pages
            towards thirty-six per cent, and a full rate table repeated on
            twenty pages would do the same thing again. */}
        {bands.length > 0 ? (
          <Reveal delay={80}>
            <h2 className="mt-16 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Car rental rates in {town.name}
            </h2>

            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {bands.map((band) => (
                <li
                  key={band.kind}
                  className="flex items-baseline justify-between gap-4 rounded-[12px] border border-line bg-white px-4 py-3"
                >
                  <span className="font-semibold text-navy">{band.kind}</span>
                  <span className="text-ink-dim">
                    from{' '}
                    <span className="font-bold text-navy tabular-nums">
                      {rupees(band.rate)}
                    </span>{' '}
                    a day
                  </span>
                </li>
              ))}
            </ul>

            {/* Worded from this town's own distance rather than the same
                sentence twenty times. The first draft of this paragraph was
                identical on every town page and took the closest pair from
                31.7% alike to 36.0% -- the exact figure the note above says
                the car cards were removed for. */}
            <p className="mt-4 leading-relaxed text-ink-dim">
              {town.distanceKm === 0 ? (
                <>
                  The vehicles are kept in {town.name}, so nothing is added for
                  bringing one to you.
                </>
              ) : (
                <>
                  {town.name} is {town.distanceKm} km out, and that run is
                  included in the rate rather than charged on top.
                </>
              )}{' '}
              The{' '}
              <Link to="/tariff" className="font-semibold text-navy hover:text-gold-deep">
                full tariff
              </Link>{' '}
              gives every vehicle with its kilometre limit and deposit, and the
              weekly and monthly figures, which work out lower per day.
            </p>
          </Reveal>
        ) : null}

        {/* The other towns, from every town page. Twelve pages that each link
            to the other eleven is how a crawler finds all of them from any one
            -- and it is genuinely useful to a reader whose town is not the one
            they landed on. */}
        <Reveal delay={80}>
          <h2 className="mt-16 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            We also deliver to
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  to={`/car-rental/${other.slug}`}
                  className="tap-target inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold text-ink-dim transition hover:border-gold hover:text-navy"
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </>
  );
}
