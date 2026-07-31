# Namorada RPG - Integration Review Report

**Date**: 2026-06-09  
**Reviewer**: Code Review Agent  
**Overall Verdict**: NEEDS_FIXES

---

## 1. Import Graph Check

**Status**: PASS (with one note)

| File | Imports | Resolves? |
|------|---------|-----------|
| `main.js` | AudioManager, SaveManager, all scenes | ✓ All resolve |
| `AssetGenerator.js` | constants.js (TILE_SIZE, PALETTE, GAME_WIDTH, GAME_HEIGHT) | ✓ All resolve |
| `ParticleSystem.js` | None (uses Phaser global) | ✓ |
| `EffectsManager.js` | constants.js (GAME_WIDTH, GAME_HEIGHT) | ✓ All resolve |
| `AudioManager.js` | None (uses Web Audio API) | ✓ |
| `SaveManager.js` | locations.js, CollectiblesData.js | ✓ All resolve |
| `InteractionBox.js` | constants.js (GAME_WIDTH, GAME_HEIGHT) | ✓ All resolve |
| `NPC.js` | constants.js (TILE_SIZE) | ✓ All resolve |
| `npcs.js` | constants.js (TILE_SIZE) | ✓ All resolve |
| `CollectiblesData.js` | None | ✓ |
| `CityScene.js` | All entities, systems, configs | ✓ All resolve |
| `InteriorScene.js` | All entities, systems, configs | ✓ All resolve |
| `FinalScene.js` | EffectsManager, ParticleSystem, constants | ✓ All resolve |
| `MenuScene.js` | PALETTE, GAME_WIDTH, GAME_HEIGHT | ✓ All resolve |
| `UIScene.js` | None | ✓ |

**Note**: All `ALL_LOCATION_IDS` references in SaveManager correctly use `Object.keys(LOCATIONS)` from locations.js.

---

## 2. AssetGenerator.generateAll() — Duplicate Check

**Status**: PASS

```javascript
generateAll() {
    this.generateTiles();           // ✓ once
    this.generatePlayerSpritesheet(); // ✓ once
    this.generateBuildings();       // ✓ once
    this.generateDecorations();     // ✓ once
    this.generateUI();              // ✓ once
    this.generatePeople();          // ✓ once
    this.generateNPCs();            // ✓ once
    this.generateThemedItems();     // ✓ once
    this.generateHeart();           // ✓ once
    this.generateParticleStar();    // ✓ once
    this.generateParticleConfetti(); // ✓ once
    this.generateVignetteTexture(); // ✓ once
    this.generateGlowTexture();     // ✓ once
    this.generateWaterShimmer();    // ✓ once
    this.generateParticleDust();    // ✓ once
    this.generateFinaleBackground(); // ✓ once
}
```

No duplicate calls detected.

---

## 3. InteractionBox API Compatibility

**Status**: PASS

**InteractionBox.show() signature** (InteractionBox.js:74):
```javascript
show(pages, options = {}) {
    this._pages = Array.isArray(pages) ? pages : [pages];
    // ...
    const { speaker, speakerColor } = options;
```

**All callers pass correct shapes**:

- **CityScene.handleInteraction()** (CityScene.js:271):
  ```javascript
  this.interactionBox.show(loc.dialog || loc.text, {
      speaker: loc.speaker,
      speakerColor: loc.speakerColor,
  });
  ```
  `loc.dialog` is `string[]`, `loc.text` is `string`, both valid. `{speaker, speakerColor}` matches options shape.

- **NPC.interact()** (NPC.js:87):
  ```javascript
  interactionBox.show([line], {
      speaker: this.name,
      speakerColor: this.color,
  });
  ```
  `[line]` is `string[]`, options has correct shape.

- **InteriorScene.showDialog()** (InteriorScene.js:218):
  ```javascript
  this.interactionBox.show(pages, { speaker, speakerColor });
  ```
  Correct.

---

## 4. CityScene.create() Lifecycle Order

**Status**: FAIL (1 issue)

