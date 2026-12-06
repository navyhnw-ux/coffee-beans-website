# Digital Coffee Gallery

The preview home page is served from `public/gallery/index.html`. The Next.js rewrite serves it at `/`; product and administration routes keep their existing handlers. The gallery is also suitable for a static preview that serves this directory under `/gallery/` and rewrites the root to its index. It does not require database access.

## Editorial sources

- Exhibit definitions and photographs come from the website's versioned product catalog. Contact uses the existing studio WeChat code. Stock, current price, and current-season availability are not asserted in the gallery.
- The studio photograph is from the legacy website. the hero, journal photograph and six roasting frames are generated editorial illustrations. They do not depict a specific batch.
- The Ethiopia photograph is [Coffee berry sorting process, near Hawassa](https://commons.wikimedia.org/wiki/File:Coffee_berry_sorting_process,_near_Hawassa.jpg), Niels Van Iperen, CC BY-SA 4.0. The Colombia photograph is [Cafe Quimbaya](https://commons.wikimedia.org/wiki/File:Cafe_Quimbaya_2005-08-27.jpg), Shaun McRae, CC BY 2.5. Both were resized, encoded as WebP and may display cropped. Neither identifies the farm of the displayed lot.
- The OS lab explicitly uses demonstration data. The origin chapter uses instructions for authentic package QR codes. No approved public batches were supplied for this preview.

## Preview checks

- Verify the desktop and mobile routes, section links, exhibit rail, keyboard dialog open/close, flavor recommendations, map selection, six roast frames, three OS demos, four journal entries and collaboration/contact.
- Verify keyboard focus, reduced motion, narrow screens, and WebGL failure fallback. All assets and fonts used by the gallery are same-origin or system fonts. Real mainland network testing is a separate check.
- Preview indexing is disabled in the gallery HTML. Before any approved production promotion, confirm the current inventory/seasonal copy, public trace records, and preview-only indexing setting. Revert the root rewrite to restore the original homepage. The production baseline is commit `65e42717e92a909387e6ed3a73f00575c47d5816`.
