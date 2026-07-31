# Taste (Continuously Learned by [CommandCode][cmd])

[cmd]: https://commandcode.ai/

# communication
- Communicate in Portuguese (Brazilian Portuguese). Confidence: 0.60

# phaser
- Avoid scene-owned overlay tweens for transitions (TransitionManager) — if the scene is stopped/destroyed before the tween callback fires, the callback never runs, leaving the other scene permanently paused. Use direct scene.pause()/resume()/stop() instead. Confidence: 0.70
- Never call scene.stop() on a scene that is still on the call stack (e.g., from within its own update loop or a resume handler invoked synchronously during another scene's update). Instead, set a flag in the event handler and defer the stop() to the next frame's update() of the scene doing the cleanup. Confidence: 0.70
- When transitioning to a new scene from within update(), use time.delayedCall() with a small delay to escape the current update cycle before calling scene.start(), avoiding mid-update scene lifecycle corruption. Confidence: 0.70
- Prefer permanent, always-present interaction points on the map for triggering scene transitions — do not conditionally spawn them based on game state (e.g., "show after N visits"), as that creates concurrent logic paths in update() that race with each other. Confidence: 0.85
- For the most reliable scene transitions, use camera.fadeOut() + camerafadeoutcomplete event + scene.start() — this fires between frames, completely outside the update cycle, and is the pattern proven by MenuScene. Confidence: 0.75

# visual-style
- FinalScene should use simple static text without graphics/Bezier heart diagram, fadeIn, or complex animations — the heart diagram rendering causes the scene to fail (black screen). Confidence: 0.75

# interior-design
- Each interior type must be visually distinct and thematically immersive — avoid generic/identical layouts across different location types. Use unique decorative elements (flags, statues, color palettes, lighting) that match the location's theme. Confidence: 0.70
- Restaurants should have differentiated vibes: Asian restaurants get flags/lanterns/statues, Italian gets warm trattoria feel, darker/intimate restaurants get dim lighting and moody palette. Confidence: 0.65

