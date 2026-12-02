# Ivry · Atelier Canut

Interactive 3D reconstruction of a Lyon canut apartment based on the ASEPT PRO ind. 1 plan and 3D views dated 12 October 2026.

Open `index.html` directly, or visit the GitHub Pages URL after enabling **Settings → Pages → Deploy from a branch → main → / (root)**. The root page embeds its scripts, styles, and cropped plan, so Pages needs no build step.

The editable source is in `dist/`. To run it locally:

```sh
python3 -m http.server 4173 --directory dist
```

Then open <http://localhost:4173>.

## Introduction: the apartment in its building

The page opens on the neighbourhood: terraces of canut buildings on the slopes of the Croix-Rousse, the two white towers across the side street and the Rhône beyond. The camera flies down to the corner building and the apartment is picked out on its façades (second floor: five tall windows on the street and one round the corner). The building then comes apart like an exploded drawing. The roof and the floors above lift away, the floors below drop, the rest of the block folds into the ground, and only the apartment is left in the usual overview.

- It plays once per browser tab. **Skip intro** or Esc ends it; **Views → Play the introduction** replays it. `?intro=0` in the address skips it and `?intro=1` forces it; it does not autoplay when the system asks for reduced motion.
- The apartment's storey in the building is the real model, so its own windows, and its lamps at night, show through the façade. The other floors repeat its window positions.
- The surroundings are a schematic massing drawn from aerial views, not a survey: building heights, roofs, the side façade's blind bays, the towers and the river are approximate.



The model fills the window. A top bar holds the view tools (**Views**, **Walk**, **Cut**, **Display**, **Light**), a side panel holds the editing tabs (**Finishes**, **Furniture**, **Space**, **Plan**), and a camera ball sits at the bottom right. On phones the panel becomes a bottom sheet: tap a tab to open it, tap it again to close it.

- **Click anything to select it.** Furniture and the person show a blue frame, a floating toolbar (turn, edit, put back, deselect) and a round handle. Walls, floors, joinery, worktops and ceilings open their finishes, with quick colours beside the click.
- **Drag the selected piece** to move it across the floor. Drag the round handle around it to turn it (5° steps; hold Shift for free rotation). **Press and hold** any piece to grab it without selecting it first. Every other drag orbits the camera.
- Arrow keys nudge 10 cm (Shift: 1 cm), R turns 15°, Ctrl/⌘+Z undoes, Esc deselects. Furniture movement is freeform; compare the floor plan when checking clearances.
- **Double-click** a point to fly there. Room labels are buttons too.

### Camera ball

The ball at the bottom right is a thumbstick: push it and the view keeps orbiting that way, release and it springs back. It also works as a compass. The N, E, S and W markers and the ▲ top marker follow the real camera, and tapping one brings that side to the front (▲ gives a top view). In walkthrough the ball turns your head instead. When it has keyboard focus, the arrow keys steer it.

### Plan and kitchen (architect's PRO ind. 2)

The model follows the architect's project plan (PRO ind. 2, 1:50), shown in the Plan tab. Room widths along the façade are 2.915, 2.695, 2.72 and 5.125 m with 10 cm partitions; the outer walls stand outside these dimension lines. The entry and bathroom box, its ceiling and the fitted joinery are 2.55 m high (designs saved with the former 2.90 m default load at 2.55 m).

The kitchen follows the architect's views: oak base units 64 cm deep with a blue-grey linoleum worktop on a birch-ply edge, a 4 cm upstand and 5 × 5 cm white tiles up to sand-coloured wall cupboards, an undermount sink with a swan-neck tap, the induction hob with the oven under it, and an 86 × 184 cm peninsula against the window wall, 1 m in front of the run. The 64 cm deep tall cupboard facing the kitchen has three columns of handleless doors with full-height round oak pulls; the bookcase facing the living room has open shelves every 40 cm over four doors. The worktop and wall cupboard finishes can be changed under Finishes (Worktops, Kitchen · wall cupboards, Kitchen · splashback).

### Bathrooms and WC (architect's plan and views)

Positions come from the plan's written dimensions; colours and details from the architect's views.

