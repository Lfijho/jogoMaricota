# Namorada RPG — Master Enhancement Plan
## Game Dev Senior Vision: turning "cute" → "cinematic"

---

## Design Pillars

1. **Emotional Polish** — every interaction should feel like a small gift to the player
2. **Atmospheric Depth** — the city breathes with light, particles, NPCs, and sounds
3. **Discovery Joy** — scattered collectibles reward exploration between visits
4. **Cinematic Climax** — the finale should feel like a short film, not a text screen

---

## Chunks Overview (5 major deliveries)

### Chunk 1: Particle Engine + Collectible Hearts
**Goal**: Add a global particle system + 24 collectible hearts scattered across the map for extra discovery value.

**Files**:
- `src/systems/ParticleSystem.js` — NEW — lightweight particle engine
- `src/utils/CollectiblesData.js` — NEW — heart positions & spawn rules
- `src/scenes/CityScene.js` — MODIFY — spawn hearts, collect on overlap, emit particles
- `src/scenes/UIScene.js` — MODIFY — add heart counter (icon + count)
- `src/systems/SaveManager.js` — MODIFY — persist `collectedHearts` Set
- `src/utils/AssetGenerator.js` — MODIFY — generate `heart`, `particle_star`, `particle_confetti` textures
- `src/systems/AudioManager.js` — MODIFY — add `playCollect()` (triangular chirp)

**Specification**:
- `ParticleSystem` is a simple class instantiated once per scene. It has a pool of reusable `Phaser.GameObjects.Image` objects. `emit(config)` spawns particles: `{x, y, count, speed, spread, lifespan, color, gravity, scale, textureKey, blendMode}`.
- Hearts: 24 hearts spread across the 60×40 map (avoiding roads/buildings). When player gets within `TILE_SIZE*1.2`, heart plays a tween (scale up + fade out), spawns burst particles, plays collect sound, saves to SaveManager, updates UI counter.
- UI: small heart icon + `3/24` text in the top-left area (opposite to the `N/8` counter, which stays top-right).
- Save format extends to `{visited: [...], hearts: [...]}`.

**Acceptance Criteria**:
- Hearts are visible on the map, pulsating with slight vertical bob
- Walking over a heart collects it (tween + particles + sound)
- Collected hearts persist across reloads
- UI shows realtime heart count
- Particle burst prevents memory leaks (automatic cleanup after lifespan)

---

### Chunk 2: Living NPCs on the City Map
**Goal**: The city feels alive with 8 NPCs walking around, idling, and saying small things when interacted with.

**Files**:
- `src/entities/NPC.js` — NEW — NPC class with simple AI states (idle/walk/wander)
- `src/config/npcs.js` — NEW — data: name, sprite palette, route points, dialog lines
- `src/scenes/CityScene.js` — MODIFY — spawn NPCs, register interaction
- `src/utils/AssetGenerator.js` — MODIFY — generate 4 unique NPC sprites (diferentes roupas/alturas)
- `src/ui/InteractionBox.js` — OPTIONAL light adapt — maybe no change

**Specification**:
- 8 NPCs total. Types:
  - **4 Wanderers**: random walk within a radius, change direction every 2-4s, avoid buildings
  - **4 Pathers**: follow a simple loop path (3-4 waypoints), smooth movement
