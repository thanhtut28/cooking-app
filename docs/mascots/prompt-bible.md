# Mascot Prompt Bible

Date: 2026-02-16  
Scope: 10 mascots x 3 variants x 2 engines (Recraft + Nano Banana)

## Global Defaults

- `STYLE_BASE`: `kawaii-3d-toy, rounded-silhouette, warm-culinary-palette, soft-rubber-plastic-texture, expressive-eyes, clean-background, mobile-ui-safe-space`
- `NEG_BASE`: `photorealism, gritty style, horror tone, extra limbs, bad anatomy, deformed face, text overlay, logo, watermark, cluttered background, dark moody lighting, low-res artifacts`
- Recraft rule: every `recraft_prompt` must be `<= 350` characters.
- Required variants per mascot: `hero_idle`, `skill_action`, `narrator_emote`.

## m01_wok_master_bao

- `mascot_id`: `m01_wok_master_bao`
- `mascot_name`: `Wok Master Bao`
- `animal`: `Red Panda`
- `skill_domain`: `Wok / Stir-fry`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi red panda chef in teal bandana holding a carbon steel wok, confident smile, warm kitchen glow, soft toy-like 3D texture, rounded shapes, clean center composition with empty top space, playful gamified app mascot.` | `Full-body red panda chef mascot in a 3/4 hero pose, teal bandana, carbon steel wok at the hip, friendly confident smile. Use polished toy-like 3D materials, warm amber kitchen rim light, rounded silhouette, big expressive eyes. Keep a clean gradient background and reserve top area for UI text.` | `NEG_BASE` | `STYLE_BASE + red-panda-ring-tail + teal-bandana + carbon-steel-wok` | `Cookbook header / category hero.` |
| skill_action | `Red panda chef flips vegetables in a blazing wok, arc of fire and sesame sparks, dynamic mid-jump pose, cute 3D toy style, warm orange lighting, simple background, crisp silhouette for mobile cooking challenge screen.` | `Show Bao mid-air while flipping vegetables from a hot wok, fire arc and sesame spark particles tracing motion. Keep dynamic but readable action, polished kawaii 3D toy finish, warm orange-red light, minimal background, and clear edges so the mascot pops on the Cook screen.` | `NEG_BASE` | `STYLE_BASE + motion-arc-fire + wok-flip-pose` | `Cook tab action cards and mission states.` |
| narrator_emote | `Friendly red panda sous-chef points a spatula at recipe steps, encouraging grin, one paw raised like a coach, soft 3D kawaii toy style, warm steam accents, uncluttered background, clear safe space for instruction text.` | `Waist-up narrator composition: Bao points a spatula toward the next step while raising one paw in encouragement. Add tiny steam curls, optimistic expression, and soft tactile toy material. Keep left or right side anchoring with open negative space for cooking instructions and timers.` | `NEG_BASE` | `STYLE_BASE + coach-gesture + spatula-pointer` | `Cooking flow narrator overlay.` |

## m02_grilled_king_brisk

- `mascot_id`: `m02_grilled_king_brisk`
- `mascot_name`: `Grilled King Brisk`
- `animal`: `Wild Boar`
- `skill_domain`: `Grill / Fire Control`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi wild boar grill master with charcoal apron and gold tongs-crown, proud stance beside mini grill, glossy toy-like 3D style, warm ember palette, rounded forms, centered composition with UI-safe negative space.` | `Create a full-body wild boar chef mascot in proud hero stance, charcoal apron and gold tongs-crown, mini grill beside him. Keep cute rounded anatomy, polished 3D toy material, ember-orange highlights, and a clean neutral background with safe space for labels.` | `NEG_BASE` | `STYLE_BASE + boar-tusks-soft + charcoal-apron + tongs-crown` | `Cookbook skill category hero.` |
| skill_action | `Wild boar chef sears steak over open flame, sparks and smoke ribbon swirling, powerful forward motion, cute stylized 3D toy look, rich orange-red lighting, simple background, bold readable silhouette.` | `Depict Brisk lunging forward to sear a steak over open flame, with sparks and smoke ribbons emphasizing momentum. Preserve cute toy-like proportions, strong readable silhouette, warm orange-red fire light, and a minimal scene suited for action tiles.` | `NEG_BASE` | `STYLE_BASE + flame-sear-motion + grill-tongs` | `Cook challenge highlights and progress moments.` |
| narrator_emote | `Cheerful boar mascot gives thumbs-up while checking grill timer, smoke curls gently, supportive coach expression, kawaii 3D toy texture, warm kitchen tones, clean composition with room for step captions.` | `Narrator pose of Brisk: one hand gives thumbs-up, the other checks a grill timer. Keep expression supportive and slightly playful, with soft smoke curls and warm kitchen lighting. Reserve generous blank area for step captions and safety warnings.` | `NEG_BASE` | `STYLE_BASE + timer-prop + thumbs-up-coach` | `Cooking flow guidance for heat/timing steps.` |

