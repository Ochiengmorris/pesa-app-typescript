import CustomButton from "@/components/CustomButton";
import Header from "@/components/Header";
import LoadingOverlay from "@/components/LoadingOverlay";
import { useAlert } from "@/context/AlertProvider";
import { Transaction, useAuthStore } from "@/context/store/AuthStore";
import {
  parseAmount,
  sanitizeAmountInput,
  validateAmount,
} from "@/utils/amount";
import { isValidPhone } from "@/utils/phone";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const RequestMoney = () => {
  const { requestMoney, isLoading } = useAuthStore();
  const { showAlert } = useAlert();
  const [amount, setAmount] = useState("");
  const [contact, setContact] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRequestMoney = async () => {
    const parsedAmount = parseAmount(amount);

    if (!isValidPhone(contact)) {
      showAlert("Error", "Please enter a valid phone number.");
      return;
    }
    const amountError = validateAmount(parsedAmount);
    if (amountError) {
      showAlert("Error", amountError);
      return;
    }

    setSubmitting(true);
    const result = await requestMoney({
      amount: parsedAmount,
      senderPhone: contact,
    });
    setSubmitting(false);

    if (result.status === "SUCCESS") {
      handleNavigation({
        message: result.data.message,
        transaction: result.data.transaction,
      });
      setAmount("");
      setContact("");
    } else {
      showAlert("Error", result.message);
    }
  };

  const handleNavigation = ({
    message,
    transaction,
  }: {
    message: string;
    transaction: Transaction;
  }) => {
    router.replace({
      pathname: "/transactions/success-transaction",
      params: { transaction: JSON.stringify(transaction), message },
    });
  };

  return (
    <>
      <SafeAreaView className="bg-primary h-full">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <Header name={"Request Money"} to={() => router.back()} />

            <View className={`space-y-2 mx-4 mt-7`}>
              <Text className="mb-2 text-gray-700 text-lg font-pmedium">
                Phone number
              </Text>
              <TextInput
                className="p-4 rounded-2xl bg-primary border border-gray-500/30 flex-row font-pregular text-xl text-secondary focus:border-secondary/80"
                value={contact}
                placeholder={"e.g. 0712345678"}
                placeholderTextColor={"#7b7b8b"}
                onChangeText={setContact}
                keyboardType="phone-pad"
              />
            </View>

            <View className={`space-y-2 mx-4 mt-7`}>
              <Text className="mb-2 text-gray-700 text-xl font-psemibold">
                Set Amount
              </Text>
              <Text className="mb-2 text-gray-700 text-sm font-plight">
                How much would you like to request?
              </Text>
              <TextInput
                className="text-center mx-4 p-4 border-b-2 border-gray-500/30 flex-row font-psemibold text-2xl text-secondary focus:border-gray-500/80"
                value={amount}
                placeholder={"0"}
                placeholderTextColor={"#7b7b8b"}
                onChangeText={(ev) => setAmount(sanitizeAmountInput(ev))}
                keyboardType="decimal-pad"
              />
            </View>

            <CustomButton
              title={submitting ? "Requesting..." : "Request"}
              containerStyles={"mx-5 mt-12"}
              handlePress={handleRequestMoney}
              isLoading={submitting}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {isLoading && <LoadingOverlay />}
    </>
  );
};

export default RequestMoney;