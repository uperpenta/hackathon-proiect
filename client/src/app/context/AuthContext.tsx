import {
  createContext,
  useContext,
  type ReactNode,
} from "react";
import type { User } from "../types";
import { authClient } from "../lib/auth-client";
import {
  clearSelectedMockGoogleAccount,
  mapSessionUserToAppUser,
  setSelectedMockGoogleAccount,
  type MockGoogleAccount,
} from "../api/auth";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (account?: MockGoogleAccount) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user ? mapSessionUserToAppUser(session.user) : null;
  const token = session?.session?.id ?? null;

  const login = async (account?: MockGoogleAccount) => {
    if (account) {
      setSelectedMockGoogleAccount(account.email);
    }

    await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/login`,
      loginHint: account?.email,
    });
  };

  const logout = async () => {
    await authClient.signOut();
    clearSelectedMockGoogleAccount();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!session?.user,
        login,
        logout,
        loading: isPending,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
