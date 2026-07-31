# Namorada RPG - Codebase Analysis

## Overview
Namorada RPG is a charming Phaser 3 game that tells a love story through exploration of various locations in a city. The game features procedurally generated assets, a save system to track visited locations, and multiple scene types (overworld city, interior locations, menus, etc.). Built with modular JavaScript ES6 modules.

## Dependency Graph

### Core Files
```
index.html
  └── style.css
  └── src/main.js
      ├── src/config/constants.js
      ├── src/systems/AudioManager.js
      ├── src/systems/SaveManager.js
      ├── src/scenes/BootScene.js
      │   ├── src/utils/AssetGenerator.js
      │   └── src/config/constants.js
      ├── src/scenes/PreloadScene.js
      │   └── src/config/constants.js
      ├── src/scenes/MenuScene.js
      │   └── src/config/constants.js
      ├── src/scenes/CityScene.js
      │   ├── src/config/constants.js
      │   ├── src/config/locations.js
      │   ├── src/entities/Player.js
      │   │   └── src/config/constants.js
      │   ├── src/systems/InputManager.js
      │   ├── src/ui/InteractionBox.js
      │   │   └── src/config/constants.js
      │   └── (managers via game.registry)
      ├── src/scenes/FinalScene.js
      │   └── src/config/constants.js
      ├── src/scenes/InteriorScene.js
      │   ├── src/config/constants.js
      │   ├── src/config/locations.js
      │   ├── src/entities/Player.js
      │   │   └── src/config/constants.js
      │   ├── src/systems/InputManager.js
      │   ├── src/ui/InteractionBox.js
      │   │   └── src/config/constants.js
      │   └── (managers via game.registry)
      └── src/scenes/UIScene.js
          └── (SaveManager via game.registry)
```

### Key Dependencies by File

**src/main.js**
- Imports: constants.js, AudioManager.js, SaveManager.js, all scene files
- Exports: Phaser game instance

**src/config/constants.js**
- No imports
- Exports: TILE_SIZE, GAME_WIDTH/HEIGHT, MAP dimensions, player constants, CAMERA_LERP, FADE_DURATION, INTERACTION_DURATION, PALETTE object, tile type constants

**src/config/locations.js**
- No imports
- Exports: LOCATIONS object, ALL_LOCATION_IDS array, ENTERABLE_LOCATIONS array

**src/entities/Player.js**
- Imports: PLAYER_SPEED, TILE_SIZE from constants.js
- Exports: Player class

**src/scenes/BootScene.js**
- Imports: AssetGenerator.js, PALETTE from constants.js
- Exports: BootScene class

**src/scenes/PreloadScene.js**
- Imports: PALETTE, GAME_WIDTH, GAME_HEIGHT from constants.js
- Exports: PreloadScene class

**src/scenes/CityScene.js**
- Imports: TILE_SIZE, MAP_COLS, MAP_ROWS, MAP_WIDTH, MAP_HEIGHT, CAMERA_LERP from constants.js; LOCATIONS, ALL_LOCATION_IDS from locations.js; Player.js; InputManager.js; InteractionBox.js
- Exports: CityScene class

**src/scenes/FinalScene.js**
- Imports: GAME_WIDTH, GAME_HEIGHT from constants.js
- Exports: FinalScene class

**src/scenes/InteriorScene.js**
- Imports: GAME_WIDTH, GAME_HEIGHT, TILE_SIZE, CAMERA_LERP from constants.js; LOCATIONS from locations.js; Player.js; InputManager.js; InteractionBox.js
- Exports: InteriorScene class

**src/scenes/MenuScene.js**
- Imports: PALETTE, GAME_WIDTH, GAME_HEIGHT from constants.js
- Exports: MenuScene class

**src/scenes/UIScene.js**
- Imports: (SaveManager accessed via game.registry)
- Exports: UIScene class

**src/systems/AudioManager.js**
- No imports
- Exports: AudioManager class

**src/systems/InputManager.js**
- No imports
- Exports: InputManager class

**src/systems/SaveManager.js**
- Imports: ALL_LOCATION_IDS from locations.js
- Exports: SaveManager class

**src/systems/TransitionManager.js**
- Imports: FADE_DURATION from constants.js; PALETTE from constants.js
- Exports: TransitionManager class

**src/ui/InteractionBox.js**
- Imports: INTERACTION_DURATION, PALETTE from constants.js
- Exports: InteractionBox class

**src/utils/AssetGenerator.js**
- Imports: TILE_SIZE, PALETTE from constants.js
- Exports: AssetGenerator class

## Architectural Patterns

1. **Scene-Based Architecture** (Phaser Framework)
   - Each game state (Boot, Preload, Menu, City, Interior, UI, Final) is a separate Phaser.Scene
   - Scenes managed by Phaser's SceneManager with start/stop/pause/resume lifecycle

