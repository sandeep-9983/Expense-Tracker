import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAppHooks";

const forgotSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const { requestPasswordReset, mode } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotForm) => {
    setIsLoading(true);
    setError("");
    try {
      await requestPasswordReset(data.email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset instructions.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <CardHeader className="text-center px-0 pt-0 border-0">
        <CardTitle className="text-2xl">Reset password</CardTitle>
        <p className="text-sm text-muted mt-1">
          Enter your email to receive password reset instructions
        </p>
      </CardHeader>
      <CardContent className="space-y-4 px-0 pb-0">
        {error && (
          <div className="p-3 rounded-lg bg-danger-light text-danger text-sm" role="alert">
            {error}
          </div>
        )}
        {sent ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-success-light text-success text-sm" role="status">
              If an account exists for that email, password reset instructions have been prepared.
            </div>
            {mode === "local" && (
              <Link to="/reset-password" className="block">
                <Button type="button" className="w-full">
                  Continue to Set New Password
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <>
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email")}
            />
            <Button type="submit" className="w-full" isLoading={isLoading}>
              Send reset link
            </Button>
          </>
        )}
        <p className="text-center text-sm text-muted">
          Remembered your password?{" "}
          <Link to="/login" className="text-[#073B32] dark:text-[#F2F5F3] hover:underline font-semibold">
            Back to sign in
          </Link>
        </p>
      </CardContent>
    </form>
  );
}
