import axios, { AxiosError, AxiosResponse } from "axios";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (__DEV__) console.log("API_URL =", API_URL);

if (!API_URL) {
  console.warn("EXPO_PUBLIC_API_URL is not set. Check your .env file.");
}

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export type ApiResult<T> =
  | { status: "SUCCESS"; data: T }
  | { status: "ERROR"; message: string };

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

/** Turns any thrown error into a message that is safe to show the user. */
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return error.code === "ECONNABORTED"
        ? "The request timed out. Please try again."
        : "Cannot reach the server. Check your internet connection.";
    }
    const { status, data } = error.response;
    if (status === 429) {
      return "Too many attempts. Please wait a minute and try again.";
    }
    const message = (data as { message?: unknown } | undefined)?.message;
    if (typeof message === "string" && message) return message;
    if (Array.isArray(message) && message.length) return message.join(", ");
  }
  return fallback;
}

/** Runs a request and never throws: always returns SUCCESS or ERROR. */
export async function request<T>(
  call: Promise<AxiosResponse<T>>,
  fallback?: string
): Promise<ApiResult<T>> {
  try {
    const res = await call;
    return { status: "SUCCESS", data: res.data };
  } catch (error) {
    if (__DEV__) {
      console.warn("API error:", error instanceof Error ? error.message : error);
    }
    return { status: "ERROR", message: getErrorMessage(error, fallback) };
  }
}

// ---- Session expiry -------------------------------------------------------
// The API answers 401 (no token) or 403 "Forbidden" (invalid/expired token).
// A 403 with any other message is a normal permission error (for example
// "You are not authorized to accept this transaction"), so it is NOT a logout.

let onSessionExpired: (() => void) | null = null;

export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

const AUTH_PATHS = ["/user/login", "/user/register"];

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: unknown }>) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const url = error.config?.url ?? "";

    const isAuthCall = AUTH_PATHS.some((path) => url.includes(path));
    const sessionInvalid =
      status === 401 || (status === 403 && message === "Forbidden");

    if (sessionInvalid && !isAuthCall) onSessionExpired?.();
    return Promise.reject(error);
  }
);