2. **Singleton Service Pattern**
   - AudioManager and SaveManager instantiated once in main.js
   - Shared across scenes via Phaser's game.registry (service locator pattern)

3. **Component-Based Entities**
   - Player class encapsulates sprite, physics, animations, and movement logic
   - Separation of concerns: Player handles its own state, scenes manage when to create/update it

4. **Data-Driven Configuration**
   - Location data (names, positions, types) in locations.js
   - Visual constants (colors, sizes, timing) in constants.js
   - Enables easy modification without code changes

5. **Procedural Generation**
   - All graphics and audio generated at runtime from code
   - Zero external asset dependencies
   - AssetGenerator.js creates textures, sprites, and audio parameters programmatically

6. **Event-Driven Input**
   - InputManager wraps Phaser's keyboard/touch/pointer systems
   - Provides unified interface for movement and action inputs
   - Supports desktop keyboard and mobile touch/joystick

7. **State Management**
   - SaveManager tracks visited locations in localStorage
   - UIScene displays progress counter (visited/total locations)
   - Game progression gated by visiting all locations

## Natural Extension Points

### Adding New Locations
1. Add location object to `src/config/locations.js` LOCATIONS
2. Add building generator in `AssetGenerator.js.generateBuildings()`
3. Add interior details in `InteriorScene.js.addDetails()` switch statement
4. Location will automatically appear in city map and be visitable

### Adding New Interior Types
1. Add new `interiorType` value to location in locations.js
2. Add corresponding case in `InteriorScene.js.addDetails()` method
3. Implement specific decoration/furniture logic for that type

### Adding New Player Features
1. Extend `Player.js.createAnimations()` for new animation states
2. Add new frame drawing logic in `Player.js.drawPlayerFrame()`
3. Update movement/logic in `Player.js.move()` as needed

### Adding New Audio
1. Add new method to `AudioManager.js` (follow existing patterns)
2. Call method from appropriate scene/event
3. Adjust gain nodes if needed for proper mixing

### Adding New UI Elements
1. Modify `UIScene.js` for persistent UI elements
2. Create new UI scenes for overlay/popup interfaces
3. Use `InteractionBox.js` for temporary feedback messages

### Adding New Interaction Types
1. Extend `InteractionBox.js` for different UI styles
2. Create specialized interaction classes for complex interactions
3. Modify `CityScene.js.onInteract()` or `InteriorScene.js.exitInterior()` logic

## Current State Assessment

### What Works Well
- **Complete Game Flow**: Boot → Preload → Menu → City → (Interior) → Final → restart
- **Procedural Asset Generation**: All graphics (textures, sprites, buildings) and audio (music, SFX, ambient) generated from code
- **Persistent Save System**: Tracks visited locations across browser sessions using localStorage
- **Cross-Platform Input**: Supports desktop keyboard and mobile touch with on-screen joystick
- **Scene Management**: Proper scene transitions with fade effects and resource cleanup
- **Location-Specific Interiors**: Each building has unique interior design based on its type
- **UI Feedback**: Interaction text boxes, location counter, animated title screens
- **Mobile Considerations**: Orientation warning, touch controls, responsive design

### Areas for Improvement / Incompleteness
1. **Location Messages**: Most locations have `interiorMessage: null` in locations.js - only UFRGS has a custom message
2. **Hardcoded Text**: FinalScene has Portuguese text hardcoded - could benefit from localization/i18n support
3. **Unused Assets**: Some procedurally generated assets may not be used in all locations (verification needed)
4. **Underutilized TransitionManager**: Exists but mostly unused - direct scene.start/stop calls prevail
5. **Limited Error Handling**: No fallback if asset generation fails
6. **No Audio Settings**: No volume controls, music/SFX toggles, or audio settings menu
7. **Simple Collision**: Uses rectangle-based collision; could benefit from tile-based precision for more complex maps
8. **No Game Settings**: No difficulty, brightness, or control customization options
9. **Code Duplication**: Similar furniture/person placement patterns repeated across location details
10. **Mixed Language Comments**: Some comments in Portuguese, some in English

## Configurable Data

### Visual & Gameplay Constants (`src/config/constants.js`)
- `TILE_SIZE`: Base unit for all positioning and sizing
- `GAME_WIDTH`, `GAME_HEIGHT`: Canvas dimensions (480x320)
- `MAP_WIDTH`, `MAP_HEIGHT`: World dimensions (960x640 = 3x2 screens)
- `MAP_COLS`, `MAP_ROWS`: Grid dimensions (60x40 tiles)
- Player movement: `PLAYER_SPEED` (80), `PLAYER_ACCELERATION` (600), `PLAYER_DRAG` (400)
- Camera smoothing: `CAMERA_LERP` (0.08)
- Timing: `FADE_DURATION` (800ms), `INTERACTION_DURATION` (2500ms)
- Extensive `PALETTE` object with RGB hex values for:
  - Sky, buildings, sidewalks, roads, windows, vegetation
  - UI colors, highlight colors, door/lamp colors
  - Player colors (skin, hair, clothes, shoes, glasses)
