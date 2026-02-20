# Narrator UI & RPG Stage Design

## Overview

Redesigning the Cooking Mode to maximize gamification, drawing inspiration from Tappy Trains to create a "Narrator" feel.

## 1. Main Layout Structure (The "RPG Stage")

The full cooking screen will be divided into three distinct vertical zones to create a clean separation of action and story:

- **Top:** The minimal header with step progress remaining at the top.
- **Middle (The Stage):** A flexible center space holding the current `CookingMethodAnimation`. Rather than being squeezed, this takes center stage.
- **Bottom (The Narrator):** Sticky at the bottom of the screen. A heavily stylized speech bubble and mascot UI.

## 2. The Narrator UI (Bottom Zone)

To perfectly capture the Tappy Trains vibe:

- **The Bubble:** A thick-bordered, solid-filled speech bubble with a notch/tail pointing down-left toward the mascot. It will sit flush near the bottom.
- **The Mascot:** Placed at the bottom left, slightly overlapping the speech bubble. This breaks the bounding box and makes the character feel alive.
- **The Next Button:** A chunky, gamified button overlapping or docked to the right edge of the speech bubble.
- **Finished Cooking Integration:** On the final step, the "Next" button seamlessly turns into the "Finished Cooking" button, eliminating the need for a separate bottom dock.
- **Ingredients Button:** The Fridge icon becomes a tactile, floating circular button hovering just above the right side of the Narrator UI, easily accessible with the thumb.

## 3. The Timer Module

If a recipe step requires a timer:

- A new gamified Timer widget drops in right below the Method Animation in the Middle Stage.
- **Visuals:** Styled like an arcade/sports scoreboard—dark, recessed inner shadow, chunky monospace/rounded digits, and a neon/bright thick progress bar.
- **Controls:** The massive Start/Pause action button is integrated tightly alongside or directly below the digits.

## 4. Component Refactoring

- **`app/cook/[id].tsx`:** Update to remove the old sticky bottom bar. Place the new Narrator UI at the bottom.
- **`MascotCoachView.tsx`:** Reduce this component strictly to render the Middle Zone (The Stage: Method Pill, Animation, + Timer Module).
- **New Component `NarratorChatUI.tsx`:** Encapsulates the speech bubble, mascot avatar, instruction text, and the docked Next/Finish buttons.
