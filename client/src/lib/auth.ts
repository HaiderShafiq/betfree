import { apiRequest } from "./queryClient";
import type { AuthUser } from "./supabase";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData extends LoginCredentials {
  startDate: string;
  motivationMessage?: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ user: AuthUser }> {
    const response = await apiRequest("POST", "/api/auth/login", credentials);
    return response.json();
  },

  async signup(data: SignupData): Promise<{ user: AuthUser }> {
    const response = await apiRequest("POST", "/api/auth/signup", data);
    return response.json();
  },

  async logout(): Promise<void> {
    await apiRequest("POST", "/api/auth/logout");
  },

  async getCurrentUser(): Promise<{ user: AuthUser }> {
    const response = await apiRequest("GET", "/api/auth/me");
    return response.json();
  },
};
