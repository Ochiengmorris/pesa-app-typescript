import { colors, neo } from "@/constants/theme";
import React from "react";
import {
  Pressable,
  PressableProps,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";

/**
 *  - `className` / `style`               → the OUTER wrapper (margin, flex, width…)
 *  - `contentClassName` / `contentStyle` → the visible FACE (padding, alignment…)
 */
export type NeoBoxProps = {
  children?: React.ReactNode;
  bg?: string;
  radius?: number;
  offset?: number;
  borderWidth?: number;
  borderColor?: string;
  shadowColor?: string;
  /** Pressed-in look: the face slides onto its shadow. */
  pressed?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  contentClassName?: string;
  contentStyle?: StyleProp<ViewStyle>;
};

export function NeoBox({
  children,
  bg = colors.white,
  radius = neo.radius,
  offset = neo.offset,
  borderWidth = neo.border,
  borderColor = colors.ink,
  shadowColor = colors.ink,
  pressed = false,
  className,
  style,
  contentClassName,
  contentStyle,
}: NeoBoxProps) {
  return (
    <View
      className={className}
      style={[{ paddingRight: offset, paddingBottom: offset }, style]}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: offset,
          left: offset,
          right: 0,
          bottom: 0,
          borderRadius: radius,
          backgroundColor: shadowColor,
          opacity: pressed ? 0 : 1,
        }}
      />
      <View
        className={contentClassName}
        style={[
          {
            flexGrow: 1,
            backgroundColor: bg,
            borderRadius: radius,
            borderWidth,
            borderColor,
            transform: [
              { translateX: pressed ? offset : 0 },
              { translateY: pressed ? offset : 0 },
            ],
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export type NeoPressableProps = NeoBoxProps &
  Pick<
    PressableProps,
    "onPress" | "onLongPress" | "disabled" | "accessibilityLabel" | "hitSlop"
  >;

/** A NeoBox you can tap. It presses down into its own shadow. */
export function NeoPressable({
  onPress,
  onLongPress,
  disabled,
  accessibilityLabel,
  hitSlop,
  className,
  style,
  ...box
}: NeoPressableProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={className}
      style={style}
    >
      {({ pressed }) => (
        <NeoBox
          {...box}
          style={{ flexGrow: 1 }}
          pressed={pressed && !disabled}
        />
      )}
    </Pressable>
  );
}

export default NeoBox;