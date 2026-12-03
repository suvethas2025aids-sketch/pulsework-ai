import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@/lib/zodResolver";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck, User, Zap } from "lucide-react";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Maximum 50 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  title: z.string().trim().max(60, "Maximum 60 characters").optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Maximum 128 characters")
    .refine((val) => /[a-zA-Z]/.test(val) && /\d/.test(val), {
      message: "Must include at least one letter and one number",
    }),
});

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const { login, register: registerAccount } = useAuth();

  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    defaultValues: isRegister
      ? { name: "", email: "", title: "", password: "" }
      : { email: "", password: "" },
  });

  const handleSubmit = async (values) => {
    setServerError("");
    try {
      if (isRegister) {
        await registerAccount(values);
      } else {
        await login(values);
      }
      navigate("/tasks", { replace: true });
    } catch (err) {
      setServerError(err?.message || "Authentication failed. Please try again.");
    }
  };

  const fillDemo = (email, password) => {
    setServerError("");
    form.setValue("email", email, { shouldValidate: true });
    form.setValue("password", password, { shouldValidate: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="w-full max-w-md mx-auto">
        {/* Brand */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 gradient-primary rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 mb-4">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-[28px] font-extrabold text-slate-900 tracking-tight">
            PulseWorks <span className="text-indigo-600">AI</span>
          </h1>
          <p className="text-[14px] text-slate-500 mt-1">
            {isRegister
              ? "Create your member account with HttpOnly JWT security"
              : "Sign in to access your tasks and workspace"}
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-7 sm:p-8">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mb-6 border border-slate-200/70">
            <Link
              to="/login"
              onClick={() => setServerError("")}
              className={`text-center py-2 rounded-lg text-[14px] font-semibold transition-all ${
                !isRegister
                  ? "bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In
            </Link>
            <Link
              to="/register"
              onClick={() => setServerError("")}
              className={`text-center py-2 rounded-lg text-[14px] font-semibold transition-all ${
                isRegister
                  ? "bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Register
            </Link>
          </div>

          {serverError && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-5 text-[14px]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4" noValidate>
            {isRegister && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name" className="text-[13px] font-semibold text-slate-700">
                  Full Name
                </Label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="name"
                    placeholder="e.g. Alice Chen"
                    className="h-11 pl-10 text-[15px]"
                    {...form.register("name")}
                  />
                </div>
                {form.formState.errors.name && (
                  <p className="text-[13px] text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email" className="text-[13px] font-semibold text-slate-700">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@pulseworks.ai"
                  className="h-11 pl-10 text-[15px]"
                  {...form.register("email")}
                />
              </div>
              {form.formState.errors.email && (
                <p className="text-[13px] text-red-500">{form.formState.errors.email.message}</p>
              )}
            </div>

            {isRegister && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="title" className="text-[13px] font-semibold text-slate-700">
                  Job Title <span className="text-slate-400 font-normal">(optional)</span>
                </Label>
                <Input
                  id="title"
                  placeholder="e.g. Product Engineer"
                  className="h-11 text-[15px]"
                  {...form.register("title")}
                />
                {form.formState.errors.title && (
                  <p className="text-[13px] text-red-500">{form.formState.errors.title.message}</p>
                )}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password" className="text-[13px] font-semibold text-slate-700">
                Password
              </Label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "Min 8 chars, letters & numbers" : "Enter your password"}
                  className="h-11 pl-10 pr-10 text-[15px]"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="text-[13px] text-red-500">{form.formState.errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="h-11 mt-2 text-[15px] gradient-primary border-0 shadow-md shadow-indigo-200 cursor-pointer"
            >
              {form.formState.isSubmitting
                ? isRegister
                  ? "Creating Account..."
                  : "Signing In..."
                : isRegister
                  ? "Create Member Account"
                  : "Sign In"}
            </Button>
          </form>

          {!isRegister && (
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                Seeded Demo Accounts
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("admin@pulseworks.ai", "Admin@1234")}
                  className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors cursor-pointer"
                >
                  <p className="text-[12px] font-bold text-indigo-700">Admin</p>
                  <p className="text-[11px] text-slate-500 truncate">admin@pulseworks.ai</p>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("alice@pulseworks.ai", "Member@1234")}
                  className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors cursor-pointer"
                >
                  <p className="text-[12px] font-bold text-slate-700">Member</p>
                  <p className="text-[11px] text-slate-500 truncate">alice@pulseworks.ai</p>
                </button>
              </div>
            </div>
          )}

          {isRegister && (
            <p className="text-[12px] text-slate-500 mt-5 text-center">
              New accounts start with the <strong className="text-slate-700">Member</strong> role. Admins can manage roles in the Team console.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
