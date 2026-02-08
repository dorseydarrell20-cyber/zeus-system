# SKILL_CARD

- **Name:** WebGL Image Reveal Effect
- **Version:** 1.0
- **Category:** Animation / UI/UX / Unicorn Studio
- **When to use:** When you want to create reveal animations on images, hero sections, or portfolio pieces with smooth WebGL transitions
- **Inputs:** Source image, reveal mask/texture, animation parameters
- **Outputs:** WebGL-rendered image with reveal animation effect
- **Tools:** Unicorn Studio, WebGL shaders
- **Preconditions:** Unicorn Studio project, image assets
- **Steps (max 10):**
  1. Import image into Unicorn Studio canvas
  2. Create a reveal mask or use text as mask
  3. Configure WebGL shader settings
  4. Set up animation timeline
  5. Define reveal direction (left-to-right, center-out, etc.)
  6. Adjust easing and duration
  7. Add secondary effects (distortion, blur)
  8. Configure viewport/trigger settings
  9. Export as component or embed code
  10. Integrate into target platform (Framer, React, etc.)
- **Verify checklist:**
  - [ ] Image loads correctly
  - [ ] Reveal animation triggers on scroll/hover
  - [ ] Animation is smooth (60fps)
  - [ ] Mask aligns with design
- **Variations:**
  - **Safe:** Simple left-to-right reveal with no distortion
  - **Experimental:** Distorted reveal with particle effects, RGB shift
- **Common errors + fixes:**
  | Error | Fix |
  |-------|-----|
  | Animation stuttering | Reduce complexity, enable hardware acceleration |
  | Mask not aligning | Check canvas coordinates and viewport settings |
  | Export fails | Verify image format (PNG recommended) |
- **Darrell Taste Hooks:** Use subtle distortion, purple accent glow on reveal edge, smooth 0.8s duration
- **Snippets/templates:**
  ```javascript
  // Unicorn Studio reveal configuration
  {
    effect: "reveal",
    direction: "left-to-right",
    duration: 0.8,
    easing: "easeOutExpo",
    distortion: 0.3,
    accentColor: "#8b5cf6"
  }
  ```
- **Example prompt:**
  > "Create a WebGL image reveal effect with left-to-right animation, subtle purple glow on the reveal edge, 0.8s duration with easeOutExpo easing"

---

**Source:** Deeo Studio YouTube tutorial (O0vIwYbCx1U)
**Acquired:** 2026-02-04 via Signal Inbox (Mode B: Learn for Zeus)
