export type CountryCode =
  | "IT"
  | "FR"
  | "JP"
  | "CN"
  | "TH"
  | "IN"
  | "MX"
  | "ES"
  | "GR"
  | "KR"
  | "VN"
  | "TR"
  | "MA"
  | "LB"
  | "US"
  | "GB"
  | "DE"
  | "BR"
  | "PT"
  | "ID"
  | "PH"
  | "PK"
  | "NG"
  | "ET"
  | "PL"
  | "NL"
  | "BE"
  | "IE"
  | "AT"
  | "CH"
  | "DK"
  | "FI"
  | "SE"
  | "NO"
  | "UA"
  | "RO"
  | "HU"
  | "CZ"
  | "AR"
  | "PE"
  | "CU"
  | "MY"
  | "SG"
  | "TW"
  | "BD"
  | "MM"
  | "KH"
  | "LA"
  | "EG"
  | "DZ"
  | "TN"
  | "KE"
  | "GH"
  | "CL"
  | "CO"
  | "VE"
  | "BO"
  | "CR"
  | "HR"
  | "RS"
  | "AE";

export interface CuisineCountryMeta {
  countryCode: CountryCode;
  countryName: string;
  displayCuisine: string;
}

interface CuisineCountryMapping {
  aliases: string[];
  meta: CuisineCountryMeta;
}

