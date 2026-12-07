import { NeoBox } from "@/components/NeoBox";
import { colors } from "@/constants/theme";
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

const LoadingOverlay = () => {
  return (
    <View style={styles.overlay}>
      <NeoBox
        bg={colors.white}
        shadowColor={colors.brand}
        contentClassName="items-center px-8 py-6"
      >
        <ActivityIndicator size="large" color={colors.brand} />
        <Text className="font-psemibold text-ink mt-3">Please wait…</Text>
      </NeoBox>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(11, 11, 11, 0.45)",
  },
});

export default LoadingOverlay;