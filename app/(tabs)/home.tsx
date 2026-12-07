import EmptyState from "@/components/EmptyState";
import FullPageModal from "@/components/FullPageModal";
import MoneyCard from "@/components/MoneyCard";
import TransactionRow from "@/components/TransactionRow";
import { icons, images } from "@/constants";
import { Routes } from "@/constants/Routes";
import { Transaction, useAuthStore } from "@/context/store/AuthStore";
import { usePushNotifications } from "@/hooks/UsePushNotifications";
import { formatDate } from "@/utils/FormatDate";
import FormatMoney from "@/utils/FormatMoney";
import isRecentTransaction from "@/utils/RecentTransaction";
import { router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
const HomePage = () => {
  const { user, fetchData, transactions, setExpoPushToken } = useAuthStore();
  const { expoPushToken } = usePushNotifications();
  const segments = useSegments();
  const [isHome, setIsHome] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction>();

  useEffect(() => {
    if (expoPushToken?.data) {
      setExpoPushToken(expoPushToken?.data);
    }
  }, [expoPushToken?.data]);

  const route = segments.join("/");
  useEffect(() => {
    setIsHome(route === "(tabs)/home");
  }, [route]);

  // LoadNotification({ setExpoPushToken });

  const filteredData = useMemo(() => {
    if (!transactions) return [];

    return transactions.filter(
      (item) =>
        item.status === "pending" || isRecentTransaction(item.transactionDate),
    );
  }, [transactions]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchData();
    } catch (error) {
      console.error("Failed to refresh data:", error);
    }
    setRefreshing(false);
  };

  const handleTransactionPress = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setModalVisible(true);
  };

  const iconTint = "#66488d";

  return (
    <View className="bg-primary h-full relative">
      <View className="bg-secondary pt-[50px] flex flex-row items-center justify-between pb-32 px-5 ">
        {/* User balance and profile */}
        <View className="flex flex-row items-center">
          <TouchableOpacity
            onPress={() => router.push(Routes.PROFILE)}
            className="w-16 h-16 rounded-full mr-4 overflow-hidden"
          >
            <Image
              source={images.profile_male}
              resizeMode="cover"
              className="w-full h-full"
            />
          </TouchableOpacity>
          <View className="flex gap-1">
            <Text className="text-gray-200/90 text-lg font-pregular">
              Total Balance
            </Text>
            <Text className="text-gray-100 text-3xl font-psemibold">
              KES {FormatMoney(user?.balance)}
            </Text>
          </View>
        </View>

        <View className=" p-2 bg-primary rounded-full">
          <Image
            source={icons.notification}
            resizeMode="contain"
            className="w-8 h-8"
          />
        </View>
      </View>

      <View className="absolute top-[123px] mx-auto w-full pt-4  ">
        <MoneyCard />
      </View>

      <View className="mt-28">
        <View className="mx-5 mb-2 flex flex-row justify-between">
          <Text className="text-lg font-psemibold"> Popular services</Text>
          <TouchableOpacity>
            <Text className="text-secondary font-psemibold">View all</Text>
          </TouchableOpacity>
        </View>
        <View className="flex-row mb-4 mx-5 justify-center">
          <TouchableOpacity
            className="py-4 px-2 rounded-lg flex justify-center items-center gap-2"
            onPress={() => router.push(Routes.BILLS)}
          >
            <View className="bg-secondary-200 p-4 rounded-full">
              <Image
                source={icons.smartphone}
                resizeMode="contain"
                className="w-10 h-10"
                tintColor={iconTint}
              />
            </View>
            <Text className="font-psemibold">Mobile</Text>
          </TouchableOpacity>
          <TouchableOpacity className="py-4 px-2 rounded-lg flex justify-center items-center gap-2">
            <View className="bg-secondary-200 p-4 rounded-full">
              <Image
                source={icons.light_bulb}
                resizeMode="contain"
                className="w-10 h-10"
                tintColor={iconTint}
              />
            </View>
            <Text className="font-psemibold">Eletricity</Text>
          </TouchableOpacity>
          <TouchableOpacity className="py-4 px-2 rounded-lg flex justify-center items-center gap-2">
            <View className="bg-secondary-200 p-4 rounded-full">
              <Image
                source={icons.kindness}
                resizeMode="contain"
                className="w-10 h-10"
                tintColor={iconTint}
              />
            </View>
            <Text className="font-psemibold">Charity</Text>
          </TouchableOpacity>
          <TouchableOpacity className="py-4 px-2 rounded-lg flex justify-center items-center gap-2">
            <View className="bg-secondary-200 p-4 rounded-full">
              <Image
                source={icons.gas2}
                resizeMode="contain"
                className="w-10 h-10"
                tintColor={iconTint}
              />
            </View>
            <Text className="font-psemibold">Gas</Text>
          </TouchableOpacity>
          <TouchableOpacity className="py-4 px-2 rounded-lg flex justify-center items-center gap-2">
            <View className="bg-secondary-200 p-4 rounded-full">
              <Image
                source={icons.water_drop}
                resizeMode="contain"
                className="w-10 h-10"
                tintColor={iconTint}
              />
            </View>
            <Text className="font-psemibold">Water</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="mx-5 mb-2 flex flex-row justify-between">
        <Text className="text-lg font-psemibold"> Recent Transaction</Text>
        <TouchableOpacity
          onPress={() => router.push(Routes.TRANSACTION_HISTORY)}
        >
          <Text className="text-secondary font-psemibold">View all</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 50 }}
        renderItem={({ item }) => (
          <TransactionRow
            item={item}
            userId={user?.id}
            onPress={handleTransactionPress}
            iconTint={iconTint}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title={"No Transactions yet"}
            subTitle={"Start Transacting Now!"}
          />
        }
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />

      {/* FullPageModal showing selected transaction */}
      {selectedTransaction && (
        <FullPageModal
          data={selectedTransaction} // Pass the selected transaction
          user={user}
          modalVisible={modalVisible}
          setModalVisible={setModalVisible}
        />
      )}
      {isHome && <StatusBar style="light" />}
    </View>
  );
};
export default HomePage;
