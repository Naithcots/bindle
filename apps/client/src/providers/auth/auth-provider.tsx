import { type ReactNode, useEffect, useState } from "react";
import { trpcClient } from "@/lib/singletons";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContext["user"] | null>(null);
  const [isReady, setIsReady] = useState(false);

  const signIn: AuthContext["signIn"] = (user, token) => {
    localStorage.setItem("token", token);
    setUser(user);
  };

  const signOut: AuthContext["signOut"] = async () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      trpcClient.auth.current
        .query()
        .then((data) => setUser(data))
        .catch(() => setUser(null))
        .finally(() => setIsReady(true));
    } else {
      setUser(null);
      setIsReady(true);
    }
  }, []);

  if (!isReady) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