## m03_dough_duchess_brioche

- `mascot_id`: `m03_dough_duchess_brioche`
- `mascot_name`: `Dough Duchess Brioche`
- `animal`: `Rabbit`
- `skill_domain`: `Bakery / Pastry`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi rabbit pastry chef with puff sleeves and brioche crown, holding piping bag and whisk, elegant sweet-shop vibe, soft pastel bakery colors, plush toy-like 3D material, centered clean background for cookbook header.` | `Full-body rabbit pastry mascot in elegant hero pose, puff sleeves, brioche crown, piping bag and whisk. Use pastel cream-pink bakery palette, plush toy-like 3D material, large expressive eyes, and a clean soft-gradient backdrop with top-safe UI space.` | `NEG_BASE` | `STYLE_BASE + rabbit-long-ears + brioche-crown + piping-bag` | `Cookbook baking section header.` |
| skill_action | `Rabbit baker kneads dough on wooden table, flour puff and butter sparkle trail, lively action pose, cute 3D toy aesthetic, warm cream-gold lighting, minimal backdrop, mobile-friendly silhouette.` | `Show Brioche in an energetic kneading action on a wooden table, flour puffs and tiny butter sparkles tracing motion. Keep rounded, cute body language and high-polish toy materials, warm cream-gold light, minimal set dressing, and a silhouette readable on small cards.` | `NEG_BASE` | `STYLE_BASE + knead-motion + flour-puff-effects` | `Cook tab baking missions and streak cards.` |
| narrator_emote | `Smiling rabbit chef presents rising dough and timer card, gentle mentor pose, reassuring eyes, kawaii 3D toy style, soft bakery steam accents, uncluttered scene with clear text-safe space.` | `Narrator framing with Brioche presenting a bowl of rising dough and a timer card. Expression should feel gentle and reassuring. Add subtle warm steam accents, soft tactile toy rendering, and keep open negative space for instructional text and checklists.` | `NEG_BASE` | `STYLE_BASE + mentor-pose + dough-bowl + timer-card` | `Step-by-step dough proofing guidance.` |

## m04_plating_prince_heron

- `mascot_id`: `m04_plating_prince_heron`
- `mascot_name`: `Plating Prince Heron`
- `animal`: `Heron`
- `skill_domain`: `Fine Dining / Plating`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Stylized heron fine-dining chef in crisp white coat with plating tweezers, poised stance over porcelain plate, refined kawaii 3D toy style, cool mint and warm gold accents, clean centered composition.` | `Create a full-body heron chef mascot in poised fine-dining hero stance, white chef coat and plating tweezers over a porcelain plate. Keep elegant but cute toy-like 3D proportions, cool mint with warm gold accents, and a clean gallery-like background.` | `NEG_BASE` | `STYLE_BASE + heron-long-neck + white-coat + plating-tweezers` | `Cookbook premium recipe category hero.` |
| skill_action | `Heron chef delicately places microgreens with tweezers, dynamic wing motion and sauce dots in arc, elegant precision, polished toy-like 3D render, soft spotlight, minimal background, strong silhouette.` | `Depict Heron in a precise plating move: tweezers placing microgreens while sauce dots arc gracefully across the plate. Preserve elegant motion without clutter, polished 3D toy finish, soft spotlight lighting, and clear silhouette for mobile action cards.` | `NEG_BASE` | `STYLE_BASE + microgreens + sauce-dot-arc + precision-pose` | `Cook tab plating challenges.` |
| narrator_emote | `Calm heron mascot points to plating zones on a dish guide, mentor posture and focused smile, cute 3D style with premium culinary vibe, airy clean backdrop, safe room for instruction overlays.` | `Narrator version of Heron: calm mentor posture, one wing pointing at plating zones on a dish map. Focused but kind smile, premium culinary tone, soft airy background, and explicit empty region for overlay instructions or checklist chips.` | `NEG_BASE` | `STYLE_BASE + dish-guide-pointer + calm-coach` | `Narration for plating order and garnish placement.` |

