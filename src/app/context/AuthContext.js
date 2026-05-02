"use client";
import { createContext, useContext } from "react";
import { SessionProvider, signIn, signOut, useSession } from "next-auth/react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  return (
    <SessionProvider>
      <AuthContent>{children}</AuthContent>
    </SessionProvider>
  );
}

function AuthContent({ children }) {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";
  const isLoading = status === "loading";
  const user = session?.user;

  const loginWithGoogle = () => signIn("google", { callbackUrl: "/user/dashboard" });
  
  const login = (email, password) => 
    signIn("credentials", { 
      email, 
      password, 
      redirect: false 
    });

  const logout = () => signOut({ callbackUrl: "/login" });

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, loginWithGoogle, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
