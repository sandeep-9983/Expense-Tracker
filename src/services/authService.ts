import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
  UpdateSettingsInput,
  UserProfile,
  UserSettings,
} from "../types";
import { AppError, getRepository } from "./index";

export const authService = {
  getMode(): "supabase" | "local" {
    return getRepository().mode;
  },

  async getSession(): Promise<AuthSession | null> {
    return getRepository().getSession();
  },

  async login(input: LoginInput): Promise<AuthSession> {
    if (!input.email.trim()) {
      throw new AppError("Email is required.", 400, "VALIDATION_ERROR");
    }
    if (!input.password) {
      throw new AppError("Password is required.", 400, "VALIDATION_ERROR");
    }
    return getRepository().login(input);
  },

  async loginDemo(): Promise<AuthSession> {
    const repo = getRepository();
    if (!repo.loginDemo) {
      throw new AppError("Demo sign-in is only available in Local Development Mode.", 400, "UNSUPPORTED");
    }
    return repo.loginDemo();
  },

  async register(
    input: RegisterInput
  ): Promise<{ session: AuthSession | null; requiresEmailConfirmation: boolean }> {
    if (input.fullName.trim().length < 2) {
      throw new AppError("Full name must be at least 2 characters.", 400, "VALIDATION_ERROR");
    }
    if (!input.email.includes("@")) {
      throw new AppError("Please enter a valid email address.", 400, "VALIDATION_ERROR");
    }
    if (input.password.length < 8) {
      throw new AppError("Password must be at least 8 characters.", 400, "VALIDATION_ERROR");
    }
    return getRepository().register(input);
  },

  async logout(): Promise<void> {
    return getRepository().logout();
  },

  async requestPasswordReset(email: string): Promise<void> {
    if (!email.trim() || !email.includes("@")) {
      throw new AppError("Please enter a valid email address.", 400, "VALIDATION_ERROR");
    }
    return getRepository().requestPasswordReset(email);
  },

  async resetPassword(newPassword: string, token?: string): Promise<void> {
    if (newPassword.length < 8) {
      throw new AppError("New password must be at least 8 characters.", 400, "VALIDATION_ERROR");
    }
    return getRepository().resetPassword(newPassword, token);
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    if (newPassword.length < 8) {
      throw new AppError("New password must be at least 8 characters.", 400, "VALIDATION_ERROR");
    }
    if (currentPassword === newPassword) {
      throw new AppError("New password must differ from current password.", 400, "VALIDATION_ERROR");
    }
    return getRepository().changePassword(currentPassword, newPassword);
  },

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
    if (input.fullName.trim().length < 2) {
      throw new AppError("Full name must be at least 2 characters.", 400, "VALIDATION_ERROR");
    }
    return getRepository().updateProfile(userId, input);
  },

  async updateSettings(userId: string, input: UpdateSettingsInput): Promise<UserSettings> {
    if (
      input.budgetAlertThreshold !== undefined &&
      (input.budgetAlertThreshold < 50 || input.budgetAlertThreshold > 100)
    ) {
      throw new AppError("Budget alert threshold must be between 50% and 100%.", 400, "VALIDATION_ERROR");
    }
    return getRepository().updateSettings(userId, input);
  },

  async deleteAccount(): Promise<void> {
    return getRepository().deleteAccount();
  },
};
