import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as Haptics from "expo-haptics";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CookIcon } from "@/components/ui/tab-icons/cook-fab";
import { CookbookIcon } from "@/components/ui/tab-icons/cookbook-icon";
import { GroceriesIcon } from "@/components/ui/tab-icons/groceries-icon";
import { HomeIcon } from "@/components/ui/tab-icons/home-icon";
import { MyChefIcon } from "@/components/ui/tab-icons/my-chef-icon";
import { colors } from "@/constants/colors";

type IconComponent = (props: {
   color: string;
   size: number;
   focused: boolean;
}) => React.JSX.Element;

const TAB_ICONS: Record<string, { icon: IconComponent; color: string }> = {
   index: { icon: HomeIcon, color: colors.red },
   cookbook: { icon: CookbookIcon, color: colors.coral },
   cook: { icon: CookIcon, color: colors.cookFab },
   groceries: { icon: GroceriesIcon, color: "#8898B0" },
   "my-chef": { icon: MyChefIcon, color: colors.purple },
};

const ICON_SIZE = 38;

function TabItem({
   routeName,
   focused,
   onPress,
   onLongPress,
}: {
   routeName: string;
   focused: boolean;
   onPress: () => void;
   onLongPress: () => void;
}) {
   const tabConfig = TAB_ICONS[routeName];
   const scale = useSharedValue(1);

   const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
   }));

   if (!tabConfig) {
      return null;
   }

   const IconComponent = tabConfig.icon;

   const handlePressIn = () => {
      scale.value = withSpring(0.9, { damping: 20, stiffness: 300, overshootClamping: true });
      if (Platform.OS === "ios") {
         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
   };

   const handlePressOut = () => {
      scale.value = withSpring(1, { damping: 20, stiffness: 300, overshootClamping: true });
   };

   return (
      <Pressable
         onPress={onPress}
         onLongPress={onLongPress}
         onPressIn={handlePressIn}
         onPressOut={handlePressOut}
         style={styles.tabSlot}
      >
         <Animated.View style={[styles.tabContent, animatedStyle]}>
            <IconComponent color={tabConfig.color} size={ICON_SIZE} focused={focused} />
         </Animated.View>
      </Pressable>
   );
}

export function CustomTabBar({ state, navigation }: BottomTabBarProps) {
   const insets = useSafeAreaInsets();
   const bottomPadding = Math.max(insets.bottom, 8);

   return (
      <View style={[styles.container, { paddingBottom: bottomPadding }]}>
         <View style={styles.tabRow}>
            {state.routes.map((route, index) => {
               const focused = state.index === index;

               return (
                  <TabItem
                     key={route.key}
                     routeName={route.name}
                     focused={focused}
                     onPress={() => {
                        const event = navigation.emit({
                           type: "tabPress",
                           target: route.key,
                           canPreventDefault: true,
                        });

                        if (!event.defaultPrevented) {
                           if (!focused) {
                              navigation.navigate(route.name);
                           }
                        }
                     }}
                     onLongPress={() => {
                        navigation.emit({
                           type: "tabLongPress",
                           target: route.key,
                        });
                     }}
                  />
               );
            })}
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
   },
   tabRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingTop: 6,
      paddingHorizontal: 4,
   },
   tabSlot: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 60,
   },
   tabContent: {
      alignItems: "center",
      justifyContent: "center",
      padding: 8,
      borderRadius: 18,
   },
});