- Tile type constants: `SOIL`, `SIDEWALK`, `ROAD`, `ROAD_LINE`, `WALL`, `BUILDING`, `ROOF`, `DOOR`, `WINDOW`, `GRASS`, `TREE`, `WATER`, `FENCE`, `PATH`, `FLOOR_WOOD`, `FLOOR_TILE`, `COUNTER`, `TABLE`, `CHAIR`

### Location Data (`src/config/locations.js`)
- 8 locations with:
  - Unique `id` (roister, mesa_poa, puppi, garibaldi, troca_fig, ufrgs, asiana, rua_iluminada)
  - Display `name` and `text` (for interaction box)
  - `enterable` boolean (all true in current implementation)
  - `interiorType` (restaurant, street_corner, card_shop, university, pier)
  - Optional `interiorMessage` (only UFRGS has custom message)
  - Map coordinates (`mapX`, `mapY`) and dimensions (`width`, `height` in tiles)

### Procedural Asset Parameters (Implicit in AssetGenerator.js)
All generation methods contain hardcoded parameters that could be externalized:
- Building dimensions, colors, window/door patterns
- Decoration sizes, colors, placement patterns
- Character sprite colors and dimensions
- UI element dimensions and styling
- Themed items (flags, statues, lanterns, etc.) specifications

## Problematic Areas & Anti-patterns

### Code Quality Issues
1. **Long Methods**
   - `InteriorScene.addDetails()`: Very long conditional chain handling each location type
   - Multiple AssetGenerator generation methods exceed reasonable length
   - Suggestion: Extract location-specific details into separate methods or data-driven approach

2. **Magic Numbers**
   - Hardcoded coordinates in FinalScene.js for text positioning
   - Hardcoded furniture placement values in InteriorScene.js
   - Hardcoded distance buffers in CityScene.findNearbyLocation()
   - Suggestion: Extract to constants or configuration objects

3. **Inconsistent Naming/Style**
   - Mix of camelCase and underscored variable names in comments
   - Inconsistent comment languages (Portuguese/English)
   - Suggestion: Establish and enforce code style guidelines

4. **Tight Coupling**
   - InteriorScene heavily coupled to specific location IDs for detailing
   - CityScene.findNearbyLocation uses hardcoded distance thresholds
   - Suggestion: Use data-driven approaches or configuration maps

5. **Potential Performance Issues**
   - InteriorScene.update() runs water animation every frame regardless of visibility
   - Multiple tileSprite updates may cause unnecessary rendering work
   - Suggestion: Add visibility checks or optimize animation updates

6. **Code Duplication**
   - Similar table/chair placement patterns across multiple location details
   - Similar person placement loops in different locations
   - Suggestion: Extract common patterns into reusable helper methods

### Architectural Gaps
1. **Missing Abstraction Layers**
   - Direct Phaser API usage throughout could benefit from wrapper services
   - No clear separation between game logic and Phaser-specific implementation

2. **Limited Extensibility in Systems**
   - AudioManager has many hardcoded audio parameters
   - InputManager could benefit from more configurable control schemes
   - SaveManager is location-specific; could be generalized for other save data

3. **Incomplete Feature Implementation**
   - TransitionManager class exists but isn't fully utilized
   - Some location interiors feel like placeholders (null messages, similar layouts)
   - No post-game content or replay value beyond restarting

## Recommendations for Future Development

### Immediate Improvements
1. Extract location-specific interior details into data files or configuration objects
2. Replace magic numbers with named constants
3. Standardize comment language and style
4. Add basic error handling for asset generation failures
5. Implement the TransitionManager for smoother scene changes

### Medium-Term Enhancements
1. Create a localization system for text content
2. Add audio settings menu with volume controls
3. Implement tile-based collision for more precise movement
4. Add game settings (difficulty, graphics quality, control remapping)
5. Create more varied location interiors with unique gameplay elements

### Long-Term Vision
1. Consider entity-component-system architecture for game objects
2. Implement dialogue system for character interactions
3. Add quest or achievement system beyond location visitation
4. Consider modular scene loading for easier content expansion
5. Explore shader effects for enhanced visual presentation

## Conclusion
Namorada RPG demonstrates impressive technical accomplishment, particularly in its procedural generation approach and cohesive architectural design. The game successfully delivers a complete, polished experience with minimal external dependencies. With some refactoring for maintainability and expansion of content systems, it has strong potential as a foundation for future romantic narrative games or as a teaching example of procedural generation techniques.

The codebase shows careful attention to detail, thoughtful use of Phaser's capabilities, and creative problem-solving within the constraints of a personal project. Its strengths lie in its unified vision, consistent aesthetic, and the delight of discovering how everything is generated from code.
