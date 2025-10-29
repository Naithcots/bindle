import { createContext, useContext } from "react";
import type { Outputs } from "../../../lib/trpc";

export type AuthUser = Outputs["auth"]["current"];

export interface AuthContext {
  user: AuthUser | null;
  signIn: (user: AuthUser, token: string) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContext | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
