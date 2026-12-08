import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select, type SelectOption } from "../../components/ui/Select";
import { Badge } from "../../components/ui/Badge";
import { AlertDialog } from "../../components/ui/Dialog";
import { Switch } from "../../components/ui/Switch";
import { CategoryIcon } from "../../components/ui/CategoryIcon";
import { CategoryFormDialog } from "../../components/forms/CategoryFormDialog";
import { ThemeGallerySelector } from "../../components/theme/ThemeSwitcher";
import { useAuth, useFinance, useTheme } from "../../hooks/useAppHooks";
import { exportService } from "../../services/exportService";
import { toast } from "../../components/ui/toastStore";
import { normalizeThemeId, THEME_CONFIG } from "../../themes/themeConfig";
import type { CreateCategoryInput, Currency, ThemeId } from "../../types";
import { User, Download, KeyRound, Plus, Trash2, RotateCcw, LogOut, Palette } from "lucide-react";

const CURRENCY_OPTIONS: SelectOption[] = [
  { value: "INR", label: "Indian Rupee (₹)" },
  { value: "USD", label: "US Dollar ($)" },
  { value: "EUR", label: "Euro (€)" },
];

const THRESHOLD_OPTIONS: SelectOption[] = [
  { value: "70", label: "70% of budget" },
  { value: "80", label: "80% of budget" },
  { value: "90", label: "90% of budget" },
  { value: "95", label: "95% of budget" },
];

export function SettingsPage() {
  const { session, mode, updateProfile, updateSettings, changePassword, deleteAccount, logout } = useAuth();
  const sessionKey = session
    ? `${session.user.id}:${session.user.updatedAt}:${session.settings.updatedAt}`
    : "guest";

  return (
    <SettingsPageContent
      key={sessionKey}
      session={session}
      mode={mode}
      updateProfile={updateProfile}
      updateSettings={updateSettings}
      changePassword={changePassword}
      deleteAccount={deleteAccount}
      logout={logout}
    />
  );
}

