/**
 * The site's icons: a solid tile with a mark on it.
 *
 * These were glossy plates -- a diagonal gradient, a white gloss across the
 * top half, a rim inside the edge and a drop shadow under it. Four tricks to
 * make a flat shape look like a physical object, which is the house style of
 * about 2011 and reads today as stock art rather than as this business.
 *
 * Worse, it was hard to see. The mark was white on every plate, and white on
 * the gold one measures 2.28 against its background -- under the 3 that any
 * non-text graphic needs, and it showed: the phone and the pin were pale
 * shapes you resolved from the label beside them rather than from the icon.
 *
 * So: one flat tile, one solid colour, and a mark chosen to be read against
 * it -- dark on the light tiles, light on the dark ones, nothing below 4.2.
 * The tile also has to be seen against the page, which is a second sum and
 * a tighter one; TONES below carries both, measured rather than estimated.
 *
 * Drawn rather than fetched: the whole set is a few kilobytes of markup, it
 * stays sharp on any screen, and there is no request to fail. It is also why
 * every glyph here is stroked paths rather than a font -- a font is a
 * download, a fallback and a flash of nothing.
 *
 * Small controls keep their hairlines on purpose. A tile at sixteen pixels is
 * a coloured square with something indistinct on it; the chevron beside a
 * menu and the tick inside a chip are clearer flat.
 */

export type Icon3dName =
  | 'phone'
  | 'whatsapp'
  | 'mail'
  | 'pin'
  | 'instagram'
  | 'facebook'
  | 'shield'
  | 'drop'
  | 'people'
  | 'car'
  | 'arrow-up';

/**
 * The colours a tile can be: the fill, and the mark drawn on it.
 *
 * A tile has to be seen against whatever is behind it, and this site has two
 * backgrounds -- a near-white card and a near-black footer. That narrows the
 * choice more than it sounds. A fill clears 3:1 against BOTH only when its
 * relative luminance lands between about 0.135 and 0.23: bright gold sits at
 * 0.52 and cream at 0.88, so both vanish on white, and the near-black navy
 * vanishes on the footer. That is exactly what went wrong before -- the
 * footer's mail icon was a dark plate on a dark band, a gold envelope
 * floating in a hole where the other three had discs.
 *
 * So the tones come in two groups. Bronze, green and the brand pink and blue
 * sit inside that band and are safe wherever they are dropped; gold, cream
 * and navy are for a background the caller knows about. The footer asks for
 * gold by name, because gold on near-black measures 9.3 and a bright gold
 * disc is what that column should look like. Everything on a light page
 * takes the defaults below, which are all in-band.
 *
 * Measured as tile against white card / against the dark footer, then the
 * mark against its own tile:
 *
 *     bronze     #a35f1c   4.99 /  3.40    white mark   4.99
 *     green      #128c3e   4.33 /  3.90    white mark   4.33
 *     instagram  #d62976   4.73 /  2.77    white mark   4.73
 *     facebook   #1877f2   4.23 /  3.19    white mark   4.23
 *     gold       #ffb020   1.83 /  9.26    navy mark   10.01   dark only
 *     cream      #fff3d6   1.12 / 14.21    gold mark    4.92   dark only
 *     navy       #231a0d  15.86 /  1.12    gold mark   10.86   light only
 *
 * Instagram's five-stop gradient is its identity, but at 40px behind a white
 * glyph it was a muddy smear; its pink alone is recognisable and legible.
 */
const TONES = {
  gold: { tile: '#ffb020', ink: '#1a1407' },
  bronze: { tile: '#a35f1c', ink: '#ffffff' },
  navy: { tile: '#231a0d', ink: '#ffc53d' },
  cream: { tile: '#fff3d6', ink: '#9a5b00' },
  green: { tile: '#128c3e', ink: '#ffffff' },
  instagram: { tile: '#d62976', ink: '#ffffff' },
  facebook: { tile: '#1877f2', ink: '#ffffff' },
} as const;

export type Icon3dTone = keyof typeof TONES;

/**
 * Which tile each mark sits on unless the caller says otherwise.
 *
 * These are the in-band tones, because most of these icons are drawn on a
 * light page and a default that only works on one background is a trap for
 * the next person who uses one. The footer passes `tone` for its dark column.
 */
const DEFAULT_TONE: Record<Icon3dName, Icon3dTone> = {
  phone: 'bronze',
  whatsapp: 'green',
  mail: 'bronze',
  pin: 'bronze',
  instagram: 'instagram',
  facebook: 'facebook',
  shield: 'bronze',
  drop: 'bronze',
  people: 'bronze',
  car: 'bronze',
  'arrow-up': 'bronze',
};

