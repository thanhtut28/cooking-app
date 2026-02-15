# CLAUDE.md -- Project "Sous-Chef"

## Communication Style

- Professional and concise
- No emojis in code or commit messages
- Use clear, imperative language in commit messages
- When explaining decisions, be direct -- state the what and why, skip the preamble

## Project Overview

A gamified cooking app with Zero-Touch hands-free cooking mode. Users get assigned animal chef mascots through a personality quiz, build cooking streaks, earn XP, and level up. The app generates AI recipes, imports recipes from URLs, and manages grocery lists -- all wrapped in Duolingo-inspired behavioral psychology.

See `DESCRIPTION.md` for full product spec and UX flows.
See `ui-inspiration/DESIGN_INSPIRATION.md` for emotional design principles.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Package Manager | pnpm |
| Frontend | React Native (Expo SDK 54, managed workflow) |
| Language | TypeScript (strict -- no `any`) |
| Backend & DB | Convex (real-time database, serverless functions, file storage) |
| Animations | Lottie, React Native Reanimated |
| Voice/TTS | Expo Speech, VAD library |
| Navigation | Expo Router (file-based routing) |
| State | Convex reactive queries + local component state |
| Haptics | Expo Haptics |
| Notifications | Expo Notifications |
| Images | Expo Image |
| Ads | react-native-google-mobile-ads (or TBD) |
| IAP | expo-in-app-purchases or RevenueCat |

## Project Structure

```
/app                    # Expo Router screens (file-based routing)
  /(tabs)/              # Tab layout screens
    index.tsx           # Home tab
    cookbook.tsx         # Cookbook tab
    groceries.tsx       # Groceries tab
    my-chef.tsx         # My Chef tab
  /cook/                # Cook flow screens
  /onboarding/          # Onboarding quiz screens
  /recipe/              # Recipe detail, import, generate screens
  _layout.tsx           # Root layout
/components             # Reusable React Native components
  /ui/                  # Generic UI primitives (buttons, cards, inputs)
  /mascot/              # Mascot-related components
  /recipe/              # Recipe card, list, detail components
  /grocery/             # Grocery list components
  /cooking/             # Zero-Touch mode components
/convex                 # Convex backend
  schema.ts             # Database schema
  /recipes/             # Recipe queries, mutations, actions
  /users/               # User queries, mutations
  /groceries/           # Grocery list functions
  /streaks/             # Streak calculation logic
  /ai/                  # AI recipe generation actions
  /subscriptions/       # Subscription management functions
/lib                    # Utilities, hooks, helpers
  /hooks/               # Custom React hooks
  /utils/               # Pure utility functions
  /constants/           # App-wide constants
/assets                 # Static assets
  /lottie/              # Lottie animation JSON files
  /images/              # Static images
  /fonts/               # Custom fonts
/constants              # Theme colors, spacing, typography tokens
  colors.ts             # Color palette
  spacing.ts            # Spacing scale
  typography.ts         # Font sizes, weights, line heights
```

## Core Architecture

### Convex Schema (Key Tables)

```
users           # Profile, preferences, dietary restrictions, skill level
recipes         # Title, ingredients, steps, source, cook time, servings
cookbooks       # User's recipe collections/categories
grocery_lists   # Shopping lists with items, quantities, checked state
grocery_items   # Individual items linked to lists and source recipes
mascots         # Available mascots and their attributes
user_mascots    # Junction: which mascots a user has earned
streaks         # Daily streak tracking per user
achievements    # Badge definitions
user_achievements # Junction: earned badges per user
cook_sessions   # Completed cooking sessions (for stats/XP)
subscriptions   # User subscription status, tier, expiry, platform receipt
```

Ad display logic should check the user's subscription status -- Premium subscribers see no ads.

### Navigation Structure

5-tab bottom navigation with elevated center COOK button:
```
[Home]  [Cookbook]  [ COOK ]  [Groceries]  [My Chef]
```

The COOK button opens a bottom sheet (not a tab screen) with action options.

### Zero-Touch Mode Architecture

1. **VAD (Voice Activity Detection):** Listens for wake commands ("Next," "Repeat," "Timer")
2. **TTS (Text-to-Speech):** Reads each step aloud via Expo Speech
3. **Wake Lock:** Screen stays on via `activateKeepAwakeAsync`
4. **Gesture Detection (Post-MVP):** Swipe/tap gestures for step navigation
5. **Timer System:** Multiple concurrent timers with heavy haptic alerts