- **Box layout:** WC 118.5 cm | wall | ML cupboard 63.5 | 77.5 | bath 70 | 9 cm wall to the kitchen. A 19 cm lining stands in front of the north wall.
- **Bathroom (SDB):** bath 70 × 160 along the kitchen wall with its mixer and hand shower at the north end; above the head of the bath the lining stops at 1.20 m, leaving a blue tiled niche. Cream tiles north and south, the bath wall blue to 1.20 m and warm grey above, sky-blue floor. Towel ladder (50 × 82 cm) on the north wall. The ML cupboard has a full-height oak door with a round pull. South of it, the 48 × 77 cm basin niche: oak cabinet, pale-blue top, vessel basin, wall spout and mixer, blue tiles 40 cm up on three sides, mirror and globe light, painted walls.
- **WC:** 35 cm duct at the back, white to 1.20 m with an oak cupboard above, wall-hung pan, small hand basin on the east wall by the door, terrazzo floor.
- **Shower room (SDE, off bedroom 1):** 0.98 m wide at the door, 1.20 m in front of the basin, 1.56 m in the shower. The 85.5 cm shower sits behind a 10 cm tiled wing wall with its entrance beside it, on a tray raised 10 cm; mixer and head on the wing wall. The vanity is 22 cm deep along the wall and runs back into a 58 cm recess under the basin (door, two drawers, door; dark linoleum top; terracotta tiles 30 cm up; mirror and light bar in the recess). A tall white cupboard fills the second recess. Towel ladder on the south wall. Cream tiles to 2.10 m, white above; terracotta floor.
- **Bedroom 1:** open to the shower room above a 2.60 m wall. Against it stands the cream wardrobe (doors of 50, 50, 50 and 26 cm, 67 cm deep) between a 25 cm filler and a 7 cm end wall; the 82.5 cm gap beside it is the way in. An oak ledge runs along the wall behind the bed.

Every tile colour can be changed under Finishes. Finishes still at an earlier default take these colours; ones you chose are kept.

### The person

The person is a scanned, rigged 3D model (Renderpeople "Sophia", animated idle), converted from the supplied FBX to `dist/models/person.glb` (1.8 MB: 9,400 vertices, 2048 px colour texture, 20 s idle at 15 frames a second). `dist/scanned-person.js` plays her idle when she stands and poses walking, running and sitting on her own skeleton: the scan's rest pose has crossed legs and a hand on the hip, so a straight standing pose is derived from it once, and the gait of the drawn figure is applied to her bones. Her clothes and hair are those of the scan, so the colour controls for the person no longer apply.

A second person, Nathan (Renderpeople, animated walk), sits on the living-room sofa by default (`dist/models/person-nathan.glb`, 1.7 MB). His rest pose is a T-pose, so his standing pose is derived from it; he walks with his own recorded walk, timed to the ground he covers, and runs with the drawn gait. In Play, **C** (or Tab, or the button at the top left) switches between Sophia and Nathan; the person left behind stays as they were, seated or standing, and is solid to walk around. Selecting a person before pressing Play starts with that person. Each person's place and pose (standing, or seated at a seat height) are saved with the layout.

The model loads beside the page (`models/`). If it cannot be loaded, for example when `index.html` is opened directly from disk, the earlier drawn figure is shown instead.

Licence: the model is Renderpeople content. Check their licence terms before publishing it, as the model file can be downloaded from a public site.

### Play: walk her through the apartment

**Play** in the top bar puts you behind the figure, in third person. **W A S D** (Z Q S D on a French keyboard) or the arrow keys walk, **Shift** runs, dragging looks around, the wheel moves the camera closer or further, **E** acts on what is in reach and **Esc** leaves. On touch screens a stick at the bottom left walks (push it fully to run), dragging looks, and the action button shows what can be done.

