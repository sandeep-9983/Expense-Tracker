import { createContext } from "react";
import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
  UpdateSettingsInput,
} from "../types";

export interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  mode: "supabase" | "local";
  login: (input: LoginInput) => Promise<void>;
  loginDemo: () => Promise<void>;
  register: (input: RegisterInput) => Promise<{ requiresEmailConfirmation: boolean }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (newPassword: string, token?: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<void>;
  updateSettings: (input: UpdateSettingsInput) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
