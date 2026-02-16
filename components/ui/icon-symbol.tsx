import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight } from "expo-symbols";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

// SF Symbol name mapping to Material Icons
const MAPPING = {
   "house.fill": "home",
   "book.fill": "menu-book",
   "flame.fill": "local-fire-department",
   "cart.fill": "shopping-cart",
   "person.crop.circle.fill": "account-circle",
   "chevron.right": "chevron-right",
   // Macro Icons
   protein: "fitness-center",
   carbs: "spa",
   fat: "opacity",
   fiber: "leaf",
   sugar: "icecream",
   sodium: "info",
} as const;

export type IconSymbolName = keyof typeof MAPPING;

export function IconSymbol({
   name,
   size = 24,
   color,
   style,
}: {
   name: IconSymbolName;
   size?: number;
   color: string | OpaqueColorValue;
   style?: StyleProp<TextStyle>;
   weight?: SymbolWeight;
}) {
   return <MaterialIcons color={color} size={size} name={MAPPING[name] as any} style={style} />;
}
