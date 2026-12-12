<?php
/**
 * The panel's icons: a flat tile with a mark on it, or no tile at all.
 *
 * The same recipe the site uses (my-app/src/components/Icon3d.tsx) written for
 * the server. Two copies rather than one, because the panel is PHP served from
 * a different machine and shares no build with the site -- the same trade the
 * content defaults already make.
 *
 * These were glossy plates: a diagonal gradient, a gloss across the top half,
 * a rim inside the edge and a drop shadow under it. The site dropped all four
 * and the panel kept them, which left the two halves of one business looking
 * like they were built a decade apart.
 *
 * Dropping them fixed something the gloss was hiding, too. The sidebar's
 * active entry is painted with --accent, the brand amber, and the icon on it
 * was a gold plate: a gold plate on an amber row, which is the one row in the
 * panel where you most want to see where you are. The nav takes no tile now.
 *
 * Two shapes, and the size decides which:
 *
 *   admin_icon_line()  no tile, the mark in currentColor. For the nav, where
 *                      the icon is 22px, sits beside its own label, and has
 *                      to work on near-black, on amber and on a hover tint.
 *   admin_icon3d()     a solid tile with a mark on it. For the dashboard's
 *                      counters, which are 34px on a white card.
 *
 * A tile at sixteen pixels is a coloured square with something indistinct on
 * it, so the bin on a table row and the chevron on a summary stay hairlines.
 */

/**
 * The colours a tile can be: the fill, and the mark drawn on it.
 *
 * Every one of these is drawn on the panel's white card (--surface) or its
 * cream page (--bg), never on the near-black sidebar -- the nav is line icons
 * now -- so unlike the site's table there is only one background to clear.
 * Measured as tile against #fff, then mark against tile:
 *
 *     bronze   #a35f1c   4.99    white mark   4.99
 *     green    #128c3e   4.33    white mark   4.33
 *     plum     #7b2f86   8.10    white mark   8.10
 *     slate    #465a7e   6.95    white mark   6.95
 *     navy     #231a0d  17.14    gold mark   10.86
 *     gold     #ffb020   1.83    navy mark   10.01   see below
 *
 * Gold is the one that does not clear 3:1 against white, and it is kept
 * because it is the brand colour and its mark is 10:1 within the tile. It is
 * not a default for anything the dashboard draws; if it is ever asked for on
 * a white card, that figure is the reason it looks soft.
 */
const ADMIN_ICON_TONES = [
    'gold'   => ['#ffb020', '#1a1407'],
    'bronze' => ['#a35f1c', '#ffffff'],
    'navy'   => ['#231a0d', '#ffc53d'],
    'green'  => ['#128c3e', '#ffffff'],
    'plum'   => ['#7b2f86', '#ffffff'],
    'slate'  => ['#465a7e', '#ffffff'],
];

