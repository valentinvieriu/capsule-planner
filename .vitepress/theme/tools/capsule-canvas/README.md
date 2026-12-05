# The Canvas

A board for building one capsule wardrobe. Plain TypeScript `core/` (no Vue), a small Vue `ui/`, and `ai/` (models, written separately). The page is `docs/canvas/index.md`; the manual is `docs/canvas/using.md`.

## The model (`core/taxonomy.ts`, `core/model.ts`)

A small wardrobe app after Sardrobe (MIT): **Wardrobe → Capsules → Outfits**. `Board = { version: 2, pieces: Record<id, Piece>, pieceOrder, capsules, outfits }`.

- `taxonomy.ts` is the vocabulary: categories with subcategories, colours (with swatches), seasons, occasions, outfit roles. Every role holds one piece except `accessories`.
- `Piece`: name, category, subcategory, colour, seasons, occasions, `status` (`owned`, `wishlist`, `retired`), notes, and `photoId?` (the image is not in the board).
- `Capsule`: name, season (free text), notes, `pieceIds` in the person's order. A piece may be in several capsules; a wishlist piece in one is a piece to get.
- `Outfit`: name, optional `capsuleId`, `slots` (`{ role, pieceId }`), formula, notes, status `draft | ready`.

## Commands, events, hooks

- Commands (`commands.ts`): `piece.add|edit|remove`, `capsule.add|edit|remove|addPiece|removePiece`, `outfit.add|edit|remove`, `board.load`.
- `apply(board, command)` (`reducer.ts`) is pure and returns the next board with events. A command that changes nothing returns no events. Names are trimmed and an empty name is refused. `piece.remove` also leaves every capsule and every outfit slot; `capsule.remove` keeps its outfits and detaches them; `capsule.addPiece` ignores unknown pieces and moves a piece already in the capsule; an outfit keeps at most one slot for each single-slot role (the later wins) and drops slots for unknown pieces.
- `createStore` (`store.ts`) applies commands, keeps undo and redo (a `merge` key joins typing into one step), and sends each change to listeners. **It refuses every command, undo, redo, and load from an agent** (a test proves it).
- `createHooks` (`hooks.ts`) runs handlers after a change, for a person's changes by default. A hook reads; its `dispatch` is refused.
- `createSession` (`session.ts`): `dispatch`, `undo`, `redo`, `startDemo`, `clear` (an empty board), `importBoard` (the export format; photos are the UI's), `subscribe`.

## Storage and export

`localStorage` key `capsule-planner:board` (the prefix is the site's earlier name, kept so a saved board survives the rename), the board as JSON with `version` 2. Version-1 data and anything unreadable is ignored (nothing is migrated). `parseBoard` repairs a file: an unknown category drops the piece, an unknown colour, season, occasion, or role is emptied, and capsules and outfits lose links to pieces or capsules that are not there. The export file (`codec.ts`) is `{ board, photos? }`, photos as data URLs by photo id (uploaded photos only).

## Photos (`photos.ts`)

`PhotoStore` (`put`, `get`, `remove`, `ids`) keeps images outside the board, by `Piece.photoId`: `indexedDbPhotoStore()` in the browser (plain IndexedDB), `memoryPhotoStore()` in tests. `prunePhotos(store, board)` removes photos no piece uses; run it once at app start, never on `piece.remove`, so undo works within a session.

`createExampleBoard()` gives each demo piece a bundled `example:` photo ID. `ui/example-photo.ts` resolves known IDs to the WebP files in `docs/public/everyday/`, which the site serves; the photo store never holds them. An export leaves them out and an import keeps their IDs (`remapPhotoIds` in `codec.ts`). The same files illustrate the home page and Learn (`components/capsule-sheet.vue`). Reload Start demo to pick up the images on a board saved before they were added.

The tiles are cut from one generated sheet of the 16 pieces (4 × 4 on a `#f0ece7` background): each cell trimmed (`magick cell -fuzz 5% -trim`), fitted to 88% of a 360 px square on `#f0ece7`, and written as WebP (quality 82). Keep that framing when a piece is added.

## The library (`filters.ts`)

Search, filter, and group the wardrobe by `category`, `subcategory`, `colour`, `season`, `occasion`, `status`. Chosen values of one facet are alternatives; facets combine with AND. Category groups follow the taxonomy order, the others the count; pieces with no value come last as "Unspecified".

## The checks (`checks.ts`)

Gaps only, never a tick or a score: no top, bottom, or shoes in a capsule, a piece in no outfit, an outfit that uses a piece outside its capsule, a removed, retired, or wishlist piece. **Only owned pieces count**: a piece still to get fills no role, is never "unused", and makes no combination. `capsuleCounts` gives `pieces` (owned), `toGet`, `outfits`, and `combinations = (tops × bottoms + dresses) × max(shoes, 1)`. On the example that is 6 × 3 × 2 = 36, and Brown loafers are not counted. `gapText` words a gap; `capsulePalette` counts the colours of owned pieces.

## For a model (`catalogue.ts`)

`catalogue(board, pieceIds)` prints one line per piece under a short key (`w1`) and gives both key maps. `capsuleText(board, capsuleId)` prints a capsule: its pieces by category, its outfits, the counts, and the gaps code sees. AI reads these and never writes.

## The UI (`ui/`)

- Shell: `capsule-canvas.vue` (root; provides `BoardContext` under `BOARD_KEY` in `keys.ts`), `capsule-toolbar.vue`, `use-route.ts` (hash routes: `#wardrobe`, `#capsules/<id>`, `#outfits/<id>`, `#outfits/new?capsule=<id>`), `use-session.ts`, `copy.ts`, `capsule-canvas.css` (shared `.cc-*` classes).
- Shared: `piece-thumb.vue` (photo or swatch; its CSS is scoped, and the editor sizes it with `--cc-thumb-l`), `example-photo.ts`, `choice-chips.vue`, `use-photo-url.ts`, `photo-utils.ts` (resize before storing).
- Wardrobe: `wardrobe-view.vue`, `add-piece.vue`, `photo-import.vue` (photos → drafts → save), `piece-editor.vue`.
- Capsules: `capsules-view.vue`, `capsule-detail.vue`, `capsule-picker.vue`, `capsule-palette.vue`, `capsule-copy.ts`, `capsules.css`.
- Outfits: `outfits-view.vue`, `outfit-builder.vue` (Compose, then Describe, on an unsaved form), `outfit-card.vue`, `outfit-visual.vue`, `outfit-copy.ts`, `outfits.css`.
- AI: `challenge-panel.vue` + `use-challenge.ts` (a capsule's rail), `outfit-draft-panel.vue` + `use-outfit-draft.ts` (the builder), the model settings files, `ai-copy.ts`. See `../ai/README.md`.

## Next steps

- A Plan section: a week of outfits (7 days, 7 outfits) and a trip packing list with packed ticks.
- More AI asks: a seasonal review, outfit ideas for an unused piece.
- Background removal for photos, on the device.
