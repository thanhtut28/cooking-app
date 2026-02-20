# Mascot Coach (Story & Toy-Driven) Design

## Overview

Based on Duolingo's persona-driven emotional design, we will transform the Full Cooking Mode into a vibrant, communicative experience. Instead of reading a static text card, the user's active Mascot will "speak" the instructions to them while a massive, toy-like cooking animation sits in the center of the screen as an interactive focal point.

## Core Concepts

- **Mascot as the Guide**: The current step's instruction is framed as a dialogue bubble coming from the active mascot. This builds an emotional connection and makes the app feel like a friendly sous-chef.
- **The "Toy" Centerpiece**: The `CookingMethodAnimation` (boiling, mixing, etc.) acts as the anchor of the screen. It is large, centrally placed, and highly active.
- **Arcade Actions**: Interactions (Start Timer, Done, Next Step) use thick, chunky buttons that provide heavy haptic and visual feedback, mimicking the satisfying "Check" action in learning apps.

## Architecture & Components

1. **`app/cook/[id].tsx` (FullCookingModeScreen)**:
   - Retain the existing `GestureDetector` and `swipeOffsetX` for horizontal swiping between steps.
   - Replace the separate `timerZone` and `stepZone` with a single, unified `MascotCoachView`.
   - The primary scrolling area will house this unified view, making the screen feel cohesive instead of fragmented.

2. **`components/cook/mascot-coach-view.tsx` (New)**:
   - Takes in the current `step` data, `method`, `stepTiming`, `mascotSource`, and timer actions.
   - **Top Section**: The Mascot avatar with a bouncy chat bubble containing the instruction text.
   - **Middle Section**: The `CookingMethodAnimation` rendered at a large size (e.g., 240px).
   - **Bottom Section**: If the step has a timer, display massive timer digits and a chunky Start/Pause button. If no timer, display a massive, bouncy "Next Step" button.

3. **Interactions**:
   - The text bubble can have a subtle entrance animation.
   - Swiping left/right transitions the entire view to the next step, feeling like flipping to the next page of a storybook.

## Next Steps

We will create `mascot-coach-view.tsx` and refactor `app/cook/[id].tsx` to use it, drastically simplifying the UI while maximizing the "juice".
