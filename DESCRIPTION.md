# App Design Document: Project "Sous-Chef" (Gamified Zero-Touch Cooking)

## 1. Executive Summary

Project "Sous-Chef" is a mobile application built with React Native (Expo) that gamifies the home cooking experience and eliminates the physical friction of using a phone in a messy kitchen.

It combines the behavioral psychology of Duolingo (streaks, mascots, bite-sized progress) with a proprietary "Zero-Touch" UI designed for hands-free operation via voice and gesture. It transforms cooking from a chore into a playful, rewarding habit.

---

## 2. Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native (Expo managed workflow), TypeScript |
| Backend & Database | Convex (real-time database, serverless functions, file storage) |
| Animations | Lottie, React Native Reanimated |
| Voice | Expo Speech (TTS), VAD library |
| Navigation | Expo Router |
| State Management | Convex reactive queries + local component state |
| Ads | react-native-google-mobile-ads (TBD) |
| iOS Target | iOS 16.0+ (Expo SDK default) |

---

## 3. Business Context & Strategy

### 3.1. The Problem

**The Kitchen Friction:** Using standard recipe apps while cooking is frustrating. Hands get dirty/wet, screens time out, and small text is hard to read from a distance.

**The Motivation Gap:** People want to cook more, but the process feels overwhelming. Existing apps act as passive libraries, offering no incentive to return daily.

### 3.2. The Solution (USP)

Our Unique Selling Proposition is the pairing of high-utility tech with deep emotional hooks:

- **Zero-Touch Cooking Mode:** An interface specifically designed to be viewed from 3 feet away and controlled without touching the screen.
- **Animal Persona Matchmaking:** Users are assigned a cooking "spirit animal" based on a personality quiz. Failing to cook breaks their streak and "saddens" their mascot, creating a powerful psychological retention hook.
- **AI-Powered Recipe Generation:** Generate personalized recipes from ingredients on hand, powered by AI with mascot narration.
- **Frictionless Recipe Import:** Paste any URL to import a recipe -- the backend scrapes, parses, and structures it automatically.

### 3.3. Target Audience

**Primary:** Gen Z/Millennials (20-35) who want to build better habits but need external motivation and gamification. They are comfortable with technology but easily bored by utility apps.

**Secondary:** Busy professionals or parents who need efficiency and struggle with the chaos of the kitchen.

### 3.4. Monetization Model (Freemium with Ads)

**Freemium (Ad-Supported):**
- Ads displayed: native ads in cookbook grid, interstitial after cook completion, interstitial between recipe detail sections (never during active Zero-Touch cooking)
- Cookbook limited to 10 saved recipes
- AI recipe generation limited to 5 per week
- Basic mascot, streaks, grocery list, recipe import all included
- Core Zero-Touch cooking mode fully available

**Premium Subscription (name TBD):**
- Ad-free experience
- Unlimited cookbook recipe saves
- Unlimited AI recipe generation
- AI-powered grocery suggestions and smart organization
- Exclusive seasonal mascots and cosmetic upgrades
- Advanced Zero-Touch features (gesture controls, custom wake words)
- Priority recipe import processing

---

## 4. MVP Scope

### MVP Features (v1.0)
- Onboarding quiz + mascot assignment
- 5-tab navigation with center COOK button
- Zero-Touch Cooking Mode (voice commands, TTS, timers)
- AI recipe generation wizard
- Recipe import from URL (paste + share-to-app)
- Cookbook management (save, categorize, search recipes)
- Grocery list (auto-generate from recipes, check-off, manual add)
- Streak system + XP/leveling
- My Chef profile with badge collection
- Shareable cooking profile card
- Freemium ad integration (native ads, interstitials)
- Premium subscription (IAP)
- iOS 16.0+ minimum deployment target

### Post-MVP Features
- Leagues / social leaderboards
- Friends system and recipe sharing
- Meal planning calendar
- Advanced gesture controls in Zero-Touch mode
- Seasonal mascot collection system
- Spotify Wrapped-style periodic cooking summaries
- In-app recipe creation editor
- Pantry inventory tracking (what ingredients you already own)

---

## 5. Core UX Philosophy & Pillars

**Zero-Friction First:** If a feature requires a user to wash their hands to use it, it is failed UX. The cooking mode must be fully operable hands-free.

**Game Feel over App Feel:** The UI should use satisfying micro-interactions, haptic feedback, and rewarding animations (Lottie) for every completed action. It should feel like leveling up in an RPG, not filling out a spreadsheet.

**The Mascot is the Narrator:** The app doesn't speak to the user; their "Animal Chef" does. All notifications, encouragement, and error messages come through the persona of the mascot.

---

## 6. Detailed UI/UX Flow & Architecture

### Global Elements

**Navigation:** 5-tab Bottom Navigation Bar with elevated center button.

