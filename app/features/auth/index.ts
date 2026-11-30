/** Public API của feature auth. */
export { handleLogin, handleRegister } from "./actions";
export { AuthShowcase } from "./components/auth-showcase";
export { AuthTabs } from "./components/auth-tabs";
export { LoginForm } from "./components/login-form";
export { RegisterForm } from "./components/register-form";
export { AUTH_ENDPOINTS, AUTH_ROUTES } from "./constants";
export {
  hasStoredSession,
  loginUrl,
  redirectTarget,
  REDIRECT_PARAM,
  requireAuth,
  requireGuest,
  safeRedirect,
} from "./guards";
export { useSession } from "./hooks/use-session";
export { useSessionStore } from "./stores/session-store";
export { authService, AuthFieldError, type AuthService } from "./services/auth-service";
export {
  authKeys,
  meQueryOptions,
  loginMutationOptions,
  registerMutationOptions,
  type TokenResponse,
  type UserResponse,
} from "./services/auth-api";
export type { AuthActionData, LoginValues, RegisterValues, User, UserRole } from "./types";
