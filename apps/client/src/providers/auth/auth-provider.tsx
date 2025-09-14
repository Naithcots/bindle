import { useEffect, useState, type ReactNode } from "react";
import { trpc } from "../../../lib/trpc";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContext["user"]>(undefined);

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
      trpc.auth.current.query().then((data) => {
        if (data) {
          setUser(data);
        } else {
          setUser(null);
        }
      });
    }
  }, []);

  if (user === undefined) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
