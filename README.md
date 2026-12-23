# Fit Check

A phone app for getting dressed. Add your clothes, swipe each band to try outfits, and see what goes with what.

- **Today:** a top, bottoms and shoes, or a dress. Swipe or tap a band to change it. Tap the big words at the bottom to see why it works.
- **Closet:** every piece, painted. Tap one to say how you feel in it. Outfits you keep are under *Sets*.
- **Ideas:** pieces worth looking for, why they could suit you, and what they'd go with.
- **Me:** your shape and colours. This is where the advice comes from, and you can overrule any of it.

Plain HTML, CSS and JavaScript with no build step. It works offline once opened.

## Privacy

Clothes, photos and answers stay on the phone. Nothing is sent anywhere, and nothing personal belongs in this repo.
**Me → More → Save a copy** makes a backup file.

## Putting it on a phone

1. Host the files, for example with GitHub Pages (Settings → Pages → Deploy from a branch → `main`).
2. Open the address in Safari, tap **Share → Add to Home Screen**.

## Changing it

- `art.js` draws the letters, clothes and bands. `rules.js` holds the advice. `app.js` is the screens.
- Bump `VERSION` in `sw.js` on every change.
- Test with `node tools/test.mjs` and `node tools/smoke.cjs`.

The text is set in Archivo. The painted letters are traced from Knewave. Both use the SIL Open Font License (`fonts/OFL.txt`).
