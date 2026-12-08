import { useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { authService } from "../services/authService";
import { normalizeThemeId } from "../themes/themeConfig";
import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
  UpdateSettingsInput,
} from "../types";
import { AuthContext } from "./authContextValue";
import { ThemeContext } from "./themeContextValue";

export function AuthProvider({ children }: { children: ReactNode }) {
  const isMissingProdSupabase = Boolean(import.meta.env?.PROD) && !isSupabaseConfigured;
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(!isMissingProdSupabase);
  const themeCtx = useContext(ThemeContext);
  const setTheme = themeCtx?.setTheme;
  const mode = isMissingProdSupabase ? "supabase" : authService.getMode();

  const syncThemeFromSession = useCallback(
    (nextSession: AuthSession | null) => {
      if (nextSession?.settings?.theme && setTheme) {
        setTheme(normalizeThemeId(nextSession.settings.theme));
      }
    },
    [setTheme]
  );

  useEffect(() => {
    if (isMissingProdSupabase) {
      return;
    }
    let active = true;
    authService
      .getSession()
      .then((s) => {
        if (!active) return;
        setSession(s);
        syncThemeFromSession(s);
      })
      .catch(() => {
        if (active) setSession(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    if (!supabase) return () => { active = false; };

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, supaSession) => {
      if (!supaSession) {
        if (active) setSession(null);
        return;
      }
      try {
        const refreshed = await authService.getSession();
        if (active) {
          setSession(refreshed);
          syncThemeFromSession(refreshed);
        }
      } catch {
        // Ignore transient profile fetch race on signup
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [isMissingProdSupabase, syncThemeFromSession]);

  const login = async (input: LoginInput) => {
    const next = await authService.login(input);
    setSession(next);
    syncThemeFromSession(next);
  };

  const loginDemo = async () => {
    const next = await authService.loginDemo();
    setSession(next);
    syncThemeFromSession(next);
  };

  const register = async (input: RegisterInput) => {
    const res = await authService.register(input);
    if (res.session) {
      setSession(res.session);
      syncThemeFromSession(res.session);
    }
    return { requiresEmailConfirmation: res.requiresEmailConfirmation };
  };

  const logout = async () => {
    await authService.logout();
    setSession(null);
  };

  const requestPasswordReset = async (email: string) => {
    await authService.requestPasswordReset(email);
  };

  const resetPassword = async (newPassword: string, token?: string) => {
    await authService.resetPassword(newPassword, token);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    await authService.changePassword(currentPassword, newPassword);
  };

  const updateProfile = async (input: UpdateProfileInput) => {
    if (!session) return;
    const updatedUser = await authService.updateProfile(session.user.id, input);
    setSession((prev) => (prev ? { ...prev, user: updatedUser } : prev));
  };

  const updateSettings = async (input: UpdateSettingsInput) => {
    if (!session) return;
    const updatedSettings = await authService.updateSettings(session.user.id, input);
    setSession((prev) => (prev ? { ...prev, settings: updatedSettings } : prev));
    if (input.theme && themeCtx) {
      themeCtx.setTheme(input.theme);
    }
  };

  const deleteAccount = async () => {
    await authService.deleteAccount();
    setSession(null);
  };

  if (isMissingProdSupabase) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-6">
        <div
          className="max-w-md w-full rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-3"
          role="alert"
        >
          <h1 className="text-lg font-bold text-text font-heading">
            Supabase Configuration Required
          </h1>
          <p className="text-sm text-muted">
            This production build is missing <code>VITE_SUPABASE_URL</code> or{" "}
            <code>VITE_SUPABASE_ANON_KEY</code>. Configure both environment variables in your
            hosting provider (e.g. Vercel Project Settings → Environment Variables) and redeploy.
          </p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session),
        isLoading,
        mode,
        login,
        loginDemo,
        register,
        logout,
        requestPasswordReset,
        resetPassword,
        changePassword,
        updateProfile,
        updateSettings,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
