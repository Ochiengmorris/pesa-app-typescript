import * as SecureStore from "expo-secure-store";
import * as Notifications from "expo-notifications";
import { create } from "zustand";

import {
  api,
  ApiResult,
  getErrorMessage,
  request,
  setAuthToken,
  setSessionExpiredHandler,
} from "@/lib/api";
import { normalizePhone } from "@/utils/phone";

// ---- Types (mirror the API responses) -------------------------------------

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  role: "ADMIN" | "USER";
  balance: number;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionParty {
  id: string;
  email: string;
  username: string;
}

export type TransactionStatus = "pending" | "completed" | "failed" | "rejected";

export interface Transaction {
  id: string;
  referenceId: string;
  amount: number;
  transactionType: string;
  description: string;
  status: TransactionStatus;
  transactionDate: string;
  senderId: string | null; // null for deposits
  receiverId: string;
  sender: TransactionParty | null; // null for deposits
  receiver: TransactionParty;
  createdAt: string;
  updatedAt: string;
}

interface AuthResponse {
  user: User;
  token: string;
  status: "SUCCESS";
  message: string;
}
interface VerifyResponse {
  user: User;
  status: "SUCCESS";
  message: string;
}
export interface TransactionResponse {
  message: string;
  transaction: Transaction;
}
interface DepositResponse {
  message: string;
  status: "SUCCESS";
  balance: number;
}
interface MessageResponse {
  message: string;
}

interface AuthState {
  token: string | null;
  authenticated: boolean;
}

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isVerified: boolean;
  transactions: Transaction[] | null;
  authState: AuthState;
  expoPushToken?: string;
  setAuthState: (authState: AuthState) => void;
  setUser: (user: User | null) => void;
  setIsVerified: (isVerified: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
  setExpoPushToken: (expoPushToken: string | undefined) => void;
  register: (params: {
    username: string;
    phone: string;
    email: string;
    password: string;
  }) => Promise<ApiResult<AuthResponse>>;
  verifyEmail: (code: string) => Promise<ApiResult<VerifyResponse>>;
  resendVerification: () => Promise<ApiResult<MessageResponse>>;
  login: (params: {
    email: string;
    password: string;
  }) => Promise<ApiResult<AuthResponse>>;

  logout: () => Promise<void>;
  /** Reloads profile + transactions. Resolves false if it failed. */
  fetchData: (options?: { silent?: boolean }) => Promise<boolean>;
  sendMoney: (params: {
    amount: number;
    receiverPhone: string;
    description?: string;
  }) => Promise<ApiResult<TransactionResponse>>;
  requestMoney: (params: {
    amount: number;
    senderPhone: string;
    description?: string;
  }) => Promise<ApiResult<TransactionResponse>>;
  deposit: (params: { amount: number }) => Promise<ApiResult<DepositResponse>>;
  approveTransaction: (params: {
    transactionId: string;
  }) => Promise<ApiResult<TransactionResponse>>;
  rejectTransaction: (params: {
    transactionId: string;
  }) => Promise<ApiResult<MessageResponse>>;
}

export const TOKEN_KEY = process.env.EXPO_PUBLIC_TOKEN_KEY ?? "pesapp_token";

// ---- Store -----------------------------------------------------------------

