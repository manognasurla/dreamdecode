import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/forgot")({
  component: Forgot,
});

function Forgot() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Reset your password</h1>
      <p className="mt-1 text-sm text-muted-foreground">We'll email you a reset link.</p>
      <form
        onSubmit={(e) => { e.preventDefault(); toast.success("Reset link sent — check your inbox."); }}
        className="mt-6 space-y-4"
      >
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required className="mt-1.5 bg-background/40" />
        </div>
        <Button type="submit" className="w-full gradient-primary text-primary-foreground">Send reset link</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Back to <Link to="/auth/login" className="text-primary hover:underline">sign in</Link>
      </p>
    </div>
  );
}
