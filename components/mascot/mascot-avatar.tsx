import { Image, type ImageSource } from "expo-image";
import { StyleSheet, View } from "react-native";

import { MyChefIcon } from "@/components/ui/tab-icons/my-chef-icon";

export function MascotAvatar({
  size = 64,
  source,
}: {
  size?: number;
  source?: ImageSource | null;
}) {
  const iconSize = Math.max(16, Math.round(size * 0.84));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {source ? (
        <Image
          source={source}
          style={[
            styles.image,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
          contentFit="cover"
        />
      ) : (
        <MyChefIcon size={iconSize} focused={true} color="#FF8A4C" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    backgroundColor: "transparent",
  },
});
