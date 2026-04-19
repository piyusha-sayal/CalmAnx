# Design System Strategy: The Breathable Interface

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Digital Sanctuary."** Unlike traditional health apps that feel clinical or utility-driven, this system treats the mobile screen as a living, breathing space. We are moving away from the "grid of boxes" and toward a "landscape of elements."

The experience is defined by **Intentional Asymmetry** and **Tonal Depth**. By avoiding rigid symmetry, we mirror the organic nature of human emotion. We use overlapping layers and high-contrast typography scales to guide the eye through a narrative, rather than a checklist. The goal is to make the user feel held, not managed.

## 2. Colors & Surface Philosophy
This palette is rooted in warmth and "biological" tones. We prioritize low-arousal colors to reduce cognitive load.

### The "No-Line" Rule
**Strict Mandate:** Designers are prohibited from using 1px solid borders for sectioning or containment. 
Structure must be defined through:
- **Background Shifts:** Placing a `surface-container-low` component on a `surface` background.
- **Tonal Transitions:** Using the `outline-variant` at 10% opacity only when absolutely necessary for accessibility.
- **Negative Space:** Using the `xl` (3rem) spacing scale to separate conceptual groups.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers—like stacked sheets of handmade paper or frosted glass.
- **Base Layer:** The fixed linear gradient (`#F5F0EC` to `#E8F0EA`).
- **Secondary Layer:** `surface-container` for main content areas.
- **Interactive Layer:** `surface-container-lowest` (#ffffff) for cards that require immediate user focus.
- **Nesting:** Never place two surfaces of the same token value on top of each other. If a card sits on a section, the card must be `surface-container-lowest` while the section is `surface-container-low`.

### The "Glass & Gradient" Rule
To elevate the "out-of-the-box" feel, use **Glassmorphism** for floating elements (Bottom Sheets, Navigation Bars). 
- Use `surface` colors at 70% opacity with a `20px` to `40px` backdrop blur.
- **Signature Texture:** Primary CTAs should not be flat. Use a subtle linear gradient from `primary` (#456649) to `primary-container` (#8BAF8D) at 135 degrees to add "soul" and depth.

## 3. Typography
We utilize a dual-font strategy to balance editorial authority with approachable utility.

*   **Display & Headlines (Manrope):** Chosen for its geometric but warm structure. Use `display-lg` for daily check-ins to make the app feel like a premium journal.
*   **Body & Labels (Plus Jakarta Sans):** Chosen for its high legibility and modern, open counters. 
*   **The Editorial Scale:** We use an aggressive contrast between `headline-lg` and `body-md`. This creates a clear "Entry Point" for the eyes, reducing the anxiety of scanning dense information.

## 4. Elevation & Depth
Depth in this design system is "Atmospheric," not "Structural."

*   **Tonal Layering:** Avoid shadows for most cards. Instead, use the `surface-container-highest` to `surface-container-lowest` hierarchy to "lift" elements.
*   **Ambient Shadows:** For floating action buttons or high-priority modal alerts, use a shadow with a blur radius of `48px`, an offset-y of `12px`, and the color `on-surface` at 5% opacity. It should look like a soft glow, not a drop shadow.
*   **The Glassmorphism Depth:** When using glass layers, use a `0.5px` inner stroke of `white` at 20% opacity on the top and left edges to simulate a "light catch" on the edge of the glass.

## 5. Components

### Buttons
- **Primary:** Gradient-fill (`primary` to `primary-container`), `xl` roundedness (3rem), `body-lg` bold text.
- **Secondary:** `surface-container-high` background, no border, `on-surface` text.
- **Tertiary:** No background. Underlined with `primary` at 30% opacity.

### Interactive "Breathing" Cards
- **Rule:** No dividers. Use `md` (1.5rem) or `lg` (2rem) vertical padding to separate content.
- **Styling:** `surface-container-lowest` background, `md` (1.5rem) corner radius. Use a `primary-fixed` icon container for a soft touch of color.

### Insight Chips
- Use `secondary-container` (Lavender) for cognitive insights and `tertiary-container` (Rose) for emotional triggers. 
- Shape: `full` pill-style.

### Input Fields
- Avoid "Box" inputs. Use a "Soft Tray" approach: a `surface-container-low` background with a `24px` (md) radius.
- **Focus State:** Transition the background to `surface-container-lowest` and add a `2px` "Ghost Border" using `primary` at 20% opacity.

### Contextual Components: "The Mood Slider"
- A custom slider using a thick `surface-container-highest` track and a `primary` thumb.
- As the user slides, the background gradient of the app should subtly shift in saturation to reflect their input.

## 6. Do’s and Don’ts

### Do
*   **Use Generous Whitespace:** If a screen feels crowded, increase the margin from `16px` to `24px`.
*   **Embrace Duotone Icons:** Use Phosphor Duotone icons with the secondary color set to 20% opacity of the `primary` token.
*   **Layer Surfaces:** Use color shifts to create containers, never lines.

### Don’t
*   **Don't use 100% Black:** Always use `on-surface` (#1D1B19) for text to maintain the soft, organic feel.
*   **Don't use Emojis in Navigation:** Keep the structural UI sophisticated; reserve emojis only for user-generated content or success states.
*   **Don't use Harsh Corners:** Even for small elements like tooltips, the minimum radius is `sm` (0.5rem). High-level containers must always be `lg` (2rem).
*   **Don't use Traditional Dividers:** If you feel the need to separate two items, use a background color change or an extra `16px` of space. Lines create "visual noise" that increases anxiety.