```
[Home]  [Cookbook]  [ COOK ]  [Groceries]  [My Chef]
```

- **Home** -- Dashboard with streak, suggestions, quick actions
- **Cookbook** -- Saved recipes, categories, search
- **COOK** (Center, Elevated) -- Opens context bottom sheet for starting a cook session
- **Groceries** -- Shopping list management
- **My Chef** -- Profile, mascot, achievements, shareable card

**Top Bar:** Context-aware. Shows back button on deeper screens. On main tabs, shows current Streak Count and total XP.

---

### FLOW A: The "Home" Tab (Dashboard)

**Goal:** Get the user excited to cook right now to maintain their streak.

**A1. Streak Banner (Hero):** Prominent top banner displaying current streak. Visuals show the animal mascot looking happy (if streak is safe) or anxious (if streak is at risk).

Copy Example: "4 Day Streak! Cook by midnight to keep Fox happy!"

**A2. AI Chef Suggestion:** A large, tappable card presenting a single, personalized recipe recommendation based on the user's animal profile and past cooks.

UI: High-quality food photo, recipe title, estimated time, and XP reward value.

**A3. Quick Actions Row:** Horizontal scrolling bubbles for fast tasks: "AI Generate," "Import Recipe," "Surprise Me," "Browse Cookbook."

---

### FLOW B: The COOK Button (Center Tab Action)

**Goal:** Provide a clear, delightful entry point to start cooking.

**B1. The Context Bottom Sheet:** Tapping the elevated COOK button opens a bottom sheet with options:

- **"AI Generate Recipe"** -- Launch the AI recipe generation wizard (Flow G)
- **"Import from URL"** -- Paste a recipe link to import (Flow H)
- **"Pick from Cookbook"** -- Browse saved recipes to cook
- **"Surprise Me"** -- AI picks a recipe based on your preferences and history

Each option shows the mascot in a relevant pose (magnifying glass for browse, chef hat for generate, etc.).

---

### FLOW C: The "Zero-Touch" Cooking Experience (Core Loop)

**Goal:** Execute a recipe from start to finish without touching the screen once started.

**C1. The Prep Airlock (Pre-Cook State)**

Context: User has selected a recipe but hasn't started. Hands are still clean.

UI: Clean, vertical scrolling checklist.
- **Top Section (Ingredients):** Tappable checkboxes for mise-en-place (e.g., 2 Eggs, chopped).
- **Bottom Section (Gear):** Required tools (e.g., Wok, Whisk).
- **Sticky Footer Button:** A large, high-contrast button spanning the width: "START COOKING (Zero-Touch Mode)"

**C2. ZERO-TOUCH MODE (Active State)**

Context: The phone is propped on a counter 2-4 feet away. The kitchen is noisy. The user's hands are dirty.

Layout Structure:
- **Full Screen Immersive:** No status bar, max brightness kept awake.
- **Top Progress:** A thick, highly visible arc/ring showing total recipe completion %.

**State C2.1: The Instruction Card (Dominant View)**
- Center Stage (Animation): A large, looping Lottie animation representing the current verb (e.g., a knife chopping, a pot boiling). Stylized and clear.
- Instruction Text: Massive, high-contrast typography below the animation. Short, imperative sentences (e.g., "Dice the onions.").
- Audio (TTS): Upon loading the step, the app reads the instruction aloud clearly.
- Listening Indicator: A microphone icon in the bottom corner glows/pulses, indicating VAD is active for commands like "Next" or "Repeat."

**State C2.2: The Smart Timer (Timed Step)**
- Trigger: The current step involves a specific time duration (e.g., "Simmer for 5 minutes").
- UI Shift: The instruction text shrinks. A massive digital countdown timer takes center stage over the animation.
- Mascot Integration: The user's Animal Mascot appears in corner, performing a looping "cheering" or "waiting" animation.
- Completion Hook: When timer hits 00:00 -> Heavy haptic vibration + sound effect + Mascot says "Time's up! Next step?"

**State C2.3: The Completion Celebration**
- Trigger: Final step completed.
- UI: Full-screen confetti explosion (Lottie). The Animal Mascot performs a "Level Up" dance.
- Reward Summary: Big text showing XP earned and Streak updated.
- CTA: "Share photo of your meal?" (Optional touch interaction).

---

### FLOW D: The "Cookbook" Tab (Recipe Management)

**Goal:** Organize saved recipes with smart categorization and easy access.

**D1. Cookbook Grid (Default View):** A 2-column grid of recipe cards.
- Each card shows: image, title, cook time, source badge (AI-generated, imported, manual)
- Source badge uses distinct icons so users can tell at a glance where a recipe came from

**D2. Categories:** Horizontally scrolling category chips at the top:
- Pre-defined defaults: Quick Meals, Comfort Food, Healthy, Desserts, Weeknight Dinners
- User-created categories: Users can create, rename, and delete custom categories
- "All Recipes" always available as first chip