- **Contact:** she is stopped by walls, doors and furniture and slides along them; below hip height (sofas, tables, chairs) a body squeezes 7 cm closer, as one turns sideways to pass. Standing up steps onto the nearest spot where the body fits, and a body caught in a gap it cannot fit (for example after furniture is moved onto it) is moved to the nearest free spot; she steps up onto low things such as the shower tray. The camera comes closer rather than pass through a wall. Contact is rebuilt from the model, so moved or copied furniture counts.
- **Camera:** as in third-person games, it sits over her right shoulder at chest height, looks a little ahead when she moves, and swings back behind her as she walks unless you have just looked around (drag or stick). It eases in and out smoothly and widens slightly when running. The outer walls stop it (it then looks down over her a little more); it stays under each room's ceiling. Anything inside the apartment that would hide her is cleared: walls and tall joinery between the lens and her are lowered, and furniture or door leaves in the way are hidden until the view is clear. Only what actually crosses a sight line from the lens to her head, hips, arms, hands or feet is cleared, so walls beside or behind her stay up. The side panel steps aside while playing.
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

As on the architect's view from above: the corridor walls and its doors are deep red, the entry is yellow, and the entry has a three-door oak cupboard (151 cm) against the back of the bookcase. Each wall face can be recoloured under Finishes; faces you had already coloured are kept.

### Room names

Room names and areas are hidden by default. Switch them on under **Display → Room names & areas**, or press **L**. The choice is remembered on the device.

### Camera scrollbars

Two scrollbars frame the 3D view. The one along the bottom turns the camera right round the point it is looking at, keeping its distance and height. The one up the right-hand side is a lift: it only changes the camera's height (30 cm to 30 m, on a scale where the middle is ceiling height), keeping its place and the direction it looks in. Both follow the camera when it is moved any other way.

As in most 3D viewers, one finger (or the left button) has one job and two fingers (or the right button) the other. The tool button above the zoom buttons switches a drag between turning the view and moving it across the floor. Pinch or scroll zooms towards the pointer; double-tap or double-click goes closer to that spot. Drag the thumb, press the track to jump there, or use the arrow keys when a bar has focus. They are hidden in walkthrough.

### Section cut

**Cut** slices the model with a plane that faces the camera at the moment it is created. After that the plane keeps its orientation: it only moves **forward or backward**, with the slider, the − / + buttons (hold to keep moving), the orange handle in the model, the mouse wheel over the bar, or the `[` and `]` keys. Cut faces are filled dark, as in a drawn section, and what is cut away casts no shadow.

- **Upright** (on by default) stands the cut vertically along the camera's heading, snapping square to the walls when within a few degrees; from a top view it becomes a plan cut 1.20 m above the floor. Turn it off to match the exact camera tilt.
- **Flip** shows the other side, **Re-aim** cuts again from the current view, and **Remove** (or the Cut button) deletes it.
- While a cut is active, automatic wall cutaways are suspended so the section is true. The cut is a local viewing aid; it is not saved or shared.

### Light and rendering

The sun stands where it really is over the building. **Light** follows the current date and time in Lyon by default (**Now**), or shows any moment you choose: a time slider, a date field with solstice and equinox shortcuts, and Morning, Midday, Golden hour and Evening, which are worked out from that day's sunrise and sunset. The menu states sunrise, sunset and where the sun is. Daylight enters through the real window openings; after sunset the sky darkens and the pendants and floor lamp come on.

The sun is worked out for the apartment's own coordinates, set as `SITE` in `dist/building-intro.js`. The street façade is taken to face 172° (just east of due south), read from the building on the map; **Light → Orientation** adjusts it, and the camera ball's compass follows. `?date=2026-06-21&time=15:30` in the address pins a moment.

**Realistic** rendering adds ambient occlusion, finer shadows and multisampling; **Fast** is lighter and is the default on touch devices. If frames stay slow the app first skips occlusion while moving, then switches to Fast. `?quality=high|standard` forces a setting.

Rendering is on demand: the picture is redrawn only when something changes. Finishes are procedural and true to scale (12.5 cm parquet boards, veneer on joinery, sawn timber overhead, fine plaster), projected in metres so they stay consistent across split or cut-away walls.

### The person

A young woman, 1.65 m tall with long brown hair, stands by the kitchen island as a scale figure. She can be moved and turned like furniture, switched between **Standing** and **Sitting**, hidden under **Display → Person**, and recoloured part by part (hair, jumper, jeans, shoes, skin). Her pose and colours travel with the design.