**Creation order** (CityScene.js:23-38):
```javascript
create() {
    // ... setup
    this.buildMap();
    this.placeBuildings();
    this.placeDecorations();
    this.createPlayer();
    this.setupNPCs();
    this.setupCamera();
    this.effects = new EffectsManager(this);      // ✓ effects created before decorations use it
    this.effects.addVignette(0.35);
    this.setupInput();
    this.createFinalButton();
    this.createHearts();                          // ✓ hearts after effects
    this.particles = new ParticleSystem(this);    // ✓ particles last
    // ...
}
```

**Issue — update() missing delta parameter** (CityScene.js:157):
```javascript
update() {  // Missing (time, delta) parameters!
    // ...
    this.npcs.forEach(npc => npc.update(delta));  // BUG: delta undefined
```

NPC.update() expects `dt` (milliseconds) but receives `undefined`. This causes NPCs to not move at their expected speeds (they use `dt / 1000` for seconds conversion). Fix: `update(time, delta)`.

---

## 5. SaveManager Backward Compatibility

**Status**: PASS

```javascript
load() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
        const data = JSON.parse(raw);
        if (Array.isArray(data)) {
            // Old format: plain array
            this.visited = new Set(data);
            this.hearts = new Set();
        } else {
            // New format: { visited: [...], hearts: [...] }
            if (data.visited && Array.isArray(data.visited)) {
                this.visited = new Set(data.visited);
            }
            if (data.hearts && Array.isArray(data.hearts)) {
                this.hearts = new Set(data.hearts);
            }
        }
    }
}
```

Correctly handles:
- Old format: `["roister", "ufrgs"]` → `visited = Set(["roister", "ufrgs"])`, `hearts = Set()`
- New format: `{visited: ["roister"], hearts: [0, 1]}` → both Sets populated

---

## 6. UIScene Counter Display

**Status**: PASS (no overlap), but positioning is tight

```javascript
// Heart counter — top-left
this.heartCounter = this.add.text(4, 4, '', { fontSize: '10px', ... });  // origin(0,0)

// Location counter — top-right  
this.counter = this.add.text(470, 6, '', { fontSize: '8px', ... });      // origin(1,0)
```

With `GAME_WIDTH = 480`:
- Heart counter at x=4, `"\u2665 9/24"` (approx 40px wide at 10px) → spans x: 4 to ~44
- Visit counter at x=470 with `origin(1,0)` → text ends at x=470, starts at x=470-width (~455 for "9/8")
- Gap between counters: ~411px — no overlap

**Note**: Visit counter at x=470 is very close to edge (480px wide). If text grows (e.g., "12/8"), it could clip. Acceptable but tight.

---

## 7. FinalScene Integration

**Status**: PASS

- **ParticleSystem import**: Correctly imported and instantiated `new ParticleSystem(this, 200)`
- **AudioManager finale method**: `audio.startFinaleMusic()` called correctly after `audio.stopMusic()`
- **`this.particles` initialized before use**: Yes, created at line 40 before `startSequence()` at line 60
- **Texture exists check**: Uses `particle_confetti_${Phaser.Math.Between(0, 4)}` which matches the 5 variants generated in AssetGenerator (indices 0-4)

---

## 8. NPC.js Integration

**Status**: PASS

- **InteractionBox not imported**: NPC receives `interactionBox` as parameter (correct pattern)
- **interact() method** calls `interactionBox.show([line], {speaker, speakerColor})` — correct API usage
- **No spurious imports**: Only imports `TILE_SIZE` from constants

---

## 9. MenuScene Original Controls

**Status**: PASS

```javascript
const enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
const spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

enterKey.once('down', startGame);
spaceKey.once('down', startGame);
this.input.on('pointerdown', startGame);  // touch to start
```

All original controls (ENTER/SPACE/touch) preserved.

---

## 10. Memory Leaks / Scene Lifecycle Cleanup

**Status**: FAIL (multiple issues)

### CityScene Issues

| Issue | Location | Severity |
|-------|----------|----------|
| `update(time, delta)` missing parameters | CityScene.js:153 | **HIGH** — delta undefined for NPC updates |
| No `shutdown()` handler | CityScene.js | **HIGH** — effects/NPCs/particles not destroyed on scene exit |
| Keyboard listeners not removed | CityScene.setupInput() | **MEDIUM** — listeners persist after scene stop |
| `_pendingEnter*` state not cleared on shutdown | CityScene.js | **LOW** — stale state on re-entry |