**D3. Search & Filter:** Search bar with filters for:
- Cuisine type
- Cook time
- Source (AI-generated, imported, manual)
- Ingredients

**D4. Import FAB:** A prominent "+ Add" floating action button.
- Action: Opens a bottom sheet with options: "AI Generate," "Import from URL," "Create Manually."

**D5. Free Tier Recipe Limit:**
- Header shows saved recipe count for free users (e.g., "7/10 recipes saved")
- When limit reached (10/10), saving a new recipe triggers an upgrade prompt
- Upgrade prompt styled as a mascot recommendation ("I'm running out of shelf space! Upgrade to save unlimited recipes.")

---

### FLOW E: The "My Chef" Tab (Profile & Gamification)

**Goal:** Visualize progress, emotional connection to the mascot, and shareability.

**E1. The Mascot Stage (Top Half):** Large, high-quality render of the user's current Animal Chef. It reacts to taps (giggles, waves).

**E2. Progress Bar:** A thick bar showing current Level and XP to next level.

Micro-copy: "Level 7 Fox Chef. 450 XP to unlock Silver Apron."

**E3. Badge Case:** A hexagonal grid of achievements.
- States: Glow (earned), Greyed out (locked), Pulsing (recently earned, needs tapping to claim reward).

**E4. Cooking Stats:** Summary of total recipes cooked, favorite cuisine, longest streak, current streak.

**E5. Shareable Profile Card Button:** "Share My Cooking Card" button generates an Instagram Story-sized (9:16) card showing:
- Mascot illustration
- Streak count + level
- Total recipes cooked
- Favorite cuisine
- Deep link back to app for organic acquisition

**E6. Seasonal Mascot Gallery (Post-MVP):** Collection view for seasonal mascots earned. Each season introduces new animal chefs with limited availability windows, creating urgency and collection drive.

---

### FLOW F: Onboarding (Multi-Step Quiz + Mascot Assignment)

**Goal:** Create an emotionally engaging first experience that personalizes the app immediately.

**F1. Welcome Screen:** Animated mascot parade introduces the concept. "Meet your cooking companion!"

**F2. Personality Quiz (3-5 screens):**
- Comfort food preferences ("Pick your ultimate comfort meal")
- Cooking style ("Do you follow recipes exactly or improvise?")
- Risk tolerance ("How adventurous are you with new ingredients?")
- Time investment ("How much time do you usually spend cooking?")

Each question has visual, tappable options (illustrations, not text walls). Mascot candidates react in the background based on selections.

**F3. Mascot Reveal:** Dramatic reveal animation. "You're a Fox Chef!" with personality description matching their quiz results. The mascot performs its signature greeting animation.

**F4. Initial Preferences Setup:**
- Dietary restrictions (vegetarian, vegan, gluten-free, allergies, etc.)
- Cuisine preferences (select top 3-5 from a visual grid)
- Skill level (beginner, intermediate, advanced)

**F5. First Action Prompt:** Guide user to their first cook session: "Let's cook your first meal together!" -- leads to AI Generate or Import flow.

---

### FLOW G: AI Recipe Generation (Full Wizard)

**Goal:** Generate personalized recipes from available ingredients with AI, narrated by the mascot.

**G1. Step 1 -- Ingredient Input:**
- Text input: Type ingredients you have on hand (autocomplete suggestions)
- Photo scan (Post-MVP): Take a photo of your fridge/pantry for ingredient detection
- Recent ingredients remembered from past sessions

**G2. Step 2 -- Preferences:**
- Number of servings (stepper control)
- Calorie target (optional slider: light / moderate / hearty)
- Cuisine type (quick-select chips or "Surprise Me")
- Time available (15 min / 30 min / 1 hour / no rush)

**G3. Step 3 -- AI Generation:**
- Loading state: Mascot performs a "thinking" animation (stirring a pot, flipping through a cookbook)
- AI generates 2-3 recipe options
- Each option shown as a card with: recipe name, estimated time, difficulty, brief description
- Mascot provides commentary on each option ("This one's my favorite!")

**G4. Step 4 -- Selection & Save:**
- User taps to select a recipe
- Full recipe detail view with ingredients and steps
- Auto-saved to Cookbook
- CTA: "Cook Now" (enters Zero-Touch mode) or "Save for Later"

**G5. Free Tier Generation Limit:**
- Generation screen shows remaining count for free users (e.g., "3 of 5 remaining this week")
- Counter resets weekly
- When depleted (0 remaining), the generate button triggers an upgrade prompt
- Upgrade prompt styled as mascot encouragement ("I have so many more ideas! Upgrade for unlimited recipes.")

---

### FLOW H: Recipe Import (Paste URL)

