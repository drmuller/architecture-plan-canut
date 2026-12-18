# Ivry · Atelier Canut

Interactive 3D reconstruction of a Lyon canut apartment, reviewed against ASEPT DET ind. 1 of 4 December 2026.

Open `index.html` directly, or visit the GitHub Pages URL after enabling **Settings → Pages → Deploy from a branch → main → / (root)**. The root page embeds its scripts, styles, and cropped plan, so Pages needs no build step.

The editable source is in `dist/`. To run it locally:

```sh
python3 -m http.server 4173 --directory dist
```

Then open <http://localhost:4173>.

## Introduction: the apartment in its building

The optional introduction opens on the neighbourhood: terraces of canut buildings on the slopes of the Croix-Rousse, the two white towers across the side street and the Rhône beyond. The camera flies down to the corner building and the apartment is picked out on its façades (first floor, one storey above the street: five tall windows on the street and one round the corner). The building then comes apart like an exploded drawing. The roof and the floors above lift away, the floors below drop, the rest of the block folds into the ground, and only the apartment is left in the usual overview.

- Choose **Camera → Play the introduction** or use `?intro=1`. **Skip intro** or Esc ends it.
- The apartment's storey in the building is the real model, so its own windows, and its lamps at night, show through the façade. The other floors repeat its window positions.
- The surroundings are a schematic massing drawn from aerial views, not a survey: building heights, roofs, the side façade's blind bays, the towers and the river are approximate.



### Explore and edit

The apartment opens in **Camera**. Drag to pan. Right or middle drag orbits and tilts. On touch, drag with two fingers to orbit and pinch to zoom. Scroll toward the pointer or double-click to focus. WASD pans smoothly, Shift speeds up, Q/E turn, and F frames a selected piece. The turn buttons rotate 45° at a time. Home fits the apartment. Open **Camera → Rooms** to frame a room. Dining table follows the current table position. Automatic cutaways clear the overhead view. **Play** puts you behind a person. **Plan** gives a top-down view that you can pan and zoom. Choose **Layers** for the interactive architectural drawings.

Choose **Furnish** to open the editor. Choose **Done** to return to browsing.

