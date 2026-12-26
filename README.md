# Fit Check

An app for getting dressed, for iPhone and iPad. Add your clothes, swipe each band to try outfits, and see what goes with what.

- **Today:** a top, bottoms and shoes, or a dress. Swipe or tap a band to change it. **Pick for me** chooses an outfit, and a different one each time you tap it. **+ Jacket** adds a jacket over the top for colder days. **See why** explains the match.
- **Closet:** every piece, painted. Tap one to say what you wear it for. *Outfits* has the ones you keep, and more made from what's in there.
- **Ideas:** new pieces that would add something to the closet. Each says what it adds, shows outfits with your own clothes, and names real pieces to look for at Uniqlo. It follows the group picked on Today. **Snap it in a shop** takes a photo of something and says if it would suit you, what it goes with, and if you own one like it. The photo never leaves the phone: the app reads the colour, you say what it is, and the rules do the rest.
- **Me:** your colours, and a way to save a copy of everything.

Plain HTML, CSS and JavaScript with no build step. It works offline once opened.

## Privacy

Opened from a normal web address, clothes, photos and answers stay on the phone. Opened as a page on claude.ai, they are kept in that person's own private storage there. Nothing personal belongs in this repo, apart from `clothes.js`, which holds the clothes and Me answers the app starts with. Empty `BATCHES` and set `ME` to `null` to start with nothing.
**Me → More → Save a copy** makes a backup file.

## Putting it on a phone

1. Host the files, for example with GitHub Pages (Settings → Pages → Deploy from a branch → `main`).
2. Open the address in Safari, tap **Share → Add to Home Screen**.

## Changing it

- `art.js` draws the letters, clothes and bands. `rules.js` holds the advice. `app.js` is the screens.
- Bump `VERSION` in `sw.js` on every change.
- Test with `node tools/test.mjs`, `node tools/smoke.cjs`, `node tools/cloud.cjs`, `node tools/filled.cjs`, `node tools/sizes.cjs` and `node tools/colours.cjs`.

The text is set in Archivo. The painted letters are traced from Knewave. Both use the SIL Open Font License (`fonts/OFL.txt`).
