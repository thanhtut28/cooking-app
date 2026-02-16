# Design Doc: Recipe Detail "Toy Box" Dashboard

## Current State & Problem

The current `RecipeDetailScreen` uses a standard "sheet" approach with text-heavy badges and overlays on the image. While clean, it doesn't match the hyper-gamified, chunky, and toy-like aesthetic of the new `Cook` and `Cookbook` screens.

## Goals

- Rebuild the layout as a collection of "Toy Box" widgets.
- Move all UI indicators (Source, Difficulty) off the image.
- Implement dynamic coloring based on recipe difficulty.
- Ensure high tactile feedback (haptics, deep press, bouncy entries).

## Proposed Design

### 1. Hero Area (Pure Visuals)

- **Image**: High-fidelity, full-bleed hero image.
- **Overlay**: Zero indicators on the image. Clear and undisturbed view.
- **Back Button**: Maintains the chunky "Toy" style from the Category screen.

### 2. The Dynamic "Toy Box" Stack

The detail container (formerly `infoSheet`) will become a vertical stack of distinct, high-radius cards with 3D ledges and gloss.

#### A. Header Widget (The Identity)

- **Title**: Large, chunky typography.
- **Identity Bar**: A row containing the **Source Icon** and **Difficulty Signal Bars** in a unified well.
- **Dynamic Color**: Active theme color (Emerald for Easy, Gold for Medium, Coral for Hard) applied to the widget's accents.

#### B. Stats Widget (The Rewards)

- **Layout**: Horizontal row of 3 sub-widgets (Time, Servings, XP).
- **Style**: Each sub-widget looks like a "gem" or "coin" well with a 3D inset effect.
- **Animation**: Staggered bouncy entrance.

#### C. Ingredients Widget (The Inventory)

- **Concept**: Labeled as "Inventory" with a chunky grocery bag or crate icon.
- **Checkboxes**: Transformed into bouncy "bubbles" that pop when checked.
- **Selection Haptics**: Light impact for toggling.

#### D. Steps Widget (The Quest Log)

- **Concept**: Labeled as "Quest Log".
- **Step Cards**: Each instruction is its own mini-toy-card with a 3px border.
- **Progress**: A visual connection line (dotted/dashed) between steps to simulate a map path.

### 3. Interaction & Animation

- **Entering**: `SlideInUp` with custom `springify().damping(15)` for a bouncy feel.
- **Haptics**: Medium impact on section entry, light impact on ingredient toggles.
- **Gloss**: All widgets feature the high-polish "Glide + Shimmer" overlay.

## Technical Implementation

- **Componentizing**: Extract `ToyWidget`, `StatItem`, and `InventoryRow` into sub-components for clean code.
- **Reanimated 3**: Use shared values for cross-component coordination if needed.

## User Feedback Required

- Does the "Quest Log" path visualization sound good, or should we keep steps as independent cards?
- Are you happy with the difficulty-based color themes?
