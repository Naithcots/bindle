import { type ReactNode, useEffect, useState } from "react";
import { fetchClient } from "@/api/client";
import DefaultPending from "@/components/default/pending";
import { AuthContext, clearAuthToken, setAuthToken } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContext["user"] | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const signIn: AuthContext["signIn"] = (user, token) => {
    setAuthToken(token);
    setUser(user);
    setIsAuthenticated(true);
  };

  const signOut: AuthContext["signOut"] = async () => {
    clearAuthToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    // Fetch client with auth middleware
    fetchClient
      .GET("/auth/current")
      .then(({ response, data }) => {
        if (response.ok && data) {
          setUser(data);
          setIsAuthenticated(true);
        }
      })
      .catch(() => {
        clearAuthToken();
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <DefaultPending />;
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
