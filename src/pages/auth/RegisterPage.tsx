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

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmationMessage, setConfirmationMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setError("");
    setConfirmationMessage("");
    try {
      const res = await registerUser({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
      });
      if (res.requiresEmailConfirmation) {
        setConfirmationMessage(
          "Account created! Check your email inbox to confirm your address before signing in."
        );
        return;
      }
      toast.success("Account created", "Welcome to ExpenseTracker.");
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <CardHeader className="text-center px-0 pt-0 border-0">
        <CardTitle className="text-2xl">Create an account</CardTitle>
        <p className="text-sm text-muted mt-1">Start tracking your personal finances</p>
      </CardHeader>
      <CardContent className="space-y-4 px-0 pb-0">
        {error && (
          <div className="p-3 rounded-lg bg-danger-light text-danger text-sm" role="alert">
            {error}
          </div>
        )}
        {confirmationMessage && (
          <div className="p-3 rounded-lg bg-success-light text-success text-sm" role="status">
            {confirmationMessage}
          </div>
        )}
        <Input
          label="Full Name"
          placeholder="Aarav Mehta"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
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
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="Confirm Password"
          type="password"
          placeholder="Re-enter password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" className="w-full" isLoading={isLoading}>
          Create account
        </Button>
        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="text-[#073B32] dark:text-[#F2F5F3] hover:underline font-semibold">
            Sign in
          </Link>
        </p>
      </CardContent>
    </form>
  );
}