function SettingsPageContent({
  session,
  mode,
  updateProfile,
  updateSettings,
  changePassword,
  deleteAccount,
  logout,
}: Pick<
  ReturnType<typeof useAuth>,
  "session" | "mode" | "updateProfile" | "updateSettings" | "changePassword" | "deleteAccount" | "logout"
>) {
  const navigate = useNavigate();
  const { theme: activeTheme, setTheme: applyTheme } = useTheme();
  const { categories, expenses, income, createCategory, deleteCategory, resetDemoData } = useFinance();

  const [fullName, setFullName] = useState(session?.user.fullName ?? "");
  const [email, setEmail] = useState(session?.user.email ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currency, setCurrency] = useState<Currency>(session?.settings.currency ?? "INR");
  const [emailNotifications, setEmailNotifications] = useState(
    session?.settings.emailNotifications ?? true
  );
  const [threshold, setThreshold] = useState(
    String(session?.settings.budgetAlertThreshold ?? 80)
  );
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({ fullName, email });
      toast.success("Profile updated", "Your personal details have been saved.");
    } catch (err) {
      toast.error("Update failed", err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      await updateSettings({
        currency,
        theme: normalizeThemeId(activeTheme),
        emailNotifications,
        budgetAlertThreshold: Number(threshold),
      });
      toast.success("Preferences updated", "Display currency, theme, and alerts saved.");
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : "Could not update preferences.");
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleSelectTheme = async (next: ThemeId) => {
    applyTheme(next);
    try {
      await updateSettings({ theme: next });
      toast.info("Theme updated", `${THEME_CONFIG[next].label} saved to your preferences.`);
    } catch {
      toast.info("Theme applied", `${THEME_CONFIG[next].label} is active locally.`);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      toast.error("Password mismatch", "New password and confirmation do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      toast.success("Password updated", "Your password has been changed.");
    } catch (err) {
      toast.error("Password update failed", err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleCreateCategory = async (input: CreateCategoryInput) => {
    await createCategory(input);
    toast.success("Category created", `"${input.name}" added.`);
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    try {
      await deleteCategory(id);
      toast.success("Category removed", `"${name}" has been deleted.`);
    } catch (err) {
      toast.error("Cannot delete", err instanceof Error ? err.message : "Category is currently in use.");
    }
  };

  const handleExportJson = async () => {
    if (!session) return;
    try {
      await exportService.downloadFullJsonBackup(session.user.id);
      toast.success("Backup exported", "JSON financial archive downloaded.");
    } catch (err) {
      toast.error("Export failed", err instanceof Error ? err.message : "Could not export backup.");
    }
  };

  const handleResetDemo = async () => {
    try {
      await resetDemoData();
      toast.success("Workspace reset", "Demo dataset restored.");
    } catch (err) {
      toast.error("Reset failed", err instanceof Error ? err.message : "Could not reset demo data.");
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.info("Signed out", "Your session has been closed.");
    navigate("/login");
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      await deleteAccount();
      toast.info("Account deleted", "Your local account and data were removed.");
      navigate("/login");
    } catch (err) {
      toast.error("Account deletion failed", err instanceof Error ? err.message : "Action unavailable.");
    } finally {
      setDeletingAccount(false);
    }
  };

  const customCategories = categories.filter((c) => !c.isDefault);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-text font-heading">Settings</h2>
          <p className="text-sm text-muted mt-0.5">
            Manage your profile, currency, theme, categories, and security
          </p>
        </div>
        <Badge variant={mode === "supabase" ? "lime" : "info"}>
          {mode === "supabase" ? "Supabase Connected" : "Local Dev Mode"}
        </Badge>
      </div>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-primary-light flex items-center justify-center flex-shrink-0">
                <User className="h-7 w-7 text-primary-ink" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-text font-heading truncate">{session?.user.fullName}</h3>
                <p className="text-sm text-muted truncate">{session?.user.email}</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={mode === "supabase"}
                helperText={mode === "supabase" ? "Email updates are managed via Supabase Auth." : undefined}
                required
              />
            </div>
            <Button type="submit" isLoading={savingProfile}>
              Save Profile
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Appearance & 5-Theme Selector */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary-ink" aria-hidden="true" />
              Appearance &amp; Visual Themes
            </CardTitle>
            <p className="text-xs text-muted mt-1">
              Switch themes anytime — changes apply instantly across every page and save to your account.
            </p>
          </div>
          <Badge variant="info">{THEME_CONFIG[activeTheme].label}</Badge>
        </CardHeader>
        <CardContent>
          <ThemeGallerySelector
            value={activeTheme}
            onSelect={(id) => void handleSelectTheme(id)}
          />
        </CardContent>
      </Card>

      {/* Preferences & Toggles */}
      <Card>
        <CardHeader>
          <CardTitle>Preferences &amp; Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSavePreferences} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <Select
                label="Currency"
                options={CURRENCY_OPTIONS}
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
              />
              <Select
                label="Budget Alert Threshold"
                options={THRESHOLD_OPTIONS}
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
              />
            </div>

            <div className="space-y-4 pt-2 border-t border-border/70">
              <Switch
                id="email-notifications-toggle"
                label="Email Notifications"
                description="Receive updates about budget limits and savings milestones"
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            <Button type="submit" variant="primary" isLoading={savingPrefs}>
              Save Preferences
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Custom Categories */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Custom Categories</CardTitle>
          <Button type="button" size="sm" variant="secondary" onClick={() => setCategoryOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Category
          </Button>
        </CardHeader>
        <CardContent>
          {customCategories.length === 0 ? (
            <p className="text-sm text-muted">
              Using {categories.length} system default categories. Add custom categories for specialized tracking.
            </p>
          ) : (
            <div className="divide-y divide-border border border-border rounded-[14px]">
              {customCategories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-7 w-7 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                    >
                      <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-semibold text-text">{cat.name}</span>
                    <Badge variant={cat.type === "income" ? "lime" : "info"}>{cat.type}</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCategory(cat.id, cat.name)}
                    className="p-1.5 text-muted hover:text-danger hover:bg-danger-light rounded-xl transition-colors cursor-pointer"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Password & Security */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-muted" aria-hidden="true" />
            Password &amp; Security
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              {mode === "local" && (
                <Input
                  label="Current Password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              )}
              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                required
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" variant="outline" isLoading={changingPassword}>
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Data Export */}
      <Card>
        <CardHeader>
          <CardTitle>Data Export &amp; Backup</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              exportService.downloadTransactionsCsv(expenses, income, categories);
              toast.success("CSV exported", "All transactions downloaded.");
            }}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Transactions (CSV)
          </Button>
          <Button type="button" variant="outline" onClick={() => void handleExportJson()}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Full Backup (JSON)
          </Button>
          {mode === "local" && (
            <Button type="button" variant="secondary" onClick={() => void handleResetDemo()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Restore Sample Data
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Account Management & Danger Zone */}
      <Card className="border-danger/35">
        <CardHeader>
          <CardTitle>Account Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-surface-subtle rounded-[14px]">
            <div>
              <p className="font-semibold text-text text-sm">Session</p>
              <p className="text-xs text-muted">Sign out of your current workspace session</p>
            </div>
            <Button type="button" variant="outline" onClick={() => void handleLogout()}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-danger-light rounded-[14px]">
            <div>
              <p className="font-semibold text-danger text-sm">Delete Account</p>
              <p className="text-xs text-text-secondary">
                Permanently remove your profile and all financial records
              </p>
            </div>
            <Button type="button" variant="danger" onClick={() => setDeleteDialogOpen(true)}>
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>

      <CategoryFormDialog
        open={categoryOpen}
        onOpenChange={setCategoryOpen}
        onSubmit={handleCreateCategory}
      />

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Account"
        description="This permanently deletes your profile, transactions, budgets, and savings goals. This action cannot be undone."
        confirmText="Delete Permanently"
        variant="danger"
        isLoading={deletingAccount}
        onConfirm={handleDeleteAccount}
      />
    </div>
  );
}
