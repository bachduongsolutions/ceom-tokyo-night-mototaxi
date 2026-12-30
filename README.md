# CEOM: Tokyo Night Mototaxi (website)

The website of the mobile game, with its privacy policy and terms of use, in English and Japanese. Made with Hugo and published to GitHub Pages by `.github/workflows/hugo.yml` on every push to `main`.

https://bachduongsolutions.github.io/ceom-tokyo-night-mototaxi/

- `hugo server` shows the site locally.
- Texts are in `content/en` and `content/ja`. Change both, and the effective date when a legal page changes.
- The front page is `layouts/home.html`, `static/js/home.js` and `static/css/style.css`, without any library. Scrolling drives the ride: the bike, wheels, street, passengers and fare. Visitors who prefer reduced motion, press the pause button or have no JavaScript get the same content standing still.
- The pictures are rendered from the game's models. The headings in Japanese use only the characters of `content/ja/_index.md`: after changing them, make `static/fonts/mplus-rounded-black.woff2` again with `pyftsubset`, or new characters fall back to another font.
- `privacy/` and `terms/` are linked from the app stores and the game: never move them.

Game art, pictures and videos © Bach Duong Solutions (PineTree Studio), all rights reserved. The fonts Roboto Condensed and M PLUS Rounded 1c are under the SIL Open Font License 1.1 (https://openfontlicense.org).