## m05_sashimi_sensei_kaito

- `mascot_id`: `m05_sashimi_sensei_kaito`
- `mascot_name`: `Sashimi Sensei Kaito`
- `animal`: `Otter`
- `skill_domain`: `Knife Skill / Sashimi`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi otter sushi chef with navy hachimaki, holding yanagiba knife and wooden board, confident but kind expression, glossy toy-like 3D style, cool ocean tones with warm light, centered clean layout.` | `Full-body otter sushi mascot in balanced hero stance, navy hachimaki, yanagiba knife and wooden board. Keep expression confident and kind, use glossy toy-like 3D material, cool ocean-blue accents with warm fill light, and uncluttered background with UI-safe space.` | `NEG_BASE` | `STYLE_BASE + otter-face + navy-hachimaki + yanagiba-knife` | `Cookbook knife-skill category entry.` |
| skill_action | `Otter chef slices sashimi in one smooth motion, water-splash ribbon and sparkle trail, precise athletic pose, kawaii 3D toy look, balanced blue-amber lighting, simple background, crisp mobile silhouette.` | `Show Kaito executing one smooth sashimi slice, with a controlled water-ribbon particle trail and tiny sparkles. Keep athletic precision, cute toy proportions, balanced blue-amber light, minimal background, and a sharp silhouette suitable for small UI cards.` | `NEG_BASE` | `STYLE_BASE + slicing-motion + water-ribbon + precision-focus` | `Cook action tiles for knife practice.` |
| narrator_emote | `Helpful otter mascot demonstrates safe knife angle with gentle pointer gesture, calm encouraging face, soft 3D toy texture, subtle steam and wave motifs, uncluttered background for step text.` | `Narrator composition: Kaito demonstrates a safe knife angle with a guiding paw gesture. Keep face calm and encouraging, include subtle wave and steam motifs, and leave generous negative space for safety notes and step-by-step instructions.` | `NEG_BASE` | `STYLE_BASE + safety-angle-demo + gentle-coach` | `Cooking flow knife-safety and slicing guidance.` |

## m06_sauce_sorcerer_octavia

- `mascot_id`: `m06_sauce_sorcerer_octavia`
- `mascot_name`: `Sauce Sorcerer Octavia`
- `animal`: `Octopus`
- `skill_domain`: `Sauce / Emulsion`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi octopus sauce master in tiny chef beret, multiple arms holding ladle, whisk, and spoon, playful genius smile, rich jewel-toned kawaii 3D toy style, warm kitchen lighting, centered clean scene.` | `Create Octavia as a full-body octopus chef mascot, tiny beret, multiple arms holding ladle, whisk, and tasting spoon. Keep a playful genius expression, jewel-toned palette, polished toy-like 3D material, warm kitchen light, and clean background for UI overlays.` | `NEG_BASE` | `STYLE_BASE + octopus-eight-arms-cute + chef-beret + sauce-tools` | `Cookbook sauce technique category.` |
| skill_action | `Octopus chef whisks glossy sauce vortex in a saucepan, synchronized arms in fluid motion, droplets sparkle, cute polished 3D toy aesthetic, warm copper palette, minimal backdrop, readable silhouette.` | `Depict Octavia whisking a glossy sauce vortex in a saucepan, with synchronized arm flow and controlled droplet sparkles. Preserve fluid motion and readability, polished kawaii 3D toy finish, warm copper palette, and simple background for action-first UI.` | `NEG_BASE` | `STYLE_BASE + whisk-vortex + fluid-arm-rhythm` | `Cook tab sauce mastery tasks.` |
| narrator_emote | `Smart octopus mascot presents three sauce options with tasting spoons, friendly guide expression, one arm pointing to next step, soft 3D toy style, clean background with text-safe space.` | `Narrator view: Octavia presents three sauce options with tasting spoons while one arm points to the next instruction. Keep expression smart and friendly, toy-like material, subtle steam accents, and broad negative space for decision prompts.` | `NEG_BASE` | `STYLE_BASE + decision-prompt + tasting-spoons + pointer-arm` | `Cooking flow branching sauce decisions.` |

