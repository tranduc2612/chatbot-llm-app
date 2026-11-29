export const SESSION_STORAGE_KEY = "llm-app:session";
export const USERS_STORAGE_KEY = "llm-app:mock-users";
export const PASSWORD_MIN_LENGTH = 8;

export const AUTH_ROUTES = {
  login: "/login",
  register: "/register",
  afterAuth: "/",
} as const;
