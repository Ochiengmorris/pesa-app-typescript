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
  ...props
}: FormFieldProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <View className={`space-y-2 ${otherStyles ?? ""}`}>
      <Text className="text-base mb-2 text-gray-700 font-pmedium">{title}</Text>
      <View
        className={`border-2 ${
          errorMessage ? "border-red-500/60" : "border-gray-200/30"
        } w-full h-16 px-4 bg-primary rounded-2xl focus:border-secondary items-center flex-row`}
      >
        {fieldIcon && (
          <Ionicons
            name={fieldIcon}
            className="mr-2"
            size={18}
            color={"#752fce"}
          />
        )}

        <TextInput
          className="flex-1 text-black font-psemibold text-base"
          value={value}
          placeholder={placeholder}
          placeholderTextColor={"#7b7b8b"}
          onChangeText={handleChangeText}
          secureTextEntry={isPassword && !showPassword}
          {...props}
        />

        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons name={!showPassword ? "eye" : "eye-off"} size={18} />
          </TouchableOpacity>
        )}
      </View>
      {!!errorMessage && (
        <Text className="text-red-600 text-sm font-pregular mt-1">
          {errorMessage}
        </Text>
      )}
    </View>
  );
};
export default FormField;