## Core Rules

- **Strict TypeScript:** No `any` types. Use proper generics, unions, and type narrowing.
- **DRY:** Don't repeat yourself. Extract shared logic into hooks or utilities.
- **Follow existing patterns:** Before writing new code, look at how similar things are already done in the codebase.
- **Production-ready only:** No placeholder code, TODO hacks, or console.logs left in committed code.
- **Search before creating:** Before creating a new component, hook, or utility, search the codebase for existing ones that do the same thing.
- **Convex conventions:** Use Convex's `query`, `mutation`, and `action` patterns. Validate with Convex's built-in validators. Never bypass Convex for direct DB access.
- **No hardcoded strings:** Use constants for colors, spacing, and copy that appears in multiple places.
- **Component composition:** Prefer composition over configuration. Small, focused components over mega-components with many props.

## File Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Components | kebab-case.tsx | `recipe-card.tsx` |
| Screens | kebab-case.tsx | `my-chef.tsx` |
| Convex functions | camelCase.ts | `getRecipes.ts` |
| Hooks | kebab-case.ts | `use-streak.ts` |
| Utilities | kebab-case.ts | `format-time.ts` |
| Constants | kebab-case.ts | `colors.ts` |
| Types | kebab-case.ts | `recipe-types.ts` |

## Common Development Tasks

### Add a new recipe type/source
1. Update Convex schema in `convex/schema.ts`
2. Add source badge variant in recipe card component
3. Update filters in Cookbook search

### Add a new achievement/badge
1. Define badge in `convex/achievements/` with trigger conditions
2. Add badge icon asset to `/assets/images/badges/`
3. Add unlock check logic in relevant Convex mutation (e.g., after cook session completion)

### Add a new mascot
1. Add mascot definition to `convex/mascots/`
2. Add Lottie animations to `/assets/lottie/mascots/` (idle, happy, sad, cooking, celebration states)
3. Update onboarding quiz result mapping if it's a default mascot
4. If seasonal: add availability window and season metadata

### Add a new screen
1. Create screen file in `/app/` following Expo Router file conventions
2. Create screen-specific components in `/components/`
3. Add navigation entry if needed (tab bar or stack)

### Add a Convex function
1. Create function in appropriate `/convex/` subdirectory
2. Define argument validators using Convex's `v` validator
3. Use `query` for reads, `mutation` for writes, `action` for external API calls
4. Export from the module's index

## Design Tokens

### Color Palette (Bold, Playful, Duolingo-Inspired)

The palette is vibrant and highly saturated -- bold primary colors that feel joyful and toylike. Depth comes from Duolingo-style thick 3D shadows (same hue, darker shade, 3px offset).

- **Red:** `#FF4B4B` / dark `#CC2222` (Home tab, errors, streak risk)
- **Green:** `#58CC02` / dark `#3EA000` (Cookbook tab, success states)
- **Gold:** `#FFC800` / dark `#DDA800` (Groceries tab, XP, achievements)
- **Purple:** `#CE82FF` / dark `#A855E0` (My Chef tab)
- **Orange:** `#FF9600` / dark `#D47800` (Cook FAB, streaks)
- **Blue:** `#1CB0F6` / dark `#0095D9` (links, info states)
- **Background:** Pure white `#FFFFFF`
- **Surface:** Light gray `#F7F7F7`
- **Text Primary:** Near-black `#2B2B2B`
- **Text Secondary:** Medium gray `#777777`
- **Border:** Soft gray `#E5E5E5`

All colors defined in `constants/colors.ts`.

### 3D Depth & Shadows

- Icons use thick shadow layers: duplicate shape offset 3px down in a darker saturated hue (NOT transparent/blurred shadows)
- The Cook FAB uses `borderBottomWidth: 6` for a chunky 3D button effect
- Cards use subtle box shadows for elevation, not colored shadow layers
- Active tab icons get a tinted pill background with a 2px colored border

### Themed Borders & Surfaces

- Borders are soft and rounded (12-16px radius)
- Clean white backgrounds with minimal visual noise
- No textures -- flat, bold, graphic style

### Typography

- Light theme optimized (dark theme is post-MVP)
- Headings: Bold, rounded sans-serif (friendly, not corporate)
- Body: Clean sans-serif for readability at distance (important for Zero-Touch mode)
- Cooking mode: Extra large, high-contrast text (minimum 24pt for step instructions)
