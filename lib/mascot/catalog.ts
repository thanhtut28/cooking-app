import type { ImageSource } from "expo-image";

const MASCOT_IMAGE_BY_ANIMAL: Record<string, ImageSource> = {
  bear: require("@/images/mascots/bear.png"),
  octopus: require("@/images/mascots/octopus-badge.png"),
  pig: require("@/images/mascots/pig-animal-mascot-like-duolingo-style-detailed-ani.png"),
  sushi: require("@/images/mascots/sushi.png"),
  wok: require("@/images/mascots/wok.png"),
};

const MASCOT_ANIMAL_ALIASES: Record<string, string> = {
  boar: "pig",
  panda: "bear",
};

function normalizeAnimal(animal: string | null | undefined): string {
  if (!animal) {
    return "";
  }

  return animal.trim().toLowerCase();
}

export function resolveMascotImageSource(
  animal: string | null | undefined,
): ImageSource | null {
  const normalizedAnimal = normalizeAnimal(animal);
  if (!normalizedAnimal) {
    return null;
  }

  const mascotKey = MASCOT_ANIMAL_ALIASES[normalizedAnimal] ?? normalizedAnimal;
  return MASCOT_IMAGE_BY_ANIMAL[mascotKey] ?? null;
}
