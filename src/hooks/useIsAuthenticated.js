import { useEffect } from "react";
import { useShowLogin, useUser } from "@/lib/auth";

export const useIsAuthenticated = () => {
  const { setShowLogin } = useShowLogin();
  const user = useUser();

  // Show login if no session
  useEffect(() => {
    setShowLogin(!user);
  }, [setShowLogin, user]);

  return { isAuthenticated: Boolean(user) };
};