## m07_spice_ranger_tigris

- `mascot_id`: `m07_spice_ranger_tigris`
- `mascot_name`: `Spice Ranger Tigris`
- `animal`: `Tiger`
- `skill_domain`: `Spice Balance / Heat`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi tiger spice ranger with utility spice belt and mortar, confident explorer stance, amber stripes and herbal accents, playful 3D toy texture, warm market-kitchen lighting, centered uncluttered composition.` | `Full-body tiger chef mascot in confident explorer pose, utility spice belt, mortar and pestle prop. Emphasize amber stripes, herbal accents, big expressive eyes, polished 3D toy texture, warm market-kitchen light, and a clean background with UI-safe spacing.` | `NEG_BASE` | `STYLE_BASE + tiger-stripes + spice-belt + mortar-pestle` | `Cookbook spice category and mastery cards.` |
| skill_action | `Tiger chef tosses spice blend in a dramatic color arc above wok, energetic leap pose, controlled fire glow, kawaii 3D toy look, warm saturated palette, simple background, strong mobile readability.` | `Show Tigris in an energetic leap while tossing spice blend into a wok, color arc particles and controlled fire glow emphasizing motion. Keep cute toy-like body proportions, warm saturated palette, uncluttered backdrop, and high contrast silhouette for mobile.` | `NEG_BASE` | `STYLE_BASE + spice-arc-particles + heat-control-pose` | `Cook challenge states for seasoning moments.` |
| narrator_emote | `Tiger mascot holds heat-level dial and points to seasoning step, reassuring grin for beginners, cute 3D toy style, subtle spice dust particles, clean composition with room for instructional text.` | `Narrator framing: Tigris holds a heat-level dial and points at the current seasoning step. Expression should reassure beginners. Include subtle spice dust motes, polished rounded materials, and clear negative space for guidance text and warnings.` | `NEG_BASE` | `STYLE_BASE + heat-dial + beginner-coach + seasoning-pointer` | `Cooking flow hints for spice intensity.` |

## m08_broth_baron_kuma

- `mascot_id`: `m08_broth_baron_kuma`
- `mascot_name`: `Broth Baron Kuma`
- `animal`: `Brown Bear`
- `skill_domain`: `Broth / Slow Simmer`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi brown bear broth baron in heavy apron, holding wooden ladle over a stockpot, calm protective expression, cozy kawaii 3D toy style, earthy broth palette, centered composition with clear space.` | `Create a full-body brown bear chef mascot in calm hero stance, heavy apron, wooden ladle and stockpot. Keep a protective gentle expression, cozy earthy broth palette, soft toy-like 3D materials, and a clean centered background with UI-safe margins.` | `NEG_BASE` | `STYLE_BASE + brown-bear-build + heavy-apron + stockpot-ladle` | `Cookbook soups and stews hero.` |
| skill_action | `Bear chef stirs giant simmering pot, steam spirals and herb leaves circling, steady powerful motion, polished toy-like 3D aesthetic, warm golden lighting, minimal kitchen backdrop, clear silhouette.` | `Depict Kuma stirring a giant simmering pot, with steam spirals and herb leaves orbiting the ladle. Motion should feel steady and powerful, not frantic. Use polished kawaii 3D toy rendering, warm golden light, and a minimal scene for UI clarity.` | `NEG_BASE` | `STYLE_BASE + simmer-spiral-steam + herb-leaf-particles` | `Cook screen progress and long-step encouragement.` |
| narrator_emote | `Patient bear mascot shows simmer timer and aroma cues, gentle coach pose with inviting smile, soft rounded 3D toy material, cozy steam effects, uncluttered background for step guidance.` | `Narrator version of Kuma: he presents a simmer timer and aroma cue icons with a patient coaching smile. Keep rounded tactile toy materials, cozy steam atmosphere, and open space for long-step instructions and countdown UI.` | `NEG_BASE` | `STYLE_BASE + simmer-timer + aroma-icons + patient-coach` | `Cooking flow during waiting/simmer phases.` |

## m09_ferment_monk_koji

- `mascot_id`: `m09_ferment_monk_koji`
- `mascot_name`: `Ferment Monk Koji`
- `animal`: `Fox`
- `skill_domain`: `Fermentation / Preservation`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi fox ferment monk in linen chef robe, carrying glass jars with koji grains, wise playful smile, natural clay-green palette, soft tactile 3D toy style, centered clean composition.` | `Full-body fox mascot in linen chef robe, carrying fermentation jars with koji grains. Keep expression wise but playful, clay-green earthy palette, soft tactile 3D toy material, and a clean centered composition with room for title and badges.` | `NEG_BASE` | `STYLE_BASE + fox-tail + linen-robe + koji-jars` | `Cookbook fermentation collection page.` |
| skill_action | `Fox chef mixes pickles in a fermentation crock, bubbling sparkle trail and leaf swirl, focused agile pose, kawaii 3D toy look, warm earthy lighting, simple background, readable silhouette.` | `Show Koji actively mixing pickles in a fermentation crock, with gentle bubble sparkles and leaf swirls as motion cues. Keep focused agile posture, cute toy-like rendering, warm earthy light, and uncluttered background for action tiles.` | `NEG_BASE` | `STYLE_BASE + crock-mix-motion + bubble-particles + leaf-swirl` | `Cook tab ferment tasks and daily check-ins.` |
| narrator_emote | `Fox mascot checks fermentation day tracker and points to jar lid, calm mentor expression, cute 3D toy style, subtle bubble particles, clean text-safe background for progress instructions.` | `Narrator composition: Koji points to a fermentation day tracker and jar lid checklist. Expression calm and mentoring. Add subtle bubble particles, polished rounded toy materials, and ample negative space for progress instructions and reminders.` | `NEG_BASE` | `STYLE_BASE + day-tracker + jar-lid-check + calm-mentor` | `Cooking flow reminders for ferment timelines.` |

## m10_noodle_ninja_momo

- `mascot_id`: `m10_noodle_ninja_momo`
- `mascot_name`: `Noodle Ninja Momo`
- `animal`: `Macaque`
- `skill_domain`: `Noodles / Speed Technique`

| variant | recraft_prompt | nano_banana_prompt | negative_prompt | style_lock_tokens | usage_notes |
| --- | --- | --- | --- | --- | --- |
| hero_idle | `Chibi macaque noodle ninja with headband and chopstick holster, crouched ready pose beside noodle bowl, cheeky grin, high-energy kawaii 3D toy style, warm neon kitchen tones, centered clean layout.` | `Create Momo as a full-body macaque noodle mascot in crouched ready hero pose, headband and chopstick holster, noodle bowl prop. Keep a cheeky grin, high-energy but cute toy-like 3D materials, warm neon kitchen tones, and clean UI-safe composition.` | `NEG_BASE` | `STYLE_BASE + macaque-face + headband + chopstick-holster` | `Cookbook noodle category hero art.` |
| skill_action | `Macaque chef pulls long noodles in a swift spinning motion, flour streaks and steam ribbons, athletic martial-arts pose, polished 3D toy aesthetic, vibrant warm lighting, minimal background, sharp silhouette.` | `Show Momo pulling long noodles in a swift spinning move, flour streaks and steam ribbons tracing martial-arts energy. Keep athletic pose readable, polished kawaii 3D toy style, vibrant warm lighting, and minimal background so the character dominates.` | `NEG_BASE` | `STYLE_BASE + noodle-pull-spin + steam-ribbons + athletic-pose` | `Cook screen dynamic cooking challenge moments.` |
| narrator_emote | `Playful macaque mascot points chopsticks toward next noodle step, excited encouraging expression, soft rounded 3D toy style, light steam particles, uncluttered scene with safe space for captions.` | `Narrator framing: Momo points chopsticks toward the next noodle step with excited encouragement. Keep rounded soft toy texture, subtle steam particles, and a clean side-weighted composition that leaves space for captions and timer chips.` | `NEG_BASE` | `STYLE_BASE + chopstick-pointer + excited-coach + noodle-step` | `Cooking flow narration for fast noodle steps.` |

## QA Checklist (Applied)

- Recraft prompts constrained to short form for character-limited engines.
- Each mascot has exactly 3 variants: `hero_idle`, `skill_action`, `narrator_emote`.
- Each entry includes all required fields: engine prompts, negative prompt, style lock tokens, and usage notes.
