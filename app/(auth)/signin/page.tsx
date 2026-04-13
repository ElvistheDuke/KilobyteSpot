import { Metadata } from "next";
import { SignInButtons } from "./SignInButtons";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function SignInPage() {
  return (
    <div className="w-full max-w-sm">
      <div className="glass-card p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">
            Welcome back
          </h1>
          <p className="text-sm text-[#888899]">
            Sign in to track your XP, earn achievements, and join the community.
          </p>
        </div>

        <SignInButtons />

        <p className="text-xs text-[#888899] text-center mt-6">
          By signing in, you agree to our terms and privacy policy.
        </p>
      </div>
    </div>
  );
}
