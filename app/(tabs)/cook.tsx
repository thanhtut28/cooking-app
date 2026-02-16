import { useRouter } from "expo-router";
import { useIsFocused } from "@react-navigation/native";
import { useEffect } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
   Easing,
   FadeIn,
   cancelAnimation,
   useAnimatedStyle,
   useSharedValue,
   withDelay,
   withRepeat,
   withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { QuestCard } from "@/components/cook/action-tile";
import {
   BookFilledIcon,
   DiceFilledIcon,
   LinkFilledIcon,
   WandFilledIcon,
} from "@/components/cook/cook-icons";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";

export default function CookScreen() {
   const router = useRouter();
   const insets = useSafeAreaInsets();
   const isFocused = useIsFocused();
   const heroFloatY = useSharedValue(0);
   const heroPulse = useSharedValue(1);

   useEffect(() => {
      if (!isFocused) {
         cancelAnimation(heroFloatY);
         cancelAnimation(heroPulse);
         heroFloatY.value = 0;
         heroPulse.value = 1;
         return;
      }

      heroFloatY.value = withDelay(
         320,
         withRepeat(
            withTiming(-3, {
               duration: 1800,
               easing: Easing.inOut(Easing.quad),
            }),
            -1,
            true,
         ),
      );

      heroPulse.value = withDelay(
         320,
         withRepeat(
            withTiming(0.97, {
               duration: 2100,
               easing: Easing.inOut(Easing.quad),
            }),
            -1,
            true,
         ),
      );

      return () => {
         cancelAnimation(heroFloatY);
         cancelAnimation(heroPulse);
      };
   }, [heroFloatY, heroPulse, isFocused]);

   const heroAmbientStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: heroFloatY.value }],
      opacity: heroPulse.value,
   }));

   return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
         {/* Clean, warmer background tint */}
         <View style={styles.sceneBackground} />

         {/* Standardized decorative dots */}
         <View style={[styles.dot, styles.dotOne]} />
         <View style={[styles.dot, styles.dotTwo]} />
         <View style={[styles.dot, styles.dotThree]} />

         <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
         >
            {/* Hero: Balanced Mascot illustration + mission title */}
            <Animated.View
               entering={FadeIn.duration(280).easing(Easing.out(Easing.cubic))}
               style={[styles.hero, heroAmbientStyle]}
            >
               <Image
                  source={require("@/images/mascots/wok.png")}
                  style={styles.heroImage}
                  resizeMode="contain"
               />
               <Text style={styles.heroTitle}>Chef Quest: Start!</Text>
               <View style={styles.subtitlePill}>
                  <Text style={styles.subtitleText}>Choose your culinary mission</Text>
               </View>
            </Animated.View>

            {/* Mission Cards Area */}
            <View style={styles.questList}>
               <QuestCard
                  label="Import Recipe"
                  icon={<LinkFilledIcon size={40} />}
                  color={colors.gold}
                  colorDark={colors.goldDark}
                  status="READY"
                  onPress={() => router.push("/recipe/import")}
                  enterDelay={80}
               />
               <QuestCard
                  label="From Cookbook"
                  icon={<BookFilledIcon size={40} />}
                  color={colors.blue}
                  colorDark={colors.blueDark}
                  status="READY"
                  onPress={() => router.push("/(tabs)/cookbook")}
                  enterDelay={140}
               />
               <QuestCard
                  label="AI Generate"
                  icon={<WandFilledIcon size={40} />}
                  color={colors.berry}
                  colorDark={colors.purpleDark}
                  status="LOCKED"
                  enterDelay={200}
               />
               <QuestCard
                  label="Surprise Me"
                  icon={<DiceFilledIcon size={40} />}
                  color={colors.coral}
                  colorDark={colors.coralDark}
                  status="LOCKED"
                  enterDelay={260}
               />
            </View>

            {/* Bottom Safe Area Spacing */}
            <View style={{ height: insets.bottom + spacing.xl }} />
         </ScrollView>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      backgroundColor: colors.background,
   },

   sceneBackground: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "#FFFAF5",
   },

   scrollContent: {
      paddingBottom: spacing.xl,
   },

   // Decorative dots using theme colors
   dot: {
      position: "absolute",
      borderRadius: 999,
   },
   dotOne: {
      width: 10,
      height: 10,
      backgroundColor: colors.gold,
      opacity: 0.25,
      top: 100,
      right: 40,
   },
   dotTwo: {
      width: 7,
      height: 7,
      backgroundColor: colors.blue,
      opacity: 0.2,
      top: 160,
      left: 30,
   },
   dotThree: {
      width: 8,
      height: 8,
      backgroundColor: colors.purple,
      opacity: 0.15,
      top: 120,
      right: 80,
   },

   // Hero area refined
   hero: {
      alignItems: "center",
      paddingTop: spacing.md,
      paddingBottom: spacing.lg,
      gap: 4,
   },
   heroImage: {
      width: 180,
      height: 180,
      marginBottom: -10,
   },
   heroTitle: {
      ...typography.h2,
      color: "#3F3F3F",
      fontSize: 28,
      letterSpacing: -0.5,
   },
   subtitlePill: {
      backgroundColor: "rgba(255, 145, 0, 0.08)",
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
      borderRadius: 12,
      borderWidth: 1.2,
      borderColor: "rgba(255, 145, 0, 0.15)",
      marginTop: 2,
   },
   subtitleText: {
      ...typography.label,
      color: "#FF9100",
      fontWeight: "900",
      fontSize: 11,
      letterSpacing: 0.5,
      textTransform: "uppercase",
   },

   // Quest List layout
   questList: {
      paddingHorizontal: spacing.xl,
      gap: spacing.sm,
      marginTop: spacing.md,
   },
});
