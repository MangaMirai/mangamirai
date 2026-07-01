import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";

export default function SignInPage() {
  return (
    <AuthShell quote="The next chapter is a prediction. Pick up where you left off.">
      <AuthForm mode="signin" />
    </AuthShell>
  );
}