/** The mark, drawn in a 24-unit box, and the plate it sits on by default. */
function admin_icon_glyphs(): array
{
    return [
        'chart'     => ['navy', '<rect x="3" y="12" width="4" height="8" rx="1" fill="currentColor" stroke="none"/><rect x="10" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="17" y="9" width="4" height="11" rx="1" fill="currentColor" stroke="none"/>'],
        'clipboard' => ['gold', '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="8.5" y="2" width="7" height="4" rx="1"/><line x1="8" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="16" y2="15"/>'],
        'car'       => ['bronze', '<path d="M3 13l1.4-4.2A2 2 0 0 1 6.3 7.5h11.4a2 2 0 0 1 1.9 1.3L21 13"/><rect x="2.5" y="13" width="19" height="5" rx="1.5"/><circle cx="7" cy="18.5" r="1.4"/><circle cx="17" cy="18.5" r="1.4"/>'],
        'inbox'     => ['plum', '<path d="M3 12h5l1.5 3h5L16 12h5"/><path d="M5.5 5h13l2.5 7v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7l2.5-7z"/>'],
        'card'      => ['green', '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1"/>'],
        'trend'     => ['slate', '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'],
        'pencil'    => ['gold', '<path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4z"/><line x1="13.5" y1="6.5" x2="17.5" y2="10.5"/>'],
        'pin'       => ['bronze', '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'],
        // The dashboard's counters.
        'rupee'     => ['green', '<path d="M7 5h10"/><path d="M7 9h10"/><path d="M14.5 5c0 3-2.2 4-5 4h-2.5l7.5 10"/>'],
        'wallet'    => ['bronze', '<path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H18a2 2 0 0 1 2 2v1"/><rect x="3" y="9" width="18" height="10" rx="2.5"/><circle cx="16.5" cy="14" r="1.2"/>'],
        'scales'    => ['navy', '<path d="M12 4v16"/><path d="M6 8h12"/><path d="M4 16l2.5-6L9 16a2.6 2.6 0 0 1-5 0z"/><path d="M15 16l2.5-6L20 16a2.6 2.6 0 0 1-5 0z"/>'],
        // Who can sign in. A head and shoulders, drawn in the same single
        // stroke as the rest -- without it the entry renders with an empty
        // plate beside five that have one, because an unknown name here
        // returns nothing rather than a placeholder.
        'user'      => ['navy', '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'],
    ];
}

/**
 * One icon on a tile, as markup.
 *
 * @param string      $name  a key of admin_icon_glyphs()
 * @param int         $size  the tile, edge to edge
 * @param string|null $tone  overrides the glyph's own tile colour
 */
function admin_icon3d(string $name, int $size = 30, ?string $tone = null, string $class = 'ns-ico3d'): string
{
    $glyphs = admin_icon_glyphs();
    if (!isset($glyphs[$name])) {
        return '';
    }

    [$defaultTone, $paths] = $glyphs[$name];
    $key = $tone !== null && isset(ADMIN_ICON_TONES[$tone]) ? $tone : $defaultTone;
    [$tile, $ink] = ADMIN_ICON_TONES[$key];

    // No <defs> and so no ids to collide. Five plates on the dashboard each
    // defining "plate" used to need a suffix apiece or they all painted with
    // whichever the browser read last; a solid fill has nothing to name.
    //
    // The mark is scaled 1.2 and the stroke is 2. With the gloss gone the
    // tile no longer needs clear space around its edge to show, so the mark
    // can have it instead -- 24 units of a 48 unit tile rather than 20.
    return '<svg class="' . htmlspecialchars($class, ENT_QUOTES) . '" width="' . $size . '" height="' . $size . '"'
        . ' viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
        . '<rect x="1" y="1" width="46" height="46" rx="14" fill="' . $tile . '"/>'
        . '<g transform="translate(9.6 9.6) scale(1.2)" fill="none" stroke="' . $ink . '" stroke-width="2"'
        . ' stroke-linecap="round" stroke-linejoin="round" color="' . $ink . '">' . $paths . '</g>'
        . '</svg>';
}

/**
 * One icon with no tile under it, drawn in whatever colour the text is.
 *
 * This is what the navigation takes. An entry there is an icon beside its own
 * label on one of three backgrounds -- the near-black rail, a hover tint, and
 * the amber of the entry you are on -- and currentColor is right on all three
 * without anybody choosing a tone per state. A tile would have to be chosen
 * for one of them and be wrong on the other two, which is exactly what the
 * gold plate on the amber row was.
 *
 * Stroke 1.9 rather than 1.7: at 22px beside Poppins at 600 a hairline reads
 * as a faint sketch of the icon rather than as part of the line. The same
 * number, for the same reason, as the site's line icons.
 */
function admin_icon_line(string $name, int $size = 22, string $class = 'ns-ico'): string
{
    $glyphs = admin_icon_glyphs();
    if (!isset($glyphs[$name])) {
        return '';
    }

    [, $paths] = $glyphs[$name];

    return '<svg class="' . htmlspecialchars($class, ENT_QUOTES) . '" width="' . $size . '" height="' . $size . '"'
        . ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"'
        . ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
        . $paths . '</svg>';
}
