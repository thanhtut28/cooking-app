import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BoldActionButton, ComingSoonCard } from "@/components/cook/action-tile";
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

   return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
         {/* Warm scene background tint - now full height */}
         <View style={styles.sceneBackground} />

         {/* Decorative floating dots in scene area */}
         <View style={[styles.dot, styles.dotOne]} />
         <View style={[styles.dot, styles.dotTwo]} />
         <View style={[styles.dot, styles.dotThree]} />

         {/* Hero: PNG Wok Mascot illustration + title */}
         <Animated.View entering={FadeIn.duration(300)} style={styles.hero}>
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

         {/* Primary action buttons -- Duolingo-style bold 3D */}
         <View style={styles.actions}>
            <BoldActionButton
               label="Import Recipe"
               icon={<LinkFilledIcon size={40} detailColor="#FFF9E0" />}
               color="#FFD000"
               colorDark="#E5B800"
               onPress={() => router.push("/recipe/import")}
               enterDelay={80}
            />
            <BoldActionButton
               label="From Cookbook"
               icon={<BookFilledIcon size={40} detailColor="#E0FEFF" />}
               color="#00CDD1"
               colorDark="#00A8AB"
               onPress={() => router.push("/(tabs)/cookbook")}
               enterDelay={160}
            />
         </View>

         {/* Coming Soon section -- same size, same 3D treatment */}
         <View style={styles.comingSoonSection}>
            <ComingSoonCard
               label="AI Generate"
               icon={<WandFilledIcon size={40} detailColor="#F9F0FF" />}
               color="#CE82FF"
               colorDark="#A560D6"
               enterDelay={240}
            />
            <ComingSoonCard
               label="Surprise Me"
               icon={<DiceFilledIcon size={40} detailColor="#FFF0F0" />}
               color="#FF5252"
               colorDark="#D32F2F"
               enterDelay={300}
            />
         </View>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      backgroundColor: colors.background,
   },

   // Warm scene background tint
   sceneBackground: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "#FFFAF5", // Cleaner, warmer cream
   },

   // Floating decorative dots
   dot: {
      position: "absolute",
      borderRadius: 999,
   },
   dotOne: {
      width: 10,
      height: 10,
      backgroundColor: "#FFD000",
      opacity: 0.4,
      top: 80,
      right: 40,
   },
   dotTwo: {
      width: 7,
      height: 7,
      backgroundColor: "#00CDD1",
      opacity: 0.35,
      top: 140,
      left: 30,
   },
   dotThree: {
      width: 8,
      height: 8,
      backgroundColor: "#FF5252",
      opacity: 0.3,
      top: 100,
      right: 70,
   },

   // Hero area
   hero: {
      alignItems: "center",
      paddingTop: 0,
      paddingBottom: spacing.xs,
      gap: 2,
      marginTop: -spacing.lg,
   },
   heroImage: {
      width: 200,
      height: 200,
   },
   heroTitle: {
      ...typography.h2,
      color: "#4B4B4B", // Soft charcoal instead of harsh black
      marginTop: -10,
   },
   subtitlePill: {
      backgroundColor: "rgba(255, 145, 0, 0.1)",
      paddingHorizontal: spacing.md,
      paddingVertical: 3,
      borderRadius: 12,
      borderWidth: 1.2,
      borderColor: "rgba(255, 145, 0, 0.25)",
   },
   subtitleText: {
      ...typography.label,
      color: "#FF9100",
      fontWeight: "900",
      fontSize: 12,
      letterSpacing: 0.5,
      textTransform: "uppercase",
   },

   // Bold action buttons
   actions: {
      paddingHorizontal: spacing.xl,
      gap: spacing.md,
      marginTop: spacing.xl,
   },

   // Coming soon
   comingSoonSection: {
      paddingHorizontal: spacing.xl,
      marginTop: spacing.md,
      gap: spacing.md,
   },
});