**Goal:** Import any recipe from the web with zero friction.

**H1. Entry Points:**
- "Import from URL" in COOK bottom sheet or Cookbook FAB
- Share-to-app from mobile browser (deep link handler)
- Paste from clipboard (auto-detect URL on bottom sheet open)

**H2. URL Processing:**
- User pastes or shares a URL
- Loading state: Mascot animation (reading a cookbook)
- Backend scrapes the page and parses: title, ingredients, steps, cook time, servings, source photo

**H3. Review & Edit:**
- Parsed recipe displayed in editable form
- User can correct any misparse (wrong quantity, missing step, etc.)
- Source attribution shown (link back to original URL)
- Category selection for Cookbook organization

**H4. Save:**
- Recipe saved to Cookbook with "Imported" source badge
- CTA: "Cook Now" or "Add to Grocery List"

---

### FLOW I: Grocery List

**Goal:** Seamlessly bridge recipe selection and real-world shopping.

**I1. Auto-Generate from Recipe:**
- "Add to Grocery List" button on any recipe detail view
- Ingredients parsed with quantities and added to the active grocery list
- Smart deduplication: if multiple recipes need limes, totals are combined (e.g., "3 limes" not three separate entries)

**I2. List View (Default):**
- Organized by store section: Produce, Dairy, Meat & Seafood, Pantry, Frozen, Bakery, Other
- Each item shows: name, quantity, source recipe(s)
- Check-off items while shopping (satisfying animation on check)
- Checked items move to bottom of section (greyed out, not hidden)

**I3. Manual Addition:**
- Quick-add text input at top of list
- Autocomplete from common ingredients database

**I4. AI Smart Suggestions (Premium):**
- Contextual suggestions based on selected recipes ("You're making pad thai -- don't forget bean sprouts!")
- Ingredient substitution suggestions for dietary restrictions

**I5. List Management:**
- Clear checked items
- Clear entire list
- Multiple lists support (e.g., "Weekly Shop," "Party Prep")

---

### FLOW J: Shareable Cooking Profile Card

**Goal:** Drive organic acquisition through visually delightful, share-worthy profile cards.

**J1. Card Generation:**
- Triggered from My Chef tab ("Share My Cooking Card")
- Instagram Story-sized (9:16) format

**J2. Card Content:**
- User's mascot illustration (prominent, center)
- Current streak count with fire icon
- Level and title (e.g., "Level 12 Fox Chef")
- Total recipes cooked
- Favorite cuisine badge
- Seasonal/decorative border themed to current season

**J3. Sharing:**
- Native share sheet (Instagram Stories, iMessage, WhatsApp, etc.)
- Deep link embedded so recipients can download the app
- "Made with Sous-Chef" watermark (subtle, branded)

---

## 7. Technical UX Considerations

**Voice Activity Detection (VAD):** Crucial for Zero-Touch. Must be optimized to only listen when the app is in "Active Cooking Mode" to prevent battery drain and privacy concerns. Needs to handle kitchen background noise (running water, sizzling, exhaust fans).

**Wake Lock:** The screen must never dim or lock while in Zero-Touch Mode. Use Expo's `activateKeepAwakeAsync`.

**TTS (Text-to-Speech):** Voice should be clear, fairly loud by default, and distinct from native OS assistants. Leverage Expo Speech API.

**Haptics:** Use heavy impact haptics for timer completion and step transitions to cut through kitchen noise. Expo Haptics API.

**Performance:** Lottie animations and VAD running simultaneously can be heavy. The "Cooking Mode" view should be highly optimized (e.g., using Reanimated on the UI thread) to prevent lag.

**Convex Real-Time Sync:** All recipe data, grocery lists, and user progress sync in real-time via Convex reactive queries. This enables:
- Instant updates when importing/generating recipes
- Grocery list shared state (future: shared lists with household members)
- Streak and XP calculations on the server (tamper-proof)
- Offline-first considerations: Convex handles optimistic updates; critical cooking data should be cached locally for offline Zero-Touch mode

**Ad Integration:**
- Ads must never appear during active Zero-Touch cooking mode -- this is a hard rule
- Ad placements must feel native and not disrupt the cooking flow
- Native ads in the cookbook grid should match recipe card styling
- Interstitials shown after cook completion (before the celebration screen) and between recipe detail sections when browsing
- Ad loading should be pre-fetched to avoid layout shifts and loading jank

**iOS Deployment Target:** iOS 16.0+ (Expo SDK default). Set via `ios.deploymentTarget` in app config (`app.json` or `app.config.ts`).

**Expo-Specific Capabilities:**
- Share extension for recipe import (share-to-app)
- Push notifications via Expo Notifications for streak reminders
- OTA updates via EAS Update for rapid iteration
- Expo Image for optimized recipe photo loading
