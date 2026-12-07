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

const resetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetForm = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (data: ResetForm) => {
    setIsLoading(true);
    setError("");
    try {
      await resetPassword(data.password);
      toast.success("Password updated", "You can now sign in with your new password.");
      navigate("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <CardHeader className="text-center px-0 pt-0 border-0">
        <CardTitle className="text-2xl">Set new password</CardTitle>
        <p className="text-sm text-muted mt-1">Choose a strong password for your account</p>
      </CardHeader>
      <CardContent className="space-y-4 px-0 pb-0">
        {error && (
          <div className="p-3 rounded-lg bg-danger-light text-danger text-sm" role="alert">
            {error}
          </div>
        )}
        <Input
          label="New Password"
          type="password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="Confirm New Password"
          type="password"
          placeholder="Re-enter password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" className="w-full" isLoading={isLoading}>
          Update password
        </Button>
        <p className="text-center text-sm text-muted">
          <Link to="/login" className="text-[#073B32] dark:text-[#F2F5F3] hover:underline font-semibold">
            Back to sign in
          </Link>
        </p>
      </CardContent>
    </form>
  );
}