- Sprites: 12×16px, procedurally generated with variations (shirt color, pants color, hat or no hat, hair length). 4 unique palettes defined in npcs.js.
- Interaction: `ENTER` when within `TILE_SIZE*2` of an NPC shows an InteractionBox with a short friendly line (e.g. "Que friozinho gostoso hoje!", "Você viu o novo restaurante?"). NPCs have 1-3 lines cycled randomly.
- NPCs use Arcade physics, have collision with buildings (they don't walk through), and collision with player (block movement slightly? or maybe noclip for smoothness).
- Animations: same walk frames as Player, but slower movement speed (~40 px/s).

**Acceptance Criteria**:
- 8 NPCs visible and moving naturally on the city map
- NPCs avoid walking into buildings (collision group)
- Interacting shows a dialog line from that NPC
- NPCs resume their AI after interaction
- SaveManager does NOT need to track NPC state (they reset on re-enter)

---

### Chunk 3: Cinematic Dialogue System (Typewriter + Avatar + Typing Sound)
**Goal**: Dialogues feel like a narrative game, not a debug print.

**Files**:
- `src/ui/InteractionBox.js` — REWRITE — replace with full cinematic dialog box
- `src/scenes/CityScene.js` — MODIFY — pass speaker data to InteractionBox
- `src/scenes/InteriorScene.js` — MODIFY — pass speaker data to InteractionBox
- `src/config/locations.js` — MODIFY — add `dialog` array per location (with optional `speaker` and `avatarColor`)
- `src/systems/AudioManager.js` — MODIFY — add `playTyping()` (very short click/soft pop)

**Specification**:
- InteractionBox becomes a rich dialog UI:
  - **Panel**: dark semi-transparent rounded rect with top decorative hairline border.
  - **Avatar**: small 32×32px circle/sprite area on the left showing a tiny face/block of color that represents the speaker. Mariana = player colors block. NPC = their palette block. Location = themed color.
  - **Text area**: typewriter effect revealing characters one by one. `delay: 18ms` between chars, `40ms` after punctuation.
  - **Typing sound**: subtle soft pop (very low vol) on every character. Silence on space.
  - **Advance prompt**: small blinking ▼ at bottom-right when text finishes.
  - **Multiple lines**: if `text` is an array, show line by line, wait for ENTER/SPACE/tap to advance.
- Input: during dialog, `ENTER/SPACE/tap` either (a) skips typewriter if running, or (b) advances to next line, or (c) closes if last line.
- Auto-close removed — player must consciously dismiss the dialog. InteractionBox tracks `isShowing()` state and `isComplete()` state.
- Location `text` renamed to `dialog` (string or string[]). If string, behaves as 1-line. If array, sequential.

**Acceptance Criteria**:
- Typewriter effect is smooth and not annoying
- Typing sound plays per character (soft enough)
- Multi-line dialogs work sequentially
- Player can hold a key to fast-forward text
- Dialog does not close automatically; player dismisses it
- Avatar area is present (even if just a colored circle)

---

### Chunk 4: Visual Effects Layer (Vignette, Glow, Light Shafts)
**Goal**: The game looks premium with a subtle atmospheric post-process feel.

**Files**:
- `src/systems/EffectsManager.js` — NEW — manages overlay canvases/visual effects
- `src/scenes/CityScene.js` — MODIFY — register effects, apply vignette, spawn glow on lamps
- `src/scenes/InteriorScene.js` — MODIFY — apply interior lighting tint
- `src/scenes/MenuScene.js` — MODIFY — floating title letters
- `src/utils/AssetGenerator.js` — MODIFY — generate `glow`, `vignette`, `light_shaft` textures

**Specification**:
- **Vignette**: fullscreen radial gradient overlay (dark at edges, transparent in center). Applied in CityScene and InteriorScene with alpha 0.3-0.4. Creates natural eye focus. Uses `Phaser.GameObjects.Image` with a generated radial texture, depth 100.
- **Post glow on lamps**: each lamp post gets a soft circular light glow sprite behind it (blendMode ADD, alpha 0.4, small pulsation tween). Generated as soft radial gradient via Canvas.
- **Water reflection intensification**: in the Pier interior, water tileSprites get a subtle shimmer overlay sprite with animated UV offset (or simpler: additional small sparkle particles randomly spawned over water).
- **Title float effect**: MenuScene title letters individually tween in Y with staggered sine wave + subtle alpha pulse. Makes the title feel alive.
- **Screen flash**: briefly helpful when collecting hearts — not essential but nice.

**Acceptance Criteria**:
- Vignette is visible in city and interiors (not on menus/FinalScene)
- Lamp glows pulse softly
- Menu title has floating letter motion
- Effects do NOT tank FPS (target: 60fps on mid-range mobile)

---

### Chunk 5: Grand Finale — FinalScene + Menu Polish
**Goal**: The ending feels like a love letter exploded.

**Files**:
- `src/scenes/FinalScene.js` — REWRITE — full cinematic sequence
- `src/scenes/MenuScene.js` — MODIFY — enhanced stars, floating title, ambient particles
- `src/utils/AssetGenerator.js` — MODIFY — generate `firework`, `rose_petal` textures
- `src/systems/ParticleSystem.js` — MODIFY — support `burst` and `fountain` presets
- `src/systems/AudioManager.js` — MODIFY — add special finale music (richer, slower, more notes, chord progression)

**Specification**:
- **FinalScene** cinematic rewrite:
  - Background: deep romantic gradient (dark blue → purple → soft red at bottom, generated procedurally via Canvas).
  - **Phase 1**: "Depois de toda a jornada..." fades in over 2s. Breathing pause.
  - **Phase 2**: each line of the love message appears with dramatic typewriter (slower: 30ms/char). After each paragraph, small particle burst of soft colors.
  - **Phase 3**: at the climax (the most emotional line), fireworks begin in the background — procedural fireworks using particle bursts with gravity, colored radial explosions.
  - **Phase 4**: "pressione ENTER para recomeçar" fades after all lines done. On ENTER, final huge particle burst + fade to black → CityScene.
  - Rose petals drift slowly downward continuously during the scene (using ParticleSystem with slow gravity).
- **MenuScene polish**:
  - Stars get random twinkling with scale pulse (not just alpha).
  - Subtle ambient particles (soft dust motes) float upward.
  - Title creates a soft echo glow behind it.
- **Finale music**: extended scale, more chord progressions, slower tempo (60 BPM), includes a subtle sub-bass oscillator for warmth.

**Acceptance Criteria**:
- FinalScene feels like a mini cutscene, not a text overlay
- Fireworks are visible and varied in color
- Rose petals drift down the whole time
- Music in finale is different and more emotional
- Menu feels more premium than before
- Re-pressing Enter resets save and returns to CityScene cleanly

---

## Dependency Graph

```
Chunk 1 (Particles + Hearts)
├── depends on: AssetGenerator (add textures)
├── depends on: SaveManager (extend format)
├── depends on: AudioManager (add SFX)
├── depends on: CityScene, UIScene (integration)
└── produces: ParticleSystem.js, CollectiblesData.js

Chunk 2 (NPCs)
├── depends on: AssetGenerator (NPC textures)
├── depends on: CityScene (spawn + collision)
├── depends on: InteractionBox (dialog)
└── produces: NPC.js, npcs.js

Chunk 3 (Cinematic Dialogue)
├── depends on: AudioManager (typing SFX)
├── depends on: InteractionBox (rewrite)
├── depends on: locations.js (dialog data)
└── produces: enhanced InteractionBox.js

Chunk 4 (Visual Effects)
├── depends on: AssetGenerator (effect textures)
├── depends on: CityScene, InteriorScene, MenuScene (apply)
└── produces: EffectsManager.js

Chunk 5 (Finale + Menu)
├── depends on: ParticleSystem (burst, fountain)
├── depends on: AudioManager (finale music)
├── depends on: FinalScene (rewrite)
└── produces: enhanced FinalScene.js, MenuScene.js
```

**Build order**: Chunk 1 → Chunk 3 → Chunk 2 → Chunk 4 → Chunk 5
- Chunk 1 is foundational (ParticleSystem used by Chunks 2, 4, 5).
- Chunk 3 (dialog) can happen after Chunk 1 since it rewrites InteractionBox which NPCs use.
- Chunk 2 can happen after Chunk 3.
- Chunk 4 effects layer is independent but applies to city/interiors/menu.
- Chunk 5 builds on particle system + effects.

---

## Risk Mitigation

1. **Performance**: ParticleSystem must pool objects and auto-destroy, not create new GameObjects each frame. Limit max particles to 200 per scene.
2. **Mobile**: NPC count capped at 8, mobile gets 4. EffectsManager alpha reduced on mobile. Vignette can be disabled if FPS drops below 45.
3. **Save backward compatibility**: old saves only have `visited` field. SaveManager `load()` must detect old format and initialize `hearts` as empty array.
4. **Text overflow in dialog**: new InteractionBox wraps text. We keep text max 3 lines per dialog page.

---

## Appendices

### A. New Audio Specs
- `playCollect()`: triangular wave, tones [C6, E6, A6], 120ms each, envelope rapid attack/decay.
- `playTyping()`: white noise burst, 10ms, filtered 2kHz highpass, gain 0.08.
- Finale music: pentatonic base + added 3rd and 7th notes occasionally for harmonic warmth. 60 BPM, 24-note loop.

### B. New Palette Additions (constants.js)
- `particleWarm`: #ffb3c1, #ffd6a5, #fdffb6 (soft pink, peach, cream)
- `particleFiery`: #ff6b6b, #feca57, #ff9ff3 (firework colors)
- `nightVignette`: #000000 (used with alpha)
- `deepGradient`: generated in AssetGenerator (canvas gradient)

### C. Save Format v2
```json
{
  "visited": ["roister", "mesa_poa"],
  "hearts": [0, 3, 7, 12, 15, 22]
}
```

---

*Plan version: 1.0 | Author: Senior Game Dev Mode | Date: 2026-06-08*
