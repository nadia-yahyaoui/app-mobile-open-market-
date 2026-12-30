import { useRouter } from "expo-router";
import { ROLES } from "../constants/roles";
import { useAuth } from "./use-auth";

export function useAuthAction() {
  const router = useRouter();
  const { user } = useAuth();

  const requireAuth = (
    action: () => void | Promise<void>,
    redirectTo?: string,
  ) => {
    if (!user) {
      router.push({
        pathname: "/(auth)/login",
        params: redirectTo ? { redirect: redirectTo } : {},
      });
      return;
    }
    return action();
  };

  return {
    requireAuth,
    isAuthenticated: !!user,
    isClient: user?.role === ROLES.CLIENT,
    isEntrepreneur: user?.role === ROLES.ENTREPRENEUR,
    isAdmin: user?.role === ROLES.ADMIN,
    user,
  };
}
