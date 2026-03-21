import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "../types";
import { authClient } from "../lib/auth-client";
import { apiGet } from "../lib/api-client";

interface MeResponse {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: "owner" | "staff" | "user";
  clubId: number | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: session, isPending } = authClient.useSession();
  const [meData, setMeData] = useState<MeResponse | null>(null);
  const [meFetched, setMeFetched] = useState(false);

  const sessionUser = session?.user ?? null;

  useEffect(() => {
    console.log("[AuthContext] effect fired — isPending:", isPending, "sessionUser:", sessionUser?.id ?? null);
    if (isPending) return;
    if (!sessionUser) {
      console.log("[AuthContext] no session user, skipping /me fetch");
      setMeData(null);
      setMeFetched(true);
      return;
    }
    setMeFetched(false);
    console.log("[AuthContext] fetching /api/users/me for user:", sessionUser.id);
    apiGet<MeResponse>("/api/users/me")
      .then((data) => {
        console.log("[AuthContext] /me response:", data);
        setMeData(data);
      })
      .catch((err) => {
        console.error("[AuthContext] /me fetch failed:", err);
        setMeData(null);
      })
      .finally(() => setMeFetched(true));
  }, [sessionUser?.id, isPending]);

  const frontendRole = (role: MeResponse["role"] | undefined): User["role"] => {
    if (role === "owner") return "clubAdmin";
    if (role === "staff") return "staff";
    return "user";
  };

  const user: User | null = sessionUser
    ? {
        id: sessionUser.id,
        name: sessionUser.name ?? sessionUser.email.split("@")[0],
        email: sessionUser.email,
        avatar: sessionUser.image ?? undefined,
        role: frontendRole(meData?.role),
        clubId: meData?.clubId != null ? String(meData.clubId) : undefined,
      }
    : null;

  const token =
    (session?.session as Record<string, unknown> | undefined)?.token as string ??
    session?.session?.id ??
    null;

  const login = async () => {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/login`,
    });
  };

  const logout = async () => {
    await authClient.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!session?.user,
        login,
        logout,
        loading: isPending || !meFetched,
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