Layout and material choices save in browser storage.

Printed widths from the plan guide the model. The entry and bathroom box has a 2.55 m plasterboard ceiling; the kitchen/living area reaches 4.00 m with a main beam and timber joists. Beam section, joist spacing and furniture sizes are illustrative and should not be treated as survey dimensions.

The windows are drawn from a photograph of the rooms during the works, not from measurements. Their widths come from the plan; the glazing runs from about 0.90 m to 2.90 m above the floor. Each has two opening leaves with a grid of small panes at the top, a tall pane and a shorter one below; the wide windows (about 1.70 m) add a fixed side light at each end, the narrow ones (about 1.20 m) do not. The kitchen window has the same design but starts at 1.10 m, above the worktop. The pattern lives in `dist/window-pattern.js` and is reused on the façades in the introduction. The same goes for the person, the lamps, rugs and plants, the sun path and the plain ceilings over the bedrooms and hall.

Three.js, OrbitControls and the add-ons in `dist/vendor/addons` (r170: EffectComposer, GTAOPass, OutputPass, RoomEnvironment and their shaders) are copyright the Three.js authors and licensed under MIT. See <https://github.com/mrdoob/three.js/blob/master/LICENSE>.


## Save, export and shared editing

**Save & share** provides a complete JSON export/import and automatic local drafts in IndexedDB, including furniture, finishes, uploaded textures and ceiling heights. JSON exports can be imported on another device. PNG exports are pictures only.

GitHub Pages serves the application. Supabase stores one shared apartment design. Everyone who can access the page can read and save it; there is no sign-in or editor restriction. Shared saves are explicit. Visitors check for new revisions every 10 seconds while the page is visible. A newer shared revision never silently overwrites an unsaved local draft: load the latest version or explicitly replace it. Export a draft before replacing it if you want a separate copy.

Setup:

1. Run `supabase/schema.sql` in the project's Supabase SQL Editor.
2. Set the project origin and **publishable** key in `dist/shared-config.js`. A legacy anon key is also supported. Never use a secret or service-role key.
3. Run `npm test` and `npm run build`, then publish the updated root `index.html` to GitHub Pages.
4. Open **Save & share**, save the first shared design, and check it from another browser.

The SQL keeps previous shared revisions in `app_private.ivry_history`, accessible to the project administrator. Writes use an atomic revision check. Local drafts remain available when the connection fails. This is shared snapshot editing, not simultaneous per-object merging.

Rebuild the standalone page after editing any source in `dist/`:

```sh
npm run build
```


## Walkthrough

Choose **Walk** in the top bar for an eye-level visit. Click the small floor dots, spaced about half a metre along the room and corridor routes, to jump, or use **Jump to** to enter another room. Drag (or swipe) to turn your head; the camera ball and the arrow keys also turn the view. Scroll or use +/− to change the field of view. **Exit walkthrough**, Esc, or another view returns to orbit controls.

Walls and ceilings remain full in walkthrough mode. Points hidden by walls are not shown, and points occupied by moved furniture are disabled. Navigation is local to each visitor and does not change the shared design.


## Individual wall and bathroom colours

Click a wall face in the model, or pick a named one under **Finishes → Surface**. Dragging still orbits the camera. Opposite sides of partitions and room sections of long walls have separate finishes. The kitchen wood cladding also has its own finish.

The SDB bathroom and SDE shower room have separate floor and wall palettes, including the shower recess returns and the ML cupboard return. Tiles are 50 × 50 mm with 2 mm grout; their world-space grid stays the same size during cutaways and ceiling-height changes. Custom colours leave the grout neutral.

Colours are included in automatic local recovery, JSON export/import and **Save & share → Save shared design**. Older designs inherit their previous plaster finish on the new wall faces. Repeated uploaded textures use validated references to avoid inflating exports. The update needs no Supabase schema changes.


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
- **Side table and lamp**: a small, low round green table (25 cm high) by the sofa carrying a white table lamp after the medium Pipistrello: 40 cm across, 50–62 cm tall (shown at 56 cm). It lights up in the evening.
- **Living-room sofa**: three-seat lounge sofa, 198 × 99 cm, 83 cm high with its back cushions, seat at 40 cm, 6 cm armrests, on slim metal legs, in light beige.
- **Window-side armchair**: armless folding chair in rust corduroy on wooden legs, 77 × 89 × 80 cm. Its shape follows the owners' photographs; only those three dimensions were given.

