import CustomButton from "@/components/CustomButton";
import FormField from "@/components/FormField";
import LoadingOverlay from "@/components/LoadingOverlay";
import { Routes } from "@/constants/Routes";
import { useAuthStore } from "@/context/store/AuthStore";
import {
  SignUpErrors,
  SignUpForm,
  validateSignUp,
} from "@/utils/validation";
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

const SignUp = () => {
  const { register, isLoading } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<SignUpForm>({
    username: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState<SignUpErrors>({});

  const setField = (field: keyof SignUpForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const Submit = async () => {
    const found = validateSignUp(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    setIsSubmitting(true);
    const result = await register(form);
    setIsSubmitting(false);

    if (result.status === "SUCCESS") {
      router.replace(Routes.VERIFY_EMAIL);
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
                Sign Up
              </Text>
            </View>

            <View className="mb-6">
              <FormField
                type="text"
                title={"Username"}
                value={form.username}
                otherStyles={"mx-4"}
                handleChangeText={setField("username")}
                placeholder={"Enter username"}
                fieldIcon={"person-outline"}
                errorMessage={errors.username}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <FormField
                title="Email"
                type="text"
                value={form.email}
                placeholder={"Enter Email Address"}
                handleChangeText={setField("email")}
                otherStyles="mt-7 mx-4"
                fieldIcon={"mail-outline"}
                errorMessage={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <FormField
                title={"Phone number"}
                type="text"
                value={form.phone}
                handleChangeText={setField("phone")}
                placeholder={"0712345678"}
                otherStyles={"mx-4 mt-7"}
                fieldIcon={"call-outline"}
                errorMessage={errors.phone}
                keyboardType="phone-pad"
              />

              <FormField
                title="Password"
                type={"password"}
                value={form.password}
                placeholder={"At least 8 characters"}
                handleChangeText={setField("password")}
                otherStyles="mt-7 mx-4"
                fieldIcon={"lock-closed-outline"}
                errorMessage={errors.password}
                autoCapitalize="none"
              />

              <View className="mx-4 flex flex-row gap-4 mt-10 min-h-[62px]">
                <CustomButton
                  title="Sign Up"
                  handlePress={Submit}
                  containerStyles="grow"
                  isLoading={isSubmitting}
                />
              </View>
            </View>

            <Text className="font-pmedium text-center">
              Already have an account{" "}
              <Link href="/sign-in" className="text-secondary underline">
                Sign in
              </Link>
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {isLoading && <LoadingOverlay />}
    </>
  );
};
export default SignUp;