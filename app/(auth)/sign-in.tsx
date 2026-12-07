import CustomButton from "@/components/CustomButton";
import FormField from "@/components/FormField";
import LoadingOverlay from "@/components/LoadingOverlay";
import { useAuthStore } from "@/context/store/AuthStore";
import { SignInErrors, validateSignIn } from "@/utils/validation";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SignIn = () => {
  const { login, isLoading } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<SignInErrors>({});

  const setField = (field: "email" | "password") => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const Submit = async () => {
    const found = validateSignIn(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    setIsSubmitting(true);
    const result = await login({
      email: form.email.trim(),
      password: form.password,
    });
    setIsSubmitting(false);

    if (result.status === "SUCCESS") {
      router.replace(result.data.user.isVerified ? "/home" : "/verify-email");
    } else {
      Alert.alert("Error", result.message);
    }
  };

  return (
    <>
      <SafeAreaView className="bg-primary h-full">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            className="mt-24 h-full"
            keyboardShouldPersistTaps="handled"
          >
            <View className="mb-12 mx-4">
              <Text className="text-4xl text-center font-psemibold">
                Sign In
              </Text>
            </View>

            <View className="mb-6">
              <FormField
                title="Email"
                type="text"
                value={form.email}
                placeholder="Enter your email"
                handleChangeText={setField("email")}
                otherStyles={"mx-4"}
                fieldIcon={"mail-outline"}
                errorMessage={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <FormField
                title="Password"
                type="password"
                value={form.password}
                placeholder="Enter your password"
                handleChangeText={setField("password")}
                otherStyles={"mt-7 mx-4"}
                fieldIcon={"lock-closed-outline"}
                errorMessage={errors.password}
                autoCapitalize="none"
              />

              <View className="mx-4 flex flex-row gap-4 mt-10 min-h-[62px]">
                <CustomButton
                  title="Sign In"
                  handlePress={Submit}
                  containerStyles="grow"
                  isLoading={isSubmitting}
                />
              </View>
            </View>

            <Text className="font-pmedium text-center">
              I don't have an account{" "}
              <Link href="/sign-up" className="text-secondary underline">
                Sign up
              </Link>
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {isLoading && <LoadingOverlay />}
    </>
  );
};
export default SignIn;