### The selected piece's menu and groups

Selecting a piece opens its menu at the right of the view (a strip above the panel on phones): turn, edit, group, duplicate, delete, original place.

**Group** links pieces so they move and turn together: press Group, tap the other pieces (or their names in the list), then Done. Tapping a member again takes it out; Shift-click does the same without the button. **Ungroup** undoes the whole group. The dining table and its six chairs are one group by default. Groups are saved with the layout.

### Delete, duplicate and put back

Select a piece, then use the copy and bin buttons on its toolbar, **Duplicate** / **Delete** in the Furniture tab, or the keyboard (Ctrl/Cmd+D, Delete or Backspace). A copy appears beside the original, already selected so it can be dragged into place; it has its own colours and can itself be copied or deleted. Up to 40 copies are kept. Deleting a standard piece moves it to a **Removed** group at the foot of the furniture list, where **Put back** restores it; deleting a copy removes it for good. **Undo** reverses either. The person is hidden rather than deleted (Display → Person). Copies and removals are part of the layout: they are saved on the device, exported, and shared like positions. Designs saved before this, including ones that still list the two former end chairs, load unchanged.

Click a piece in the model, or choose it in the **Furniture** list (which also flies the camera to it). Choose **Wood & frame**, **Upholstery / fabric**, or **Bedding / scatter cushions** where available, then use the colour picker, swatches or saved colours. Only the selected piece changes. **Restore colours** restores that piece’s original palette independently of its position. Colour overrides are included in automatic local saves, JSON exports and explicit shared saves. Older designs load with the new default furniture palette. No database migration is required. In walkthrough, arrow keys keep turning the head; Esc deselects furniture before exiting.


## Kitchen counter stools

Three counter stools stand on the living-room side of the kitchen peninsula, whose worktop overhangs that side by 20 cm so the seats tuck under it. They follow the supplied product sheet: 88 cm overall height, 67 cm seat height with a 3 cm cushion, 43.5 × 41 cm seat, 40 × 20 cm backrest, 48 × 51 cm leg footprint and footrest at 19.5 cm. They have a sage-green metal frame, rust seat and mustard velvet backrest. Each stool can be moved like other furniture. Its **Metal frame**, **Upholstery / fabric** and **Backrest** colours can be changed separately. Older local drafts, JSON exports and shared designs still load; stools missing from them appear in their default place.


## Navigating the 3D model

- **Zoom at the cursor:** the scroll wheel or trackpad pinch zooms toward the point under the pointer, not the screen centre.
- **Views** in the top bar lists the camera presets and a close 3/4 view of each room; Home returns to the overview.
- **Panning** (right-drag, two fingers, or WASD/arrow keys) slides across the floor. It stops at the apartment's edges, so the model can't be lost. Q/E turn the view.
- **Display** holds the wall cutaway and ceiling modes and the toggles for furniture, the person, room labels, dimension guides and ceiling zones.
- **Reset all finishes** is at the bottom of Finishes and asks for confirmation before resetting colours.


## Source layout and tests

`dist/app.js` builds the model and wires the interface. Focused modules sit beside it: `render-pipeline.js` (lighting, occlusion, section fill), `solar.js` (sun position and civil time), `daylight.js`, `building-intro.js` (the neighbourhood and the opening sequence), `textures.js`, `surface-materials.js`, `section-cut.js`, `view-joystick.js`, `view-sliders.js` (the camera scrollbars), `character-model.js`, `furniture-models.js`, `walkthrough.js` and the design format and sharing modules. `scripts/build.py` inlines everything, including the Three.js add-ons, into the root `index.html`; keep each `import` on one line and one `export` per declaration so it can do so.

`npm test` covers the geometry, the design format and sharing, the walkthrough, and the pure logic of the section cut, the camera ball, the sun and daylight model, the introduction's timeline and the scale figure.
