import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { apiRequest } from "~/lib/api-client";
import { AUTH_ENDPOINTS } from "../constants";

/* Kiểu dữ liệu đúng như backend trả (snake_case). */

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface UserResponse {
  id: number;
  email: string;
  username: string;
  full_name: string | null;
  role: string;
  is_active: boolean;
}

export interface LoginRequest {
  /** Email hoặc username. */
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  full_name: string | null;
  password: string;
}

/** POST /auth/login: OAuth2 password form (x-www-form-urlencoded). */
export const postLogin = (data: LoginRequest) =>
  apiRequest<TokenResponse>(AUTH_ENDPOINTS.login, { method: "POST", form: { ...data }, auth: false });

/** POST /auth/register: trả về user, không kèm token. */
export const postRegister = (data: RegisterRequest) =>
  apiRequest<UserResponse>(AUTH_ENDPOINTS.register, { method: "POST", body: data, auth: false });

/** GET /auth/me */
export const getMe = (signal?: AbortSignal) => apiRequest<UserResponse>(AUTH_ENDPOINTS.me, { signal });

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
  login: () => [...authKeys.all, "login"] as const,
  register: () => [...authKeys.all, "register"] as const,
};

export const meQueryOptions = () =>
  queryOptions({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => getMe(signal),
    staleTime: 5 * 60_000,
    retry: false,
  });

export const loginMutationOptions = () =>
  mutationOptions<TokenResponse, Error, LoginRequest>({
    mutationKey: authKeys.login(),
    mutationFn: postLogin,
  });

export const registerMutationOptions = () =>
  mutationOptions<UserResponse, Error, RegisterRequest>({
    mutationKey: authKeys.register(),
    mutationFn: postRegister,
  });
