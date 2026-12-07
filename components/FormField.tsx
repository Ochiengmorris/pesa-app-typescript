import { NeoBox } from "@/components/NeoBox";
import { colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";

type FormFieldProps = Omit<
  TextInputProps,
  "value" | "onChangeText" | "placeholder" | "secureTextEntry"
> & {
  title: string;
  type: "text" | "password";
  value: string;
  placeholder: string;
  handleChangeText: (value: string) => void;
  otherStyles?: string;
  fieldIcon?: keyof typeof Ionicons.glyphMap;
  errorMessage?: string;
};

const FormField = ({
  title,
  type,
  value,
  placeholder,
  handleChangeText,
  otherStyles,
  fieldIcon,
  errorMessage,
  onFocus,
  onBlur,
  ...props
}: FormFieldProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);
  const isPassword = type === "password";

  const shadowColor = errorMessage
    ? colors.rose
    : focused
    ? colors.brand
    : colors.ink;

  return (
    <View className={otherStyles ?? ""}>
      <Text className="text-base mb-2 text-ink font-psemibold">{title}</Text>

      <NeoBox
        radius={16}
        offset={3}
        shadowColor={shadowColor}
        bg={focused ? colors.brandLight : colors.white}
        contentClassName="h-16 px-4 flex-row items-center"
      >
        {fieldIcon && (
          <View className="mr-3">
            <Ionicons name={fieldIcon} size={20} color={colors.ink} />
          </View>
        )}

        <TextInput
          className="flex-1 text-ink font-pmedium text-base"
          value={value}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          onChangeText={handleChangeText}
          secureTextEntry={isPassword && !showPassword}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />

        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            hitSlop={10}
          >
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color={colors.ink}
            />
          </TouchableOpacity>
        )}
      </NeoBox>

      {!!errorMessage && (
        <Text className="text-rose text-sm font-pmedium mt-2">
          {errorMessage}
        </Text>
      )}
    </View>
  );
};
export default FormField;