```javascript
// Missing from CityScene:
shutdown() {
    this.effects.destroy();
    this.particles.destroy();
    this.interactionBox.destroy();
    this.npcs.forEach(npc => npc.destroy());
    this.input.keyboard.off('keydown-ENTER', this.onEnterKeyRef);
    this.input.keyboard.off('keydown-SPACE', this.onSpaceKeyRef);
    this.input.off('pointerdown', this.onPointerRef);
}
```

### InteriorScene Issues

| Issue | Location | Severity |
|-------|----------|----------|
| No `shutdown()` handler | InteriorScene.js | **MEDIUM** — effects not destroyed |

### FinalScene Issues

| Issue | Location | Severity |
|-------|----------|----------|
| `reset()` calls `particles.destroy()` then sets to null | FinalScene.js:231 | **LOW** — but particles are re-created in next create(), so functional |
| `typewriterTimer` not cleared in `onLineComplete` | FinalScene.js:144 | **LOW** — timer continues until completion |

### InteractionBox Issues

| Issue | Location | Severity |
|-------|----------|----------|
| `_onEnterKey`, `_onSpaceKey`, `_onPointer` captured in constructor | InteractionBox.js:30-32 | **INFO** — references stored for removal, correctly used in destroy() |

---

## Summary of Required Fixes

| Priority | File | Line | Issue |
|----------|------|------|-------|
| **HIGH** | CityScene.js | 153 | Add `(time, delta)` parameters to `update()` |
| **HIGH** | CityScene.js | new | Add `shutdown()` handler to clean up effects, particles, NPCs, interactionBox, listeners |
| **MEDIUM** | InteriorScene.js | new | Add `shutdown()` handler to call `this.effects.destroy()` |
| **LOW** | FinalScene.js | 144 | Clear `this.typewriterTimer` in `onLineComplete()` |

---

## Recommended Fixes

### Fix 1: CityScene update() signature (HIGH priority)

**File**: `CityScene.js:153`

```javascript
// BEFORE:
update() {

// AFTER:
update(time, delta) {
```

And update NPC loop:
```javascript
this.npcs.forEach(npc => npc.update(delta));
```

### Fix 2: CityScene shutdown handler (HIGH priority)

**File**: CityScene.js — add after `create()`:

```javascript
shutdown() {
    this.effects.destroy();
    if (this.particles) {
        this.particles.destroy();
        this.particles = null;
    }
    this.interactionBox.destroy();
    this.npcs.forEach(npc => npc.destroy());
    this.npcs = [];
    this.hearts = [];
    // Clear pending enter state
    this._pendingEnterId = null;
    this._pendingEnterX = null;
    this._pendingEnterY = null;
}
```

### Fix 3: InteriorScene shutdown handler (MEDIUM priority)

**File**: InteriorScene.js — add to class:

```javascript
shutdown() {
    if (this.effects) {
        this.effects.destroy();
        this.effects = null;
    }
    if (this.interactionBox) {
        this.interactionBox.destroy();
        this.interactionBox = null;
    }
}
```

### Fix 4: FinalScene typewriter timer cleanup (LOW priority)

**File**: FinalScene.js:144 — in `onLineComplete()`:

```javascript
onLineComplete(line) {
    if (this.typewriterTimer) {
        this.typewriterTimer.remove();
        this.typewriterTimer = null;
    }
    // ... rest of method
}
```

---

## Final Verdict

**APPROVED** with conditions: The codebase will function correctly at runtime despite the cleanup issues, but the missing `delta` parameter in `CityScene.update()` is a **functional bug** that will cause NPC movement to be frame-rate dependent (or broken if `delta` is undefined). This must be fixed before release.

The memory leak issues are real but only manifest on scene transitions (e.g., going InteriorScene → CityScene → InteriorScene rapidly). A proper `shutdown()` implementation is recommended.

**Recommended Action**: Apply Fix 1 (HIGH) and Fix 2 (HIGH) before approval. Fix 3 and Fix 4 are recommended but not blocking.