/** The mark itself, drawn in a 24-unit box and scaled onto the plate. */
const GLYPHS: Record<Icon3dName, React.ReactNode> = {
  phone: (
    <path
      fill="currentColor"
      stroke="none"
      d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2z"
    />
  ),
  whatsapp: (
    <>
      <path
        fill="currentColor"
        stroke="none"
        d="M12.04 3C7.1 3 3.1 7 3.1 11.94c0 1.58.42 3.12 1.2 4.48L3 21l4.74-1.24a8.95 8.95 0 0 0 4.3 1.1h.01c4.94 0 8.95-4.02 8.95-8.96 0-2.39-.93-4.64-2.62-6.33A8.88 8.88 0 0 0 12.04 3zm0 16.38h-.01a7.4 7.4 0 0 1-3.78-1.04l-.27-.16-2.82.74.75-2.75-.18-.28a7.42 7.42 0 0 1-1.14-3.95c0-4.1 3.35-7.44 7.46-7.44a7.4 7.4 0 0 1 7.44 7.45c0 4.1-3.34 7.43-7.45 7.43z"
      />
      <path
        fill="currentColor"
        stroke="none"
        d="M16.16 14.1c-.23-.11-1.33-.66-1.54-.73-.2-.08-.35-.11-.5.11-.16.23-.59.74-.72.89-.13.15-.27.17-.5.06-.22-.11-.95-.35-1.8-1.12-.67-.6-1.12-1.33-1.25-1.55-.13-.23-.02-.35.1-.46.1-.1.22-.27.34-.4.11-.14.15-.23.23-.38.07-.15.04-.29-.02-.4-.06-.12-.5-1.21-.7-1.66-.18-.44-.36-.38-.5-.39h-.43c-.15 0-.4.06-.6.28-.21.23-.79.78-.79 1.88s.81 2.18.92 2.33c.12.15 1.6 2.43 3.86 3.41.54.23.96.37 1.29.48.54.17 1.03.15 1.42.09.43-.06 1.33-.54 1.51-1.07.19-.53.19-.98.14-1.07-.06-.1-.21-.16-.44-.27z"
      />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3.8 7.6l8.2 5.7 8.2-5.7" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6.6-6 6.6-10.6a6.6 6.6 0 1 0-13.2 0C5.4 15 12 21 12 21z" />
      <circle cx="12" cy="10.2" r="2.5" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="16.9" cy="7.1" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  facebook: (
    <path
      fill="currentColor"
      stroke="none"
      d="M13.6 21v-7.7h2.6l.4-3h-3V8.4c0-.87.24-1.46 1.5-1.46h1.6V4.25A21 21 0 0 0 14.4 4c-2.3 0-3.9 1.4-3.9 4v2.3H8v3h2.5V21h3.1z"
    />
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5.5c0 4.3-2.9 8.2-7 9.5-4.1-1.3-7-5.2-7-9.5V6l7-3z" />
      <path d="M8.8 12.2l2.2 2.2 4.2-4.4" />
    </>
  ),
  drop: (
    <>
      <path d="M12 3.5c3.2 3.6 5.2 6.3 5.2 9a5.2 5.2 0 1 1-10.4 0c0-2.7 2-5.4 5.2-9z" />
      <path d="M9.6 13.8a2.6 2.6 0 0 0 2.2 2.4" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8.5" r="3.1" />
      <path d="M3.6 19.4a5.6 5.6 0 0 1 10.8 0" />
      <path d="M16 6.2a3 3 0 0 1 0 5.8" />
      <path d="M17.2 14.6a5.6 5.6 0 0 1 3.4 4.8" />
    </>
  ),
  car: (
    <>
      <path d="M4 14.5h16" />
      <path d="M5.5 14.5l1.6-4.3A2 2 0 0 1 9 8.9h6a2 2 0 0 1 1.9 1.3l1.6 4.3" />
      <path d="M4 14.5v3.1h2.2" />
      <path d="M20 14.5v3.1h-2.2" />
      <circle cx="7.6" cy="17.6" r="1.4" />
      <circle cx="16.4" cy="17.6" r="1.4" />
    </>
  ),
  'arrow-up': (
    <>
      <path d="M12 19V6" />
      <path d="M6 12l6-6 6 6" />
    </>
  ),
};

export function Icon3d({
  name,
  size = 44,
  tone,
  shape = 'round',
  className,
}: {
  name: Icon3dName;
  /** Rendered edge to edge. */
  size?: number;
  tone?: Icon3dTone;
  /** A disc, or a rounded square the way an app icon is drawn. */
  shape?: 'round' | 'square';
  className?: string;
}) {
  const key = tone ?? DEFAULT_TONE[name];
  const { tile, ink } = TONES[key];

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      {shape === 'round' ? (
        <circle cx="24" cy="24" r="23" fill={tile} />
      ) : (
        <rect x="1" y="1" width="46" height="46" rx="14" fill={tile} />
      )}

      {/* The mark, drawn in a 24-unit box and set on the middle of the tile.
          Scaled up from the old plate: the glyph used to sit in 24 of 48 units
          with the rest given over to gloss and shadow, and at the 38px these
          are usually drawn that left the mark 19px across. 1.2 puts it at 23,
          which is the difference between reading the shape and guessing it.

          2 rather than 1.7 for the same reason. The stroke is scaled with the
          glyph, so it is specified as if the box were still 24 wide. */}
      <g
        transform="translate(9.6 9.6) scale(1.2)"
        fill="none"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        color={ink}
      >
        {GLYPHS[name]}
      </g>
    </svg>
  );
}