const CUISINE_COUNTRY_MAPPINGS: CuisineCountryMapping[] = [
  {
    aliases: ["italian", "italy"],
    meta: { countryCode: "IT", countryName: "Italy", displayCuisine: "Italian" },
  },
  {
    aliases: ["french", "france"],
    meta: { countryCode: "FR", countryName: "France", displayCuisine: "French" },
  },
  {
    aliases: ["japanese", "japan", "jp"],
    meta: { countryCode: "JP", countryName: "Japan", displayCuisine: "Japanese" },
  },
  {
    aliases: ["chinese", "china", "cn"],
    meta: { countryCode: "CN", countryName: "China", displayCuisine: "Chinese" },
  },
  {
    aliases: ["thai", "thailand", "th"],
    meta: { countryCode: "TH", countryName: "Thailand", displayCuisine: "Thai" },
  },
  {
    aliases: ["indian", "india", "in"],
    meta: { countryCode: "IN", countryName: "India", displayCuisine: "Indian" },
  },
  {
    aliases: ["mexican", "mexico", "mx"],
    meta: { countryCode: "MX", countryName: "Mexico", displayCuisine: "Mexican" },
  },
  {
    aliases: ["spanish", "spain", "es"],
    meta: { countryCode: "ES", countryName: "Spain", displayCuisine: "Spanish" },
  },
  {
    aliases: ["greek", "greece", "gr"],
    meta: { countryCode: "GR", countryName: "Greece", displayCuisine: "Greek" },
  },
  {
    aliases: ["korean", "south korean", "south korea", "korea", "kr"],
    meta: { countryCode: "KR", countryName: "South Korea", displayCuisine: "Korean" },
  },
  {
    aliases: ["vietnamese", "vietnam", "vn"],
    meta: { countryCode: "VN", countryName: "Vietnam", displayCuisine: "Vietnamese" },
  },
  {
    aliases: ["turkish", "turkey", "tr"],
    meta: { countryCode: "TR", countryName: "Turkey", displayCuisine: "Turkish" },
  },
  {
    aliases: ["moroccan", "morocco", "ma"],
    meta: { countryCode: "MA", countryName: "Morocco", displayCuisine: "Moroccan" },
  },
  {
    aliases: ["lebanese", "lebanon", "lb"],
    meta: { countryCode: "LB", countryName: "Lebanon", displayCuisine: "Lebanese" },
  },
  {
    aliases: ["american", "united states", "usa", "us"],
    meta: { countryCode: "US", countryName: "United States", displayCuisine: "American" },
  },
  {
    aliases: ["british", "britain", "united kingdom", "uk", "england", "u.k."],
    meta: { countryCode: "GB", countryName: "United Kingdom", displayCuisine: "British" },
  },
  {
    aliases: ["german", "germany", "de"],
    meta: { countryCode: "DE", countryName: "Germany", displayCuisine: "German" },
  },
  {
    aliases: ["brazilian", "brazil", "brasil", "br"],
    meta: { countryCode: "BR", countryName: "Brazil", displayCuisine: "Brazilian" },
  },
  {
    aliases: ["portuguese", "portugal", "pt"],
    meta: { countryCode: "PT", countryName: "Portugal", displayCuisine: "Portuguese" },
  },
  {
    aliases: ["indonesian", "indonesia", "id"],
    meta: { countryCode: "ID", countryName: "Indonesia", displayCuisine: "Indonesian" },
  },
  {
    aliases: ["filipino", "philippine", "philippines", "ph", "pinoy"],
    meta: { countryCode: "PH", countryName: "Philippines", displayCuisine: "Filipino" },
  },
  {
    aliases: ["pakistani", "pakistan", "pk"],
    meta: { countryCode: "PK", countryName: "Pakistan", displayCuisine: "Pakistani" },
  },
  {
    aliases: ["nigerian", "nigeria", "ng"],
    meta: { countryCode: "NG", countryName: "Nigeria", displayCuisine: "Nigerian" },
  },
  {
    aliases: ["ethiopian", "ethiopia", "et"],
    meta: { countryCode: "ET", countryName: "Ethiopia", displayCuisine: "Ethiopian" },
  },
  {
    aliases: ["polish", "poland", "pl"],
    meta: { countryCode: "PL", countryName: "Poland", displayCuisine: "Polish" },
  },
  {
    aliases: ["dutch", "netherlands", "holland", "nl"],
    meta: { countryCode: "NL", countryName: "Netherlands", displayCuisine: "Dutch" },
  },
  {
    aliases: ["belgian", "belgium", "be"],
    meta: { countryCode: "BE", countryName: "Belgium", displayCuisine: "Belgian" },
  },
  {
    aliases: ["irish", "ireland", "ie"],
    meta: { countryCode: "IE", countryName: "Ireland", displayCuisine: "Irish" },
  },
  {
    aliases: ["austrian", "austria", "at"],
    meta: { countryCode: "AT", countryName: "Austria", displayCuisine: "Austrian" },
  },
  {
    aliases: ["swiss", "switzerland", "ch"],
    meta: { countryCode: "CH", countryName: "Switzerland", displayCuisine: "Swiss" },
  },
  {
    aliases: ["danish", "denmark", "dk"],
    meta: { countryCode: "DK", countryName: "Denmark", displayCuisine: "Danish" },
  },
  {
    aliases: ["finnish", "finland", "fi"],
    meta: { countryCode: "FI", countryName: "Finland", displayCuisine: "Finnish" },
  },
  {
    aliases: ["swedish", "sweden", "se"],
    meta: { countryCode: "SE", countryName: "Sweden", displayCuisine: "Swedish" },
  },
  {
    aliases: ["norwegian", "norway", "no"],
    meta: { countryCode: "NO", countryName: "Norway", displayCuisine: "Norwegian" },
  },
  {
    aliases: ["ukrainian", "ukraine", "ua"],
    meta: { countryCode: "UA", countryName: "Ukraine", displayCuisine: "Ukrainian" },
  },
  {
    aliases: ["romanian", "romania", "ro"],
    meta: { countryCode: "RO", countryName: "Romania", displayCuisine: "Romanian" },
  },
  {
    aliases: ["hungarian", "hungary", "hu"],
    meta: { countryCode: "HU", countryName: "Hungary", displayCuisine: "Hungarian" },
  },
  {
    aliases: ["czech", "czech republic", "cz"],
    meta: { countryCode: "CZ", countryName: "Czech Republic", displayCuisine: "Czech" },
  },
  {
    aliases: ["argentinian", "argentine", "argentina", "ar"],
    meta: { countryCode: "AR", countryName: "Argentina", displayCuisine: "Argentinian" },
  },
  {
    aliases: ["peruvian", "peru", "pe"],
    meta: { countryCode: "PE", countryName: "Peru", displayCuisine: "Peruvian" },
  },
  {
    aliases: ["cuban", "cuba", "cu"],
    meta: { countryCode: "CU", countryName: "Cuba", displayCuisine: "Cuban" },
  },
  {
    aliases: ["malaysian", "malaysia", "my"],
    meta: { countryCode: "MY", countryName: "Malaysia", displayCuisine: "Malaysian" },
  },
  {
    aliases: ["singaporean", "singapore", "sg"],
    meta: { countryCode: "SG", countryName: "Singapore", displayCuisine: "Singaporean" },
  },
  {
    aliases: ["taiwanese", "taiwan", "tw"],
    meta: { countryCode: "TW", countryName: "Taiwan", displayCuisine: "Taiwanese" },
  },
  {
    aliases: ["bangladeshi", "bangladesh", "bd"],
    meta: { countryCode: "BD", countryName: "Bangladesh", displayCuisine: "Bangladeshi" },
  },
  {
    aliases: ["burmese", "myanmar", "burma", "mm"],
    meta: { countryCode: "MM", countryName: "Myanmar", displayCuisine: "Burmese" },
  },
  {
    aliases: ["cambodian", "cambodia", "khmer", "kh"],
    meta: { countryCode: "KH", countryName: "Cambodia", displayCuisine: "Cambodian" },
  },
  {
    aliases: ["laotian", "lao", "laos", "la"],
    meta: { countryCode: "LA", countryName: "Laos", displayCuisine: "Laotian" },
  },
  {
    aliases: ["egyptian", "egypt", "eg"],
    meta: { countryCode: "EG", countryName: "Egypt", displayCuisine: "Egyptian" },
  },
  {
    aliases: ["algerian", "algeria", "dz"],
    meta: { countryCode: "DZ", countryName: "Algeria", displayCuisine: "Algerian" },
  },
  {
    aliases: ["tunisian", "tunisia", "tn"],
    meta: { countryCode: "TN", countryName: "Tunisia", displayCuisine: "Tunisian" },
  },
  {
    aliases: ["kenyan", "kenya", "ke"],
    meta: { countryCode: "KE", countryName: "Kenya", displayCuisine: "Kenyan" },
  },
  {
    aliases: ["ghanaian", "ghana", "gh"],
    meta: { countryCode: "GH", countryName: "Ghana", displayCuisine: "Ghanaian" },
  },
  {
    aliases: ["chilean", "chile", "cl"],
    meta: { countryCode: "CL", countryName: "Chile", displayCuisine: "Chilean" },
  },
  {
    aliases: ["colombian", "colombia", "co"],
    meta: { countryCode: "CO", countryName: "Colombia", displayCuisine: "Colombian" },
  },
  {
    aliases: ["venezuelan", "venezuela", "ve"],
    meta: { countryCode: "VE", countryName: "Venezuela", displayCuisine: "Venezuelan" },
  },
  {
    aliases: ["bolivian", "bolivia", "bo"],
    meta: { countryCode: "BO", countryName: "Bolivia", displayCuisine: "Bolivian" },
  },
  {
    aliases: ["costa rican", "costa rica", "cr"],
    meta: { countryCode: "CR", countryName: "Costa Rica", displayCuisine: "Costa Rican" },
  },
  {
    aliases: ["croatian", "croatia", "hr"],
    meta: { countryCode: "HR", countryName: "Croatia", displayCuisine: "Croatian" },
  },
  {
    aliases: ["serbian", "serbia", "rs"],
    meta: { countryCode: "RS", countryName: "Serbia", displayCuisine: "Serbian" },
  },
  {
    aliases: ["emirati", "uae", "united arab emirates", "ae"],
    meta: { countryCode: "AE", countryName: "United Arab Emirates", displayCuisine: "Emirati" },
  },
];

const CUISINE_LOOKUP = new Map<string, CuisineCountryMeta>(
  CUISINE_COUNTRY_MAPPINGS.flatMap((mapping) =>
    mapping.aliases.map((alias) => [alias, mapping.meta] as const)
  )
);

function toTitleCase(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

export function normalizeCuisine(value: string | undefined): string | null {
  if (!value) {
    return null;
  }

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[,_/]/g, " ")
    .replace(/\s+/g, " ");

  return normalized.length > 0 ? normalized : null;
}

export function getCuisineCountryMeta(cuisine: string | undefined): CuisineCountryMeta | null {
  const normalizedCuisine = normalizeCuisine(cuisine);
  if (!normalizedCuisine) {
    return null;
  }

  return CUISINE_LOOKUP.get(normalizedCuisine) ?? null;
}

export function getCuisineDisplayName(cuisine: string | undefined): string {
  const normalizedCuisine = normalizeCuisine(cuisine);
  if (!normalizedCuisine) {
    return "Cuisine";
  }

  const mappedCuisine = CUISINE_LOOKUP.get(normalizedCuisine);
  if (mappedCuisine) {
    return mappedCuisine.displayCuisine;
  }

  return toTitleCase(normalizedCuisine);
}