- **Furniture** has 46 models with width and depth in centimetres. Search or filter them, choose one and tap the floor or drag it into place. R turns the preview by 90°. The 5 cm snap setting applies to placement and dragging. Use **In my home** for existing pieces and **Library** to return.
- **Furniture → Inventory** counts placed pieces, including copies and pieces outside the catalogue. Removed items and people are excluded. Enter a price in euros per piece and mark what you already own. Blank prices are unknown. Save inventory updates the current design and its recovery copy. Named layouts, exported files and shared design saves include ownership and prices. New duplicates inherit the price and start unowned.
- In **Camera**, close Furnish and click any PAX door to swing it open or closed. In **Play**, face the handle and press E. Each door opens independently.
- **Bedroom 2** includes a padded play gym, two teddy bears, a train and stacking rings. Move each set separately or add copies from Decor.
- **Furniture → IKEA PAX** lets you edit each wardrobe separately, including library copies. Select a wardrobe in the room or use the dropdown. The office has three 50 cm doors and a left-facing [oak PAX side unit](https://www.ikea.com/fr/fr/p/pax-element-complementaire-lateral-motif-chene-70603851/) (58 × 20 × 236 cm). The complete run is 170 cm wide. It has nine shelves filled with books only. The shelves move with the wardrobe and retain their oak finish. Use **Apply this style to all wardrobes** to match them. Choose a [frame finish](https://www.ikea.com/fr/fr/cat/pax-caissons-pour-portes-battantes-19106/) and a [hinged door and colour](https://www.ikea.com/fr/fr/cat/pax-portes-battantes-19112/). The 25 cm door matches when available and otherwise defaults to an ÅHEIM mirror. You can override it separately. The narrow recess and washing-machine enclosure use matching custom fronts. Finishes are visual approximations. Verify installation clearances and wet-room suitability separately.
- **Ruler** measures between two points on the floor in Plan or Camera. Hold Shift to align the second point with an apartment axis. Tap again to start over or press Esc to clear.
- **Paint** lets you choose a colour, texture or uploaded image and tap surfaces. You can also select a surface first. Esc stops painting. **Hall · walls & doors** paints the corridor, its trimmed corner, interior corridor doors and front door together. The yellow entry and its bathroom door remain separate. Use **Undo paint** to reverse the last brush stroke.
- **Daylight** keeps the live Lyon sun, time slider, date, seasons and orientation. **More** includes display options, ceiling height and the original drawing.
- **Restore all furniture** loads the December 15 layout, including both living room sofas. Saved layouts take priority on startup. Undo restores the previous arrangement.

- **Drag the selected piece** to move it across the floor. Drag the round handle around it to turn it (5° steps; hold Shift for free rotation). **Press and hold on touch** over a piece to grab it without selecting it first. Other drags pan by default.
- Arrow keys nudge 10 cm (Shift: 1 cm), R turns 15°, Ctrl/⌘+Z undoes, Esc deselects. Furniture movement is freeform; compare the floor plan when checking clearances.
- **Double-click** a point to fly there. Room labels are buttons too.

### Camera ball

The ball at the bottom right is a thumbstick: push it and the view keeps orbiting that way, release and it springs back. It also works as a compass. The N, E, S and W markers and the ▲ top marker follow the real camera, and tapping one brings that side to the front (▲ gives a top view). In walkthrough the ball turns your head instead. When it has keyboard focus, the arrow keys steer it.

### Plan and kitchen (DET ind. 1)

The project plan in Furnish → More follows DET 00.3. Façade widths are 2.915, 2.735, 2.680 and 5.125 m separated by three 10 cm partitions. The ten room labels sum to 90.55 m². This is a drawing total, not a surveyed area.

**Layers** beside Plan opens the architect’s vector drawings. Toggle Before (00.1) and After (00.3) together to compare partitions using the opacity slider. Electrical (20.1) and Plumbing (10.1) overlay either drawing. Filter water, waste, heating and ventilation independently. Drag, pinch or scroll to navigate. Fit plan recentres the drawing. The simplified linework and labels show design intent and omit sheet notes and hatching. Regenerate with `python scripts/plan-layers.py path/to/IVRY_DET_Ind1-1.pdf` using PyMuPDF.

**Electrical** adds interactive symbols to the plan. Select an outlet or switch and choose **View in 3D**. A green ring briefly marks the location, including points behind cabinets. The 3D plates follow the room faces, with adjustments for door frames and window openings. O35 is provisionally at 2.10 m, O36 and O37 at 0.30 m. Filter by room and type, then select a point to locate it. The list records 53 power symbols, 18 lighting controls, ceiling and wall points, fan positions, blind supplies, the boiler feed and ETEL. C12 is the corridor push-button. C13 and C14 dim that same lighting group. Heights are nominal. Click a switch in Camera view or use the nearby action in Play. In Electrical, select Controls to operate a circuit directly. Dimmers cycle through 100%, 60%, 25% and off. Manual changes last until you restore automatic lighting or reload. The two bathroom rockers operate separately. C16 controls the floor and table lamps, and the two Patraix pendants represent dining and lounge lighting. These assignments are illustrative. Doors start closed. Click a door in Camera view or interact with it in Play.

The model retains the earlier kitchen appearance with oak base units 64 cm deep with a blue-grey linoleum worktop on a birch-ply edge, a 4 cm upstand and 5 × 5 cm white tiles up to sand-coloured wall cupboards, an undermount sink with a swan-neck tap, the induction hob with the oven under it, and a 91 × 184 cm peninsula against the window wall, 1 m in front of the run. DET 40.1 specifies stainless steel and a raised oven instead. Choosing Brushed stainless steel in Worktops gives both counters a 5 mm bevelled cap with directional highlights. Confirm the final appliance layout before fabrication. The 64 cm deep tall cupboard facing the kitchen has three columns of handleless doors with full-height round oak pulls; the bookcase facing the living room has open shelves every 40 cm over four doors. Use Paint to change the worktop, wall cupboard and splashback finishes directly.

### Bathrooms and WC (architect's plan and views)

Positions come from the plan's written dimensions; colours and details from the architect's views.

- **Bathroom layout** follows the 73.5 cm laundry enclosure, 67.5 cm passage and nominal 70 cm bath in 00.3 and 50.1. Resolve the 115.5 versus 119 cm WC dimension before ordering fitted elements.
- **Bathroom (SDB):** bath 70 × 160 along the kitchen wall with its mixer and hand shower at the north end; above the head of the bath the lining stops at 1.20 m, leaving a blue tiled niche. Cream tiles north and south, the bath wall blue to 1.20 m and warm grey above, sky-blue floor. Towel ladder (50 × 82 cm) on the north wall. The ML cupboard has a custom front matching the selected wardrobe finish. South of it, the 49 × 82 cm basin niche: oak cabinet, pale-blue top, vessel basin, wall spout and mixer, blue tiles 40 cm up on three sides, mirror and globe light, painted walls.
- **WC:** 42 cm duct at the back, white to 1.20 m with an oak cupboard above, wall-hung pan, small hand basin on the east wall by the door, terrazzo floor.
- **Shower room (SDE, off bedroom 1):** 0.98 m wide at the door, 1.20 m in front of the basin, 1.56 m in the shower. The 85.5 cm shower sits behind a 10 cm tiled wing wall with its entrance beside it, on a tray raised 10 cm; mixer and head on the wing wall. The vanity is 22 cm deep along the wall and runs back into a 58 cm recess under the basin (door, two drawers, door; dark linoleum top; terracotta tiles 30 cm up; mirror and light bar in the recess). A tall cupboard with a matching custom front fills the 44 cm recess. Towel ladder on the south wall. Cream tiles to 2.10 m, white above; terracotta floor.
- **Bedroom 1:** open to the shower room above a 2.36 m wall. Against it stands the 175 cm PAX wardrobe (50, 50, 50 and 25 cm doors, 58 cm frame depth) between a 25 cm filler and a 7 cm end wall; the 82.5 cm gap beside it is the way in. An oak ledge runs along the wall behind the bed.

Every tile colour can be changed under Paint. Finishes still at an earlier default take these colours; ones you chose are kept.

### The person

The person is a scanned, rigged 3D model (Renderpeople "Sophia", animated idle), converted from the supplied FBX to `dist/models/person.glb` (1.8 MB: 9,400 vertices, 2048 px colour texture, 20 s idle at 15 frames a second). `dist/scanned-person.js` plays her idle when she stands and poses walking, running and sitting on her own skeleton: the scan's rest pose has crossed legs and a hand on the hip, so a straight standing pose is derived from it once, and the gait of the drawn figure is applied to her bones. Her clothes and hair are those of the scan, so the colour controls for the person no longer apply.

A second person, Nathan (Renderpeople, animated walk), stands beside the second sofa by default (`dist/models/person-nathan.glb`, 1.7 MB). His rest pose is a T-pose, so his standing pose is derived from it; he walks with his own recorded walk, timed to the ground he covers, and runs with the drawn gait. In Play, **C** (or the button at the top left) switches between Sophia and Nathan; the person left behind stays as they were, seated or standing, and is solid to walk around. Selecting a person before pressing Play starts with that person. Each person's place and pose (standing, or seated at a seat height) are saved with the layout.

The model loads beside the page (`models/`). If it cannot be loaded, for example when `index.html` is opened directly from disk, the earlier drawn figure is shown instead.

Licence: the model is Renderpeople content. Check their licence terms before publishing it, as the model file can be downloaded from a public site.

### Play: walk her through the apartment

**Play** starts behind the character. Movement follows the camera, so you can strafe or back up while keeping a door in sight. A ring marks the action target. Turn toward a nearby object and aim down to pick a chair near a table.

- **Keyboard and mouse** — Move with WASD (ZQSD on French keyboards) or arrows. Hold Shift to run. Click in the scene to capture the mouse for continuous look, then click or press E to interact. Esc releases the mouse and a second Esc exits Play. Dragging also works without capture. Scroll to adjust shoulder distance.
- **Standard gamepad** — Move with the left stick, look with the right. Hold the right trigger or press and hold the left stick to run. A interacts, Y toggles POV and X switches people.
- **Touch** — Push the left stick fully to run. Drag to look and tap the target ring or action button to interact.

- **Contact:** she is stopped by walls, doors and furniture and slides along them; below hip height (sofas, tables, chairs) a body squeezes 7 cm closer, as one turns sideways to pass. Standing up steps onto the nearest spot where the body fits, and a body caught in a gap it cannot fit (for example after furniture is moved onto it) is moved to the nearest free spot; she steps up onto low things such as the shower tray. The camera comes closer rather than pass through a wall. Contact is rebuilt from the model, so moved or copied furniture counts.
- **POV** or **V** switches to eye level. Look left and right normally. In POV only, moving down looks up and moving up looks down on mouse, touch and stick. Walking, sitting, switching people and interacting work in either view. Walls remain full height in POV. Press V again for the shoulder camera.
- **Third person** follows the person over one shoulder. The camera moves closer when a wall blocks the view. In tight spaces, a wall lowers when it obstructs both the head and torso or covers one of them for at least 110 ms. It stays down for 260 ms after the view clears. Open doorways and passing hands or feet do not trigger a cutaway.
- Choose **Camera → Part-Dieu · living room** for a zoomed southeast view from the window. Move between windows in POV to see how nearby buildings occlude the towers.

- **Actions:** open and close the room doors, the front door, the fridge (the tall kitchen column next to the worktop, with a freezer above), the two pantry columns, the oven and the washing-machine cupboard; extend or close the dining table; sit on chairs, stools, sofas, armchairs, beds and the toilet, and stand up again by walking away.
- **The figure** is one jointed rig (`dist/character-model.js`): it walks, runs, idles and sits on seats of different heights. Contact maths is in `dist/play-physics.js`.

Door states are not saved. Where she stands when you leave is.

### Selecting walls

Clicking a wall selects a logical wall, not one small face: the whole corridor (all its walls and doors) at once, and elsewhere one wall of a room (for example the north wall of bedroom 2, with all its pieces). Shift-click adds or removes another wall. The older dot-to-dot Walk mode is no longer offered; Play replaces it.

Other details: in the corridor the skirting, door reveals and wall ends are painted like the walls. The joinery round the entry box runs up past its white ceiling, so no white edge shows. The plaster ceilings (bedrooms, corridor, shower room) are 20 cm lower than the boards over the living room. In bedroom 1 the oak ledge behind the bed caps a 20 cm lining of the wall. The fridge is lined in white inside.

### Interior door handles

The interior doors carry the chosen lever handle in satin metal, from its drawing: a 54 mm round rose 7 mm thick, a neck standing 62.5 mm off the door, and a flat lever 151 mm long tapering from 22.5 to 9 mm. The old front door keeps its own pull.

### Front door and the cut corner

After a site photograph: the front door is the old panelled door in dark red-brown stained wood (two tall panels under a transom panel, hinges on the north side, handle to the south), with its frame. Beside it, the corner of the wall towards the corridor is cut off at 45° (22 cm) from the floor to the height of the door, and the cut ends in a rounded top.

### Corridor and entry colours

As on the architect's view from above: the corridor walls and its doors are deep red, the entry is yellow, and the entry has a three-door PAX wardrobe (150 cm) against the back of the bookcase. Four rows of books, with one potted plant on the second shelf, follow the living-room shelves in cutaway views. Each wall face can be recoloured under Finishes; faces you had already coloured are kept.

### Room names

Room names and areas are hidden by default. Switch them on under **Display → Room names & areas**, or press **L**. The choice is remembered on the device.

### Lyon through the windows

Interior views use 183 nearby building footprints, a terrain grid and aerial imagery. A cylindrical panorama covers roughly 125 m to 4.95 km. Le Crayon, Incity, Oxygène, Silex² and To-Lyon have separate 3D models. Their angular sizes and positions follow the viewpoint. Some overlap or disappear behind the building across the street. The introductory animation retains its own schematic city.

The model assumes a floor altitude of 251.754 m: the ground at the corner (247.2 m) plus one 4.30 m storey and the 0.254 m floor build-up, as the apartment is on the first floor. `scripts/lyon.py` writes it to `dist/lyon-data.js` as `FLOOR_ALTITUDE`, and every neighbouring roof, the terrain, the panorama and the Part-Dieu towers are placed relative to it. The surveyed corner anchors the street façade. Roof shapes, window patterns and night lighting are illustrative. Nearby blocks cast shadows indoors and the distant horizon attenuates low sunlight. This is a reconstructed view, not a photograph or a certified sunlight study.

Data © IGN, France, [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). Sources accessed via [Géoplateforme](https://cartes.gouv.fr/) in December 2026 include BD TOPO buildings, BD ORTHO imagery, RGE ALTI terrain, LiDAR HD surface heights and the high-resolution digital surface model. Acquisition dates vary. Tower offsets in `dist/part-dieu.js` are estimates from IGN footprints and surface peaks.

The generated `dist/lyon-data.js` is bundled for offline use. To refresh it, run `python3 scripts/lyon.py /tmp/lyon-cache` with NumPy and Pillow installed, then `npm run build`. Use a fresh cache to download newer data. Recheck the corner and tower locations if the source changes.

### Light and rendering

The sun stands where it really is over the building. **Light** follows the current date and time in Lyon by default (**Now**), or shows any moment you choose: a time slider, a date field with solstice and equinox shortcuts, and Morning, Midday, Golden hour and Evening, which are worked out from that day's sunrise and sunset. The menu states sunrise, sunset and where the sun is. Daylight enters through the real window openings; after sunset the sky darkens and the pendants and floor lamp come on.

The sun is worked out for the apartment's own coordinates, set as `SITE` in `dist/building-intro.js`. The street façade is taken to face 182° (slightly west of south), estimated from the IGN footprint. **Light → Orientation** adjusts it, and the camera ball's compass follows. `?date=2026-06-21&time=15:30` in the address pins a moment.

**Realistic** rendering adds ambient occlusion, finer shadows and multisampling; **Fast** is lighter and is the default on touch devices. If frames stay slow the app first skips occlusion while moving, then switches to Fast. `?quality=high|standard` forces a setting.

Rendering is on demand: the picture is redrawn only when something changes. Finishes are procedural and true to scale (12.5 cm parquet boards, veneer on joinery, sawn timber overhead, fine plaster), projected in metres so they stay consistent across split or cut-away walls.

### The person

A young woman, 1.65 m tall with long brown hair, stands by the kitchen island as a scale figure. She can be moved and turned like furniture, switched between **Standing** and **Sitting**, hidden under **Display → Person**, and recoloured part by part (hair, jumper, jeans, shoes, skin). Her pose and colours travel with the design.

Layout and material choices save in browser storage.

DET 30.4 and sections 40.2–3 give a 2.38 m entry, 2.48 m bathroom, 2.55 m fitted joinery, approximately 3.38 m plaster ceiling (3.385 m in section) and 3.88 m under the exposed joists. The model assumes a 4 m timber deck. The corridor ceiling shares the hall paint, with a white vertical face up to the timber deck. The entry and joinery move with the bathroom slider. Legacy 2.55 and 2.90 m box defaults migrate to 2.48 m.

The windows are drawn from a photograph of the rooms during the works, not from measurements. Their widths come from the plan; the glazing runs from about 0.90 m to 2.90 m above the floor. Each has two opening leaves with a grid of small panes at the top, a tall pane and a shorter one below; the wide windows (about 1.70 m) add a fixed side light at each end, the narrow ones (about 1.20 m) do not. The kitchen window has the same design but starts at 1.10 m, above the worktop. The pattern lives in `dist/window-pattern.js` and is reused on the façades in the introduction. The same goes for the person, the lamps, rugs and plants, the sun path and the plain ceilings over the bedrooms and hall.

Three.js, OrbitControls and the add-ons in `dist/vendor/addons` (r170: EffectComposer, GTAOPass, OutputPass, RoomEnvironment and their shaders) are copyright the Three.js authors and licensed under MIT. See <https://github.com/mrdoob/three.js/blob/master/LICENSE>.


## Save, export and shared editing

**Living and dining presets** are in Designs → Furniture layouts. Everyday pairs four dining seats near the kitchen with two facing sofas. Dinner for six opens the table to 240 cm. Window dining keeps the table at 120 cm and rotates the lounge. The first use saves the previous furniture as “Before living room presets” locally. Presets move the two pendants and relocate occupants in the lounge. Other rooms and extra custom pieces stay in place, so check clearance if you added furniture.

**Designs → Furniture layouts** saves named arrangements in this browser. Load one to switch furniture, groups and dining table length while keeping your finishes, daylight and people in place. Undo returns to the previous arrangement. Update replaces a named layout. Delete removes only that saved copy. JSON and sharing include only the active arrangement.

**Designs** provides a complete JSON export/import and automatic local drafts in IndexedDB, including furniture, finishes, uploaded textures and ceiling heights. JSON exports can be imported on another device. PNG exports are pictures only.

**Save locally** keeps one separate snapshot in this browser. **Load local save** restores that snapshot. Autosave updates only the draft. **Reload default design** restores the original apartment and retains your daylight preferences. After loading, importing or restoring defaults, **Undo replacement** brings back the previous draft until you reload or replace it again. Use **Export JSON** to keep multiple versions or move a design between devices.

GitHub Pages serves the application. Supabase stores one shared apartment design. Everyone who can access the page can read and save it; there is no sign-in or editor restriction. Shared saves are explicit. Visitors check for new revisions every 10 seconds while the page is visible. A newer shared revision never silently overwrites an unsaved local draft: load the latest version or explicitly replace it. Export a draft before replacing it if you want a separate copy.

### Supabase setup

The checked-in configuration already targets a hosted project. Run `npm run supabase:check` with Node 20+ to read just its revision and timestamp. This check never downloads the design or writes data. Named furniture layouts remain local.

For a new shared project, use a dedicated Supabase project with the Data API enabled. **Anyone with the public key can read and overwrite the shared design.** Use this schema only for public collaboration.

1. Run [schema.sql](supabase/schema.sql) in the Supabase SQL Editor. Run [verify.sql](supabase/verify.sql) as a single script to test permissions, saving and stale revision rejection in a rolled-back transaction.
2. Copy the project URL and publishable key from Connect. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in your shell and run `npm run supabase:configure`. This replaces `dist/shared-config.js` for the standard hosted Supabase domain. Never supply a service-role key or database password.
3. Run `npm run supabase:check`, `npm test` and `npm run build`. Publish the rebuilt root `index.html` to GitHub Pages.
4. Save via **Projet partagé → Enregistrer le projet partagé** and check the revision in another browser.

The SQL keeps previous shared revisions in `app_private.ivry_history`, accessible to the project administrator. Writes use an atomic revision check. Local drafts remain available when the connection fails. This is shared snapshot editing, not simultaneous per-object merging.

Rebuild the standalone page after editing any source in `dist/`:

```sh
npm run build
```


## Individual wall and bathroom colours

Click a wall face under **Paint**. Dragging still moves the camera. Opposite sides of partitions and room sections of long walls have separate finishes. The kitchen wood cladding also has its own finish.

The SDB bathroom and SDE shower room have separate floor and wall palettes, including the shower recess returns and the ML cupboard return. Tiles are 50 × 50 mm with 2 mm grout; their world-space grid stays the same size during cutaways and ceiling-height changes. Custom colours leave the grout neutral.

Colours are included in automatic local recovery, JSON export/import and **Designs → Shared design → Save shared design**. Older designs inherit their previous plaster finish on the new wall faces. Repeated uploaded textures use validated references to avoid inflating exports. The update needs no Supabase schema changes.


## Reuse colours and select multiple walls

**Saved colours** is available for every material. The last used colour appears first; click a saved swatch to reuse that exact solid colour on the current surface or selection. **Save current** also stores an existing surface colour without recolouring anything. Up to 12 unique colours are kept, included in local recovery, JSON exports and shared design saves. Tile grids and neutral grout stay intact when applying colours.

Click a face to select it; **Shift-click** adds or removes faces. A blue overlay marks the actual selected faces, following wall cutaways and ceiling-height changes. The selection count and names appear in Finishes, and a floating bar offers quick colours. A normal click replaces the selection, and **Clear** or Esc clears it. Selection is local UI state and is never exported or shared. Colour/finish and roughness edits apply to the whole selection; uploaded texture editing is limited to a single non-tiled surface.

Selection also works inside **Walk**: click to select, or Shift-click to add/remove. Dragging still turns your head and floor dots still move between points. Colour changes keep the same camera position and direction. Esc first clears an active selection; a second Esc exits walkthrough.


## Furniture detail and individual colours

Movable sofas, armchairs, chairs, beds, wardrobes, tables and the desk use rounded edges, padded cushions, timber legs, handles, fabric weave and wood grain. The reconstruction keeps the existing furniture IDs, positions, rotations and nominal sizes; these are illustrative furniture models, not identified manufacturer products, with the exceptions below.

Six kinds of piece follow the product sheets of the furniture chosen for the apartment (dimensions in `dist/furniture-models.js`, checked by `tests/product-tables.test.mjs`, `tests/product-seating.test.mjs` and `tests/stool.test.mjs`):

- **Dining table**: extending table, 120–240 × 90 × 76 cm, in dark-stained wood. A 120 × 90 frame on tapered legs carries two framed panels of 120 × 82 cm. Closed, one is stored under the other; extended, they lie end to end, so the top is 82 cm wide where it overhangs the frame. It is shown closed. Select it and press **Extend to 240** / **Close to 120** (or use **Table length** in the Furniture tab) to switch. The state is saved with the design.
- **Coffee table**: 110.5 × 55.5 × 35.5 cm, a single bent sheet of 13 mm clear glass with a 104 × 45 cm glass shelf 13.5 cm above the floor on chrome clips. Its **Glass** colour can be changed, for a smoked or amber tint.
- **Counter stools**: 88 cm tall, seat at 67 cm.
- **Dining chairs** (six): 49.5 × 54.5 × 79.5 cm in steel tube with arms, fabric seat at 48 cm and velvet backrest. Two stand along each side with their seats 19 cm under the top, and one at each end. Opening or closing the table moves the end chairs with it.
- **Side table and lamp**: a small, low round sage-green table (25 cm high) by the sofa carrying a white table lamp after the medium Pipistrello: 40 cm across, 50–62 cm tall (shown at 56 cm). It lights up in the evening.
- **Living-room sofa**: three-seat lounge sofa, 198 × 99 cm, 83 cm high with its back cushions, seat at 40 cm, 6 cm armrests, on slim metal legs, in light beige.
- **Window-side armchair**: armless folding chair in rust corduroy on wooden legs, 77 × 89 × 80 cm. Its shape follows the owners' photographs; only those three dimensions were given.

### The selected piece's menu and groups

Selecting a piece opens a compact toolbar for turning and grouping. Use the Furniture panel for colours, precise positioning, duplication, deletion and resetting.

**Group** links pieces so they move and turn together: press Group, tap the other pieces (or their names in the list), then Done. Tapping a member again takes it out; Shift-click does the same without the button. **Ungroup** undoes the whole group. The dining table and its six chairs are one group by default. Groups are saved with the layout.

### Delete, duplicate and put back

Select a piece, then use **Duplicate** / **Delete** in the Furniture tab, or the keyboard (Ctrl/Cmd+D, Delete or Backspace). A copy appears beside the original, already selected so it can be dragged into place; it has its own colours and can itself be copied or deleted. Up to 40 copies are kept. Deleting a standard piece moves it to a **Removed** group at the foot of the furniture list, where **Put back** restores it; deleting a copy removes it for good. **Undo** reverses either. The person is hidden rather than deleted (Display → Person). Copies and removals are part of the layout: they are saved on the device, exported, and shared like positions. Designs saved before this, including ones that still list the two former end chairs, load unchanged.

Click a piece in the model, or choose it in the **Furniture** list (which also flies the camera to it). Choose **Wood & frame**, **Upholstery / fabric**, or **Bedding / scatter cushions** where available, then use the colour picker, swatches or saved colours. Only the selected piece changes. **Restore colours** restores that piece’s original palette independently of its position. Colour overrides are included in automatic local saves, JSON exports and explicit shared saves. Older designs load with the new default furniture palette. No database migration is required.


## Kitchen counter stools

Three counter stools stand on the living-room side of the kitchen peninsula, whose worktop overhangs that side by 25 cm so the seats tuck under it. They follow the supplied product sheet: 88 cm overall height, 67 cm seat height with a 3 cm cushion, 43.5 × 41 cm seat, 40 × 20 cm backrest, 48 × 51 cm leg footprint and footrest at 19.5 cm. They have a sage-green metal frame, rust seat and mustard velvet backrest. Each stool can be moved like other furniture. Its **Metal frame**, **Upholstery / fabric** and **Backrest** colours can be changed separately. Older local drafts, JSON exports and shared designs still load; stools missing from them appear in their default place.


## Navigating the 3D model

- **Zoom at the cursor:** the scroll wheel or trackpad pinch zooms toward the point under the pointer, not the screen centre.
- **Camera** in the top bar lists the camera presets and a close 3/4 view of each room; Home returns to the overview.
- **Panning** (right-drag, two fingers, or WASD/arrow keys) slides across the floor. It stops at the apartment's edges, so the model can't be lost. Q/E turn the view.
- **Display** holds the wall cutaway and ceiling modes and the toggles for furniture, the person, room labels, dimension guides and ceiling zones.
- **Reset all finishes** is under Paint and asks for confirmation before resetting colours.


## Source layout and tests

`dist/app.js` builds the model and wires the interface. Focused modules sit beside it: `render-pipeline.js` (lighting and occlusion), `solar.js` (sun position and civil time), `daylight.js`, `building-intro.js` (the neighbourhood and the opening sequence), `textures.js`, `surface-materials.js`, `section-cut.js`, `view-joystick.js`, `character-model.js`, `furniture-models.js`, `walkthrough.js` and the design format and sharing modules. `scripts/build.py` inlines everything, including the Three.js add-ons, into the root `index.html`; keep each `import` on one line and one `export` per declaration so it can do so.

`npm test` covers the geometry, the design format and sharing, the walkthrough, and the pure logic of the section cut, the camera ball, the sun and daylight model, the introduction's timeline and the scale figure.

### Curtains and lights

The curtains are fixed to their wall: they show with the furniture and step aside when the wall is cut away. The Patraix pendants and the Rania wall lamps are ordinary pieces under **In my home**, so they can be selected, dragged, turned, copied and removed like furniture; each carries its own light, lit in the evening. A pendant is moved by the spot on the floor below it and keeps hanging from the boards when the ceiling height changes.

- **Living room curtains:** [Bonsoirs Médina, Naturel](https://www.bonsoirs.com/fr-fr/products/rideau-medina-occultant-a-oeillets-bijou-naturel?size=140x260), blackout pans of 140 × 260 on eyelets, one each side of both street windows on a dark rod 6 cm above the window head. With the head at 2.90 m, a 260 cm drop ends about 37 cm above the floor.
- **Living room lights:** the [Sklum Patraix pair](https://www.sklum.com/fr/acheter-suspension/210491-lot-de-2-plafonniers-en-lin-patraix.html) of linen lanterns replaces the three dome pendants and hangs over the dining table in the default arrangement. The page gives no dimensions; the lanterns are drawn 70 cm across and 28 cm high, after the name of its data sheet, with their undersides 2.10 m up.
- **Bedroom 1 curtain:** [Heytens Roma](https://www.heytens.com/fr/products/rideau-roma), a made-to-measure linen-look sheer in the Lin colour, floor length on a white track, one panel each side of the window. The track is at 2.98 m; Heytens lists a maximum height of 278 cm.
- **Bedroom 1 wall lamps:** the [Robin Rania pair](https://www.nedgis.com/products/lot-de-2-appliques-murales-rania-blanc-o18cm-h25cm-robin) (Ø 18 × 25 cm, white fabric) on the wall behind the bed, one over each pillow, centred 1.50 m up. They light up in the evening.

### Presentation

**Present** in the toolbar plays the guided visit live in the model: the building introduction, the whole floor, then each room with a caption, the two figures walking or standing, and the evening with the lamps lit. It fills the window; **Stop** (top right) or Esc ends it and puts the camera, the hour, the walls and the people back as they were. A slow computer plays it more slowly rather than skipping shots.

### Tour film

`npm run tour` films a guided visit and writes `video/atelier-canut-tour.mp4` (about 1 min 30 s, 1280 × 720, 24 frames a second). It opens on the building, shows the whole floor, then goes room by room with a caption for each, the two figures walking or standing in the background, and ends in the evening with the lamps lit.

It needs Playwright with Chromium (`npm i -D playwright`, then `npx playwright install chromium`) and `ffmpeg`. Useful options: `--stills` draws three stills per shot into `video/stills/` to check framing, `--only living,kitchen` redraws just those shots and cuts the film again from the kept frames (`--clean` deletes them), and `--size 1920x1080`, `--fps 30`, `--workers 4` and `--out file.mp4` change the output. The shot list in `dist/tour.js`, shared with the Present button, holds every camera move, caption, time of day and walking path, in metres. Each frame is drawn through `ivryModel.film()`, so the film is identical on every run. The `video/` folder is not committed.

### Bedding, office seating and the print

- Bed 1 is dressed in the [Bonsoirs percale set, Rayure émeraude](https://www.bonsoirs.com/fr-fr/products/parure-percale-de-coton-120-fils-rayure-emeraude?options=140x190,200x200,65x65): fitted sheet 140 × 190, a 200 × 200 duvet cover that falls about 20 cm over the sides and foot, and two 65 × 65 pillowcases. Every 17 cm there is a 2.6 cm group of emerald lines (#1f4a3e) on ecru (#e8decf), running head to foot.
- The desk chair is [The Socialite Family Classica](https://www.thesocialitefamily.com/fr-fr/products/chaise-classica-velours-roseanna-jacquard-leopard?ean=3701673806506): 47.5 × 52 × 84 cm, seat 46 cm, a cantilevered frame bent from one Ø 25 mm chromed tube, and seat and back pads in Roseanna leopard velvet jacquard (black flecks of about 5 mm on a pinkish beige ground).
- The office sofa is the [Convertible Center AURON](https://www.convertiblecenter.fr/products/auron-canape-convertible-4-places-velours-bouclette?variant=54878698373500) in Kaki bouclé: 194 × 98 × 76 cm, seat 43 cm high and 64 cm deep, 15 cm arms, fixed biscuit-tufted seat and back, opening to a 140 × 190 bed (215 cm long open). The link's variant is the 194 cm model, although the page address says four seats; the four-seat AURON is 215 cm wide.
- A Yayoi Kusama yellow pumpkin print hangs above the cot: A3 (29.7 × 42 cm) in a thin light-oak frame, centred 1.45 m above the floor. The Etsy listing could not be read, so the design drawn is the usual pumpkin print sold under that name: black dots on a seven-lobed yellow pumpkin, on black netted in ochre, titled KUSAMA. It is a piece like the others and can be moved along the walls.

The former two-seat sofa and desk chair stay in the library.

### Office desk

The office radiator stands under the office window. An oak top (268 × 60 cm, 73 cm high) spans the room from wall to wall along the window wall, above the radiator. On it stand an Apple Pro Display XDR (71.8 × 41.2 cm panel on its Pro Stand) and an open 16-inch MacBook Pro (35.6 × 24.8 cm); below it is a 30 × 50 × 58 cm three-drawer unit. All four are ordinary pieces: select, drag, turn, duplicate or delete them, and find them in the library. The screen and the laptop are drawn at desk height (73 cm) wherever they are placed. The former 115 cm desk is still in the library.

### Default arrangement

The apartment opens in the owners' arrangement of 15 December 2026, and **Default furniture** returns to it. The living room has the Carmo sofa facing the windows wall with the Togo in the corner, the Beads rug and the glass coffee table; the dining table is turned along the partition with four chairs, under the two Patraix pendants. A second Beads rug lies beside the first, the Togo is in brown, and the floor lamp is put away with the other pieces. The hall, its doors and the front door are painted a warmer red (#993c24). The lounge sofa, both armchairs, the large rug and the two end chairs are put away (they stay under **In my home → Removed**). The wardrobes open in their chosen finishes: taupe in bedroom 1, oak fronts in bedroom 2, the shower room and the recess, and an oak frame with oak fronts in the office. The side table by the lamp is sage green.

### Additional furniture references

The first six catalog pieces use the linked configurations. Dimensions are width × depth × height in centimetres. The models are approximations built for layout planning.

- [Mokee Mini cot, Cachemire](https://mokee.fr/products/mini-lit-bebe-60-x-120-cachemire) measures 64 × 125 × 84 and takes a 60 × 120 mattress. The base is drawn in a middle position of its seven. It replaces the single bed in bedroom 2 and stands along the office wall, clear of the door.
- [Bleuu Studio Oiseaux, bordeaux](https://www.smallable.com/fr/product/tapis-oiseaux-bordeaux-bleuu-studio-444877) is drawn in the 100 × 130 size, 1 cm thick (the range also has 120 × 170). The six birds follow the brand's other colourways, in bordeaux tones on a cream ground; the shop page for this colour could not be read, so the tones are an assumption.
- [Tikamoon Magda 50’s 2212](https://www.tikamoon.com/art-buffet-en-acajou-magda-50s-200-cm-2212.htm) measures 200 × 42 × 81 cm with 33 cm angled legs, two sliding doors and four drawers. The [static model](assets/furniture/tikamoon-magda.ivry) approximates the mahogany colour, front layout and handles.
- [Vintage sideboard](assets/furniture/vintage-sideboard.ivry) under Storage is reconstructed from a photo. Its estimated 240 × 45 × 75 cm dimensions are provisional. The wood and drawer pulls can be recoloured separately.
- [The Masie Viola](https://www.themasie.com/fr/acheter-lot-de-4-chaises/225832-pack-4-chaises-de-salle-a-manger-en-metal-et-tissu-viola.html?id_c=790439) in Nori green (225832-790439-fr) measures 46 × 48 × 75 cm per chair with a 42 cm seat height. Tap four places or cancel early. Each chair moves and recolours separately. [Single chair asset](assets/furniture/chair-viola.ivry).
- [IKEA ÄNGSJÖN / BACKSJÖN 296.294.44](https://www.ikea.com/fr/fr/p/aengsjoen-backsjoen-meuble-lavabo-avec-tiroirs-vasque-motif-chene-s29629444/) measures 60.2 × 47.5 × 68.8 cm. Find the wall-hung oak-effect vanity under Storage. The [standalone asset](assets/furniture/ikea-angsjon.ivry) uses the cabinet base as its origin and is separate from design JSON. It leaves 16.2 cm beneath the cabinet. Select Bathroom · SDB vanity and basin to move or remove the original unit with its tap. The wall tiles, mirror and lamp stay in place. Its rim sits at 85 cm above the floor, with closed drawers and no tap. The bowl and handles follow the product photos.
- [IKEA STORKLINTA 306.275.47](https://www.ikea.com/fr/fr/p/storklinta-commode-6-tiroirs-motif-chene-30627547/) measures 140 × 50 × 75 in oak effect: two columns of three drawers with grip gaps instead of handles. It stands against the bedroom 1 wall of bedroom 2.
- [BoConcept Carmo 412030023165](https://www.boconcept.com/fr-fr/p/carmo/4123002-10:416_sofaleg_1-14:3165/) measures 232 × 91 × 71. Seat height is 42, arm height 71 and feet 5. The single arm is on the left when viewed from the front. Upholstery approximates Skagen green 3165.
- [Ligne Roset Togo petite banquette](https://www.ligne-roset.com/fr/p/canapes/petite-banquette-togo-1178) measures 131 × 102 × 70. Its two-seat cushion reaches 38 at the front. The upholstery starts in red.
- [Benuta Beads beige](https://www.benuta.fr/tapis-de-laine-beads-beige-60005959-21101.html?selected_size=11026) uses size 11026, SKU 60005959-21101-11103, measuring 160 × 230. The published thickness range is 11–20 mm. The model uses 15 mm.

## Furniture generation skill

Use the repository skill [ivry-furniture](.agents/skills/ivry-furniture/SKILL.md) with a product link, drawing, photos or a GLB. For example, “Use $ivry-furniture to create a package and preview for this chair in natural oak.” The skill includes a Blender example and a packaging script. The resulting .ivry archive is a portable model package. The current Designs importer accepts design JSON only. Ask for native catalogue integration to add the item to this build.
