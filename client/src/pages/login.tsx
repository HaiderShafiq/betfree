import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/lib/auth";
import { Heart } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
  gamblingFreeDays: z.string(),
  startDate: z.string().optional(),
  motivationMessage: z.string().optional(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginForm = z.infer<typeof loginSchema>;
type SignupForm = z.infer<typeof signupSchema>;

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [showCustomDate, setShowCustomDate] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { 
      email: "", 
      password: "", 
      confirmPassword: "",
      gamblingFreeDays: "",
      motivationMessage: ""
    },
  });

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({ title: "Welcome back!" });
    },
    onError: () => {
      toast({ title: "Login failed", description: "Invalid email or password", variant: "destructive" });
    },
  });

  const signupMutation = useMutation({
    mutationFn: authService.signup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({ title: "Account created successfully!" });
    },
    onError: () => {
      toast({ title: "Signup failed", description: "Please try again", variant: "destructive" });
    },
  });

  const onLogin = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  const onSignup = (data: SignupForm) => {
    const { confirmPassword, gamblingFreeDays, startDate, ...signupData } = data;
    
    let calculatedStartDate: Date;
    if (gamblingFreeDays === "custom" && startDate) {
      calculatedStartDate = new Date(startDate);
    } else if (gamblingFreeDays === "0") {
      calculatedStartDate = new Date();
    } else {
      const daysAgo = parseInt(gamblingFreeDays);
      calculatedStartDate = new Date();
      calculatedStartDate.setDate(calculatedStartDate.getDate() - daysAgo);
    }

    signupMutation.mutate({
      ...signupData,
      startDate: calculatedStartDate.toISOString(),
    });
  };

  const handleSignupClick = () => {
    setIsLogin(false);
    setIsOnboarding(true);
  };

  const handleBackToLogin = () => {
    setIsLogin(true);
    setIsOnboarding(false);
  };

  if (isOnboarding) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Your Recovery Journey</h2>
              <p className="text-gray-600">Let's set up your profile to track your progress</p>
            </div>

            <form onSubmit={signupForm.handleSubmit(onSignup)} className="space-y-6">
              <div>
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  data-testid="input-signup-email"
                  {...signupForm.register("email")}
                  placeholder="Enter your email"
                />
                {signupForm.formState.errors.email && (
                  <p className="text-sm text-red-600 mt-1">{signupForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  data-testid="input-signup-password"
                  {...signupForm.register("password")}
                  placeholder="Create a password"
                />
                {signupForm.formState.errors.password && (
                  <p className="text-sm text-red-600 mt-1">{signupForm.formState.errors.password.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  data-testid="input-confirm-password"
                  {...signupForm.register("confirmPassword")}
                  placeholder="Confirm your password"
                />
                {signupForm.formState.errors.confirmPassword && (
                  <p className="text-sm text-red-600 mt-1">{signupForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="gambling-free-days">How long have you been gambling-free?</Label>
                <Select
                  value={signupForm.watch("gamblingFreeDays")}
                  onValueChange={(value) => {
                    signupForm.setValue("gamblingFreeDays", value);
                    setShowCustomDate(value === "custom");
                  }}
                >
                  <SelectTrigger data-testid="select-gambling-free-days">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Just starting today</SelectItem>
                    <SelectItem value="7">1 week</SelectItem>
                    <SelectItem value="30">1 month</SelectItem>
                    <SelectItem value="90">3 months</SelectItem>
                    <SelectItem value="180">6 months</SelectItem>
                    <SelectItem value="365">1 year</SelectItem>
                    <SelectItem value="custom">Custom date</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {showCustomDate && (
                <div>
                  <Label htmlFor="start-date">Select your quit date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    data-testid="input-start-date"
                    {...signupForm.register("startDate")}
                  />
                </div>
              )}

              <div>
                <Label htmlFor="motivation-message">What motivates you to stay gambling-free?</Label>
                <Textarea
                  id="motivation-message"
                  data-testid="textarea-motivation"
                  {...signupForm.register("motivationMessage")}
                  placeholder="e.g., My family, financial freedom, peace of mind..."
                  rows={3}
                />
              </div>

              <div className="flex space-x-3">
                <Button
                  type="submit"
                  data-testid="button-complete-onboarding"
                  className="flex-1 bg-primary-500 hover:bg-primary-600"
                  disabled={signupMutation.isPending}
                >
                  {signupMutation.isPending ? "Creating Account..." : "Start My Journey"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBackToLogin}
                  data-testid="button-back-to-login"
                >
                  Back
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to BetFree</h1>
            <p className="text-gray-600">Your personal companion for gambling recovery</p>
          </div>

          <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-6">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                data-testid="input-email"
                {...loginForm.register("email")}
                placeholder="Enter your email"
              />
              {loginForm.formState.errors.email && (
                <p className="text-sm text-red-600 mt-1">{loginForm.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                data-testid="input-password"
                {...loginForm.register("password")}
                placeholder="Enter your password"
              />
              {loginForm.formState.errors.password && (
                <p className="text-sm text-red-600 mt-1">{loginForm.formState.errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              data-testid="button-sign-in"
              className="w-full bg-primary-500 hover:bg-primary-600"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{" "}
              <button
                onClick={handleSignupClick}
                data-testid="link-signup"
                className="text-primary-500 font-medium hover:text-primary-600"
              >
                Sign up
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