export const useAuthStore = create<AuthStore>((set, get) => {
  async function withLoading<T>(fn: () => Promise<T>): Promise<T> {
    set({ isLoading: true });
    try {
      return await fn();
    } finally {
      set({ isLoading: false });
    }
  }

  async function startSession({ token, user }: { token: string; user: User }) {
    setAuthToken(token);
    set({
      user,
      isVerified: user.isVerified,
      authState: { token, authenticated: true },
    });
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.warn("Could not save the session token", error);
    }
  }

  return {
    user: null,
    isLoading: true,
    isVerified: false,
    transactions: null,
    authState: { token: null, authenticated: false },

    setAuthState: (authState) => set({ authState }),
    setUser: (user) => set({ user }),
    setIsVerified: (isVerified) => set({ isVerified }),
    setIsLoading: (isLoading) => set({ isLoading }),
    setExpoPushToken: (expoPushToken) => set({ expoPushToken }),

    register: ({ username, phone, email, password }) =>
      withLoading(async () => {
        const result = await request(
          api.post<AuthResponse>("/user/register", {
            username: username.trim(),
            email: email.trim(),
            phone: normalizePhone(phone),
            password,
          }),
        );
        if (result.status === "SUCCESS") await startSession(result.data);
        return result;
      }),

    login: ({ email, password }) =>
      withLoading(async () => {
        const result = await request(
          api.post<AuthResponse>("/user/login", {
            email: email.trim(),
            password,
          }),
        );
        if (result.status === "SUCCESS") await startSession(result.data);
        return result;
      }),

    verifyEmail: (code) =>
      withLoading(async () => {
        const result = await request(
          api.post<VerifyResponse>("/user/verify-email", { code }),
        );
        if (result.status === "SUCCESS") {
          set({
            user: result.data.user,
            isVerified: result.data.user.isVerified,
          });
        }
        return result;
      }),

    resendVerification: () =>
      request(api.post<MessageResponse>("/user/resend-verification")),

    logout: async () => {
      set({ isLoading: true });
      try {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } catch (error) {
        console.warn("Could not clear the session token", error);
      }
      try {
        // Don't leave the previous user's notifications in the tray.
        await Notifications.dismissAllNotificationsAsync();
      } catch (error) {
        console.warn("Could not clear notifications", error);
      }
      setAuthToken(null);
      set({
        user: null,
        transactions: null, // do not leak the previous user's data
        isVerified: false,
        expoPushToken: undefined,
        authState: { token: null, authenticated: false },
        isLoading: false,
      });
    },

    fetchData: async (options) => {
      const silent = options?.silent ?? false;
      if (!silent) set({ isLoading: true });
      try {
        const [me, txs] = await Promise.all([
          api.get<{ user: User }>("/user/me"),
          api.get<{ transactions: Transaction[] }>("/finance/transactions"),
        ]);
        set({
          user: me.data.user,
          isVerified: me.data.user.isVerified,
          transactions: txs.data.transactions,
        });
        return true;
      } catch (error) {
        if (__DEV__)
          console.warn("Failed to fetch data:", getErrorMessage(error));
        return false;
      } finally {
        if (!silent) set({ isLoading: false });
      }
    },

    deposit: ({ amount }) =>
      withLoading(async () => {
        const result = await request(
          api.post<DepositResponse>("/finance/deposit", { amount }),
        );
        if (result.status === "SUCCESS") await get().fetchData();
        return result;
      }),

    sendMoney: ({ amount, receiverPhone, description }) =>
      withLoading(async () => {
        const result = await request(
          api.post<TransactionResponse>("/finance/send-money", {
            amount,
            receiverPhone: normalizePhone(receiverPhone),
            transactionType: "wallet",
            description: description ?? "Send money",
          }),
        );
        if (result.status === "SUCCESS") await get().fetchData();
        return result;
      }),

    requestMoney: ({ amount, senderPhone, description }) =>
      withLoading(async () => {
        const result = await request(
          api.post<TransactionResponse>("/finance/request-money", {
            amount,
            senderPhone: normalizePhone(senderPhone),
            transactionType: "wallet",
            description: description ?? "Request money",
          }),
        );
        if (result.status === "SUCCESS") await get().fetchData();
        return result;
      }),

    approveTransaction: ({ transactionId }) =>
      withLoading(async () => {
        const result = await request(
          api.post<TransactionResponse>("/finance/approve-transaction", {
            transactionId,
          }),
        );
        if (result.status === "SUCCESS") await get().fetchData();
        return result;
      }),

    rejectTransaction: ({ transactionId }) =>
      withLoading(async () => {
        const result = await request(
          api.post<MessageResponse>("/finance/reject-transaction", {
            transactionId,
          }),
        );
        if (result.status === "SUCCESS") await get().fetchData();
        return result;
      }),
  };
});

// When the API says the token is no longer valid, sign the user out.
setSessionExpiredHandler(() => {
  void useAuthStore.getState().logout();
});
