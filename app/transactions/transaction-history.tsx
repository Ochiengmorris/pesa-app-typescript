import { Transaction, useAuthStore } from "@/context/store/AuthStore";
import FormatMoney from "@/utils/FormatMoney";
import { router } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Image,
  RefreshControl,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import EmptyState from "../../components/EmptyState";
import FullPageModal from "../../components/FullPageModal";
import Header from "../../components/Header";
import { icons } from "../../constants";

import { formatDate } from "../../utils/FormatDate";
import TransactionRow from "@/components/TransactionRow";

const AllTransactions = () => {
  const { user, fetchData, transactions } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction>();

  const filteredData = transactions || [];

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

  return (
    <SafeAreaView>
      <View className="bg-primary h-full pt-8">
        <Header name={"All Transactions"} to={() => router.back()} />

        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 50 }}
          renderItem={({ item }) => (
            <TransactionRow
              item={item}
              userId={user?.id}
              onPress={handleTransactionPress}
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
      </View>

      {/* FullPageModal showing selected transaction */}
      {selectedTransaction && (
        <FullPageModal
          user={user}
          data={selectedTransaction}
          modalVisible={modalVisible}
          setModalVisible={setModalVisible}
        />
      )}
    </SafeAreaView>
  );
};
export default AllTransactions;
