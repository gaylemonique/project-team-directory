"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SignInDialog } from "@/components/auth/SignInDialog";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthStatus = "loading" | "signed-in" | "signed-out";

type AuthContextValue = {
  status: AuthStatus;
  /** Controls what the UI offers; database policies enforce the real access. */
  canEdit: boolean;
  openSignIn: () => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(() =>
    isSupabaseConfigured() ? "loading" : "signed-out",
  );
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const { data } = getSupabaseClient().auth.onAuthStateChange(
      (_event, session) => {
        setStatus(
          session && !session.user.is_anonymous ? "signed-in" : "signed-out",
        );
      },
    );

    return () => data.subscription.unsubscribe();
  }, []);

  const openSignIn = useCallback(() => setIsSignInOpen(true), []);
  const closeSignIn = useCallback(() => setIsSignInOpen(false), []);
  const signOut = useCallback(() => {
    // Local scope signs out this browser only, not the user's other devices.
    void getSupabaseClient().auth.signOut({ scope: "local" });
  }, []);

  const value = useMemo(
    () => ({ status, canEdit: status === "signed-in", openSignIn, signOut }),
    [status, openSignIn, signOut],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {isSignInOpen ? <SignInDialog onClose={closeSignIn} /> : null}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
