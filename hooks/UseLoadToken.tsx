import { TOKEN_KEY, useAuthStore } from "@/context/store/AuthStore";
import { setAuthToken } from "@/lib/api";
import * as SecureStore from "expo-secure-store";
import { jwtDecode } from "jwt-decode";
import { useEffect } from "react";

const useLoadToken = () => {
  useEffect(() => {
    const loadToken = async () => {
      const { setAuthState, setIsLoading, fetchData } =
        useAuthStore.getState();
      const signedOut = () =>
        setAuthState({ token: null, authenticated: false });

      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (!token) return signedOut();

        const { exp } = jwtDecode<{ exp: number }>(token);
        if (exp * 1000 < Date.now()) {
          await SecureStore.deleteItemAsync(TOKEN_KEY);
          return signedOut();
        }

        setAuthToken(token);
        // Load the profile first so isVerified is known before navigating.
        const loaded = await fetchData();
        if (loaded) setAuthState({ token, authenticated: true });
        else signedOut();
      } catch (error) {
        console.warn("Failed to load the saved session", error);
        signedOut();
      } finally {
        setIsLoading(false);
      }
    };

    loadToken();
  }, []);
};

export default useLoadToken;