import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAppHooks";
import { toast } from "../../components/ui/toastStore";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { login, loginDemo, mode } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError("");
    try {
      await login(data);
      toast.success("Welcome back", "Signed in successfully.");
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setIsDemoLoading(true);
    setError("");
    try {
      await loginDemo();
      toast.success("Demo workspace ready", "Signed in as Aarav Mehta.");
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to open demo workspace.");
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <CardHeader className="text-center px-0 pt-0 border-0">
        <CardTitle className="text-2xl">Welcome back</CardTitle>
        <p className="text-sm text-muted mt-1">Sign in to manage your finances</p>
      </CardHeader>
      <CardContent className="space-y-4 px-0 pb-0">
        {error && (
          <div className="p-3 rounded-lg bg-danger-light text-danger text-sm" role="alert">
            {error}
          </div>
        )}
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <div className="flex items-center justify-end">
          <Link to="/forgot-password" className="text-sm font-medium text-[#073B32] dark:text-[#F2F5F3] hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full" isLoading={isLoading}>
          Sign in
        </Button>

        {mode === "local" && (
          <div className="pt-3 border-t border-border space-y-2.5">
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              isLoading={isDemoLoading}
              onClick={handleDemoSignIn}
            >
              Continue with Demo Account
            </Button>
            <p className="text-xs text-center text-muted">
              Running in Local Development Mode (credentials: demo@expensetracker.app / Demo@1234).
            </p>
          </div>
        )}

        <p className="text-center text-sm text-muted pt-1">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="text-[#073B32] dark:text-[#F2F5F3] hover:underline font-semibold">
            Sign up
          </Link>
        </p>
      </CardContent>
    </form>
  );
}
