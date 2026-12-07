import { NeoPressable } from "@/components/NeoBox";
import { colors } from "@/constants/theme";
import { ActivityIndicator, Text } from "react-native";

type Variant = "primary" | "dark" | "light" | "danger" | "success";

const variants: Record<Variant, { bg: string; text: string; spinner: string }> =
  {
    primary: { bg: colors.brand, text: "text-ink", spinner: colors.ink },
    dark: { bg: colors.ink, text: "text-white", spinner: colors.white },
    light: { bg: colors.white, text: "text-ink", spinner: colors.ink },
    danger: { bg: colors.rose, text: "text-ink", spinner: colors.ink },
    success: { bg: colors.leaf, text: "text-ink", spinner: colors.ink },
  };

type CustomButtonProps = {
  title: string;
  handlePress: () => void;
  /** Layout classes for the outer wrapper, e.g. "mt-6 mx-5" or "grow". */
  containerStyles?: string;
  textStyles?: string;
  isLoading?: boolean;
  disabled?: boolean;
  variant?: Variant;
};

const CustomButton = ({
  title,
  handlePress,
  containerStyles,
  textStyles,
  isLoading,
  disabled,
  variant = "primary",
}: CustomButtonProps) => {
  const v = variants[variant];
  const inactive = isLoading || disabled;

  return (
    <NeoPressable
      onPress={handlePress}
      disabled={inactive}
      bg={v.bg}
      radius={16}
      className={containerStyles}
      contentClassName="min-h-[56px] items-center justify-center px-5"
      contentStyle={{ opacity: disabled ? 0.5 : 1 }}
    >
      {isLoading ? (
        <ActivityIndicator color={v.spinner} />
      ) : (
        <Text className={`${v.text} font-pbold text-lg ${textStyles ?? ""}`}>
          {title}
        </Text>
      )}
    </NeoPressable>
  );
};
export default CustomButton;