import type { NudgeContext, NudgeTemplate } from "@/lib/mascot/types";

const NUDGE_TEMPLATES: Record<NudgeContext, readonly NudgeTemplate[]> = {
  recipe_opened: [
    {
      context: "recipe_opened",
      tone: "encourage",
      motionPreset: "gentle_bounce",
      hapticPreset: "selection",
      cooldownMs: 0,
      priority: 20,
      messages: [
        "Apron on. This one is going to be delicious.",
        "Chef mode activated. You already picked a good recipe.",
        "I brought extra confidence. You bring the heat.",
        "Small moves, big flavor. Let's cook this together.",
      ],
    },
  ],
  ingredients_review: [
    {
      context: "ingredients_review",
      tone: "hint",
      motionPreset: "wiggle_hint",
      hapticPreset: "selection",
      cooldownMs: 12000,
      priority: 50,
      messages: [
        "Great prep. Your mise en place is looking sharp.",
        "Nice pace. Keep checking ingredients as you go.",
        "That rhythm is perfect. One ingredient at a time.",
        "You're building momentum. Keep this flow.",
      ],
    },
  ],
  step_start: [
    {
      context: "step_start",
      tone: "hint",
      motionPreset: "wiggle_hint",
      hapticPreset: "none",
      cooldownMs: 8000,
      priority: 45,
      messages: [
        "Read once, then cook with confidence.",
        "Slow is smooth. Smooth is tasty.",
        "Heat steady, hands steady, flavor steady.",
        "You're on track. Nail this step and roll on.",
      ],
    },
  ],
  step_complete: [
    {
      context: "step_complete",
      tone: "celebrate",
      motionPreset: "pop_celebrate",
      hapticPreset: "success",
      cooldownMs: 6000,
      priority: 80,
      messages: [
        "Clean execution. That's a chef step.",
        "Perfect. One more layer of flavor unlocked.",
        "That step was crisp. Keep cooking.",
        "You nailed it. Kitchen aura +1.",
      ],
    },
  ],
  timer_running: [
    {
      context: "timer_running",
      tone: "reassure",
      motionPreset: "soft_fade",
      hapticPreset: "none",
      cooldownMs: 15000,
      priority: 35,
      messages: [
        "Timer's running. You've got this window covered.",
        "Perfect timing. Stay close and trust your senses.",
        "Good control. Let the timer do the counting.",
        "Steady now. Flavor is developing nicely.",
      ],
    },
  ],
  timer_done: [
    {
      context: "timer_done",
      tone: "celebrate",
      motionPreset: "pop_celebrate",
      hapticPreset: "success",
      cooldownMs: 0,
      priority: 90,
      messages: [
        "Time's up. Go go go, chef.",
        "That timer just handed you a perfect moment.",
        "Right on cue. Move to the next action.",
        "Prime timing. Finish this step strong.",
      ],
    },
  ],
  streak_milestone: [
    {
      context: "streak_milestone",
      tone: "celebrate",
      motionPreset: "pop_celebrate",
      hapticPreset: "success",
      cooldownMs: 0,
      priority: 100,
      messages: [
        "Kitchen streak unlocked. You're cooking hot.",
        "Milestone hit. Chef energy is immaculate.",
        "Let's go. That progress bar is flying.",
        "Big win. You're in full control now.",
      ],
    },
  ],
  error_recovery: [
    {
      context: "error_recovery",
      tone: "reassure",
      motionPreset: "soft_fade",
      hapticPreset: "warning",
      cooldownMs: 0,
      priority: 110,
      messages: [
        "No stress. Small reset and we're back.",
        "Every chef improvises. You've got options.",
        "We're still in this. One calm step at a time.",
        "Tiny detour, same destination: delicious.",
      ],
    },
  ],
  servings_adjusted: [
    {
      context: "servings_adjusted",
      tone: "encourage",
      motionPreset: "gentle_bounce",
      hapticPreset: "selection",
      cooldownMs: 12000,
      priority: 60,
      messages: [
        "Portions adjusted. Smart move for your table.",
        "Nice scaling. You're cooking with intention.",
        "Great call on servings. Balance is everything.",
        "Amounts tuned. This is chef-level planning.",
      ],
    },
  ],
  idle_prompt: [
    {
      context: "idle_prompt",
      tone: "hint",
      motionPreset: "wiggle_hint",
      hapticPreset: "none",
      cooldownMs: 18000,
      priority: 25,
      messages: [
        "Need a nudge? Peek the next step now.",
        "Quick check: heat, seasoning, and timer.",
        "You can do a tiny prep while this rests.",
        "When you're ready, I'll guide the next move.",
      ],
    },
  ],
};

export function getNudgeTemplates(context: NudgeContext): readonly NudgeTemplate[] {
  return NUDGE_TEMPLATES[context];
}
