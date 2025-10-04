import { createContext, useContext } from "react";

export type AuthUser = {
  email: string;
  id: string;
  profile: {
    nickname: string;
    id: string;
    bio: string;
    avatar: {
      url: string | null;
    };
    userId: string;
  };
  serverCount: number;
};

export interface AuthContext {
  user: AuthUser | null | undefined;
  signIn: (user: AuthUser, token: string) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContext | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
