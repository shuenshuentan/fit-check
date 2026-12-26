# Notes for working on Fit Check

- This repo is public. Never commit names, body details, photos or other personal things. The app asks for them and keeps them on the phone. The one exception, agreed to by the owner, is `clothes.js`: the list of clothes, and the shape, skin and metal answers in `ME`. Add no other details, such as height or weight, without asking.
- `clothes.js` fills an empty closet on GitHub Pages. Add new clothes as a new batch, and never change an old batch's id. To add a detail to something in an old batch, use `FIXES`.
- The look: full-width colour bands, painted letters that squeeze around the clothes, Archivo for small text at 19px, no Spanish, no paper dolls, no rounded fonts.
- It must not look like Hotel Mamá.
- Advice is a starting point. How someone feels in a piece always counts for more than a rule. Never write anything unkind about a body.
- Saved data must survive every update: keep the `fit-check-v1` key and the shapes in `fresh()`.
- The Me page has no shape section, because the owner didn’t find it useful. The saved shape answers still steer Ideas and Pick for me, so keep them.
- Most of the owner’s clothes are from Uniqlo, so each idea in `IDEAS` names real Uniqlo pieces in `buy`. Only add ones found on Uniqlo’s own pages. Their Hong Kong shop can’t be opened from Claude’s machine, so don’t claim stock or prices.
- Ideas is only for new pieces that complement the closet. Outfits made just from the closet live in Closet → Outfits. `adds` in `rules.js` works out what a piece brings.
- `room()` in `app.js` decides the layout from the window's size: stacked, with the tabs at the bottom, on phones and an upright iPad. A sideways iPad gets `cols`, which the owner chose from four mock-ups: the outfit in columns of different widths (`SHARE`), with clothes so big they run off the edges and names that fill what's left (`column` in `art.js`), the app's name top left and the tabs top right. A phone held sideways gets `side` (tabs on the left). Its class names go on `<html>`, so they mustn't match any other class.
- Clothes can be added in bulk with Me → More → Paste. `readClothes` in `rules.js` says what it understands.
- `USES` in `rules.js` lists what clothes are for. A piece's `use` holds one or more. The row to switch between them only shows once two are in use.
- Bump `VERSION` in both `sw.js` and `app.js`, and run all six tests (`tools/`) before shipping. `sizes.cjs` opens every page at every iPad size, both ways up, plus split screen and phones. It copies the room a Home Screen app really has, and looks for painted words that are cut.
- Two boxes that touch must never have the same colour. Pass `grounds` or `figure` the colours next to a box. `tools/colours.cjs` checks every page with many different closets.
- The Ideas page stays calm, because the owner found it too busy: one picture, one line from `SHORT`, two outfits, and no pink. Anything longer goes in `ideaSheet`.
- On claude.ai, `cloud.js` keeps the closet in the person's private storage: `p-<id>` per piece, `w-<month>` for outfits worn, `main` for the rest. Never write before the first confirmed read.
