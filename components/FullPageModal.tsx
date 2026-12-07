import CustomButton from "@/components/CustomButton";
import LoadingOverlay from "@/components/LoadingOverlay";
import { images } from "@/constants";
import { Transaction, useAuthStore, User } from "@/context/store/AuthStore";
import { formatDate } from "@/utils/FormatDate";
import FormatMoney from "@/utils/FormatMoney";
import { describeTransaction } from "@/utils/transactionDisplay";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type ModalProps = {
  data: Transaction;
  user: User | null;
  modalVisible: boolean;
  setModalVisible: (visible: boolean) => void;
};

const badgeStyles: Record<Transaction["status"], { box: string; text: string }> =
  {
    completed: { box: "bg-green-200/40", text: "text-green-700" },
    pending: { box: "bg-yellow-200/50", text: "text-yellow-800" },
    rejected: { box: "bg-red-200/50", text: "text-red-700" },
    failed: { box: "bg-red-200/50", text: "text-red-700" },
  };

export default function FullPageModal({
  data,
  user,
  modalVisible,
  setModalVisible,
}: ModalProps) {
  const { isLoading, approveTransaction, rejectTransaction } = useAuthStore();
  const [busy, setBusy] = useState(false);

  const info = describeTransaction(data, user?.id);
  const badge = badgeStyles[data.status];
  // Only the payer (the "sender" of a pending request) can respond to it.
  const canRespond = data.status === "pending" && data.senderId === user?.id;

  const respond = async (action: "approve" | "reject") => {
    if (busy) return;
    setBusy(true);
    const result =
      action === "approve"
        ? await approveTransaction({ transactionId: data.id })
        : await rejectTransaction({ transactionId: data.id });
    setBusy(false);

    if (result.status === "SUCCESS") {
      setModalVisible(false);
      Alert.alert(
        action === "approve" ? "Payment sent" : "Request declined",
        result.data.message
      );
    } else {
      // e.g. "You have Insufficient funds. Top Up to continue"
      Alert.alert("Error", result.message);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: [
          "Pesapp receipt",
          `${info.headline}: KES ${FormatMoney(data.amount, 2)}`,
          `From: ${info.fromName}`,
          `To: ${info.toName}`,
          `Reference: ${data.referenceId}`,
          `Date: ${formatDate(data.transactionDate)}`,
          `Status: ${info.statusText}`,
        ].join("\n"),
      });
    } catch (error) {
      console.warn("Share failed", error);
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
    >
      <View className="h-full bg-secondary-100">
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="flex p-6" style={{ flex: 1 }}>
            {/* Close Button */}
            <View className="flex items-end w-full">
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text className="font-pbold text-gray-600">Close</Text>
              </TouchableOpacity>
            </View>

            {/* Transaction Info */}
            <View className="flex items-center gap-2 mt-14">
              <Text className="font-psemibold">{info.headline}:</Text>
              <View className="w-16 h-16 rounded-full overflow-hidden">
                <Image
                  source={images.profile_male}
                  resizeMode="cover"
                  className="w-full h-full"
                />
              </View>
              <Text className="font-psemibold text-3xl">
                {FormatMoney(data.amount, 2)} KES
              </Text>
              <View className={`px-3 py-1 rounded-xl ${badge.box}`}>
                <Text className={`font-pmedium ${badge.text}`}>
                  {info.statusText}
                </Text>
              </View>
            </View>

            {/* Details Section */}
            <View className="mt-5 bg-secondary-200 flex gap-6 px-4 pt-6 pb-4 rounded-xl">
              {[
                { label: "Type", value: info.typeLabel },
                { label: "From", value: info.fromName },
                { label: "To", value: info.toName },
                { label: "Transaction ID", value: data.referenceId },
                { label: "Date", value: formatDate(data.transactionDate) },
                { label: "Status", value: info.statusText },
              ].map((item) => (
                <View
                  key={item.label}
                  className="flex flex-row items-center justify-between"
                >
                  <Text className="font-pmedium text-gray-500">
                    {item.label}:
                  </Text>
                  <Text
                    className="font-pmedium text-gray-500 flex-1 text-right ml-4"
                    numberOfLines={1}
                  >
                    {item.value}
                  </Text>
                </View>
              ))}

              {/* Accept/Reject for a pending request addressed to this user */}
              {canRespond && (
                <View className="mt-4 space-y-2 flex-row gap-4">
                  <TouchableOpacity
                    onPress={() => respond("reject")}
                    disabled={busy}
                    className={`flex-1 flex-row items-center justify-center gap-2 px-4 py-2 rounded-xl bg-red-500 ${
                      busy ? "opacity-50" : ""
                    }`}
                  >
                    <Text className="font-pmedium text-white">Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => respond("approve")}
                    disabled={busy}
                    className={`flex-1 flex-row items-center justify-center gap-2 px-4 py-2 rounded-xl bg-green-500 ${
                      busy ? "opacity-50" : ""
                    }`}
                  >
                    <Text className="font-pmedium text-white">Accept</Text>
                  </TouchableOpacity>
                </View>
              )}

              {data.status === "pending" && !canRespond && (
                <Text className="text-center font-pmedium text-yellow-800">
                  Waiting for the other person to respond.
                </Text>
              )}

              <View className="mt-6">
                <CustomButton handlePress={handleShare} title={"Share receipt"} />
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
      {isLoading && <LoadingOverlay />}
    </Modal>
  );
}