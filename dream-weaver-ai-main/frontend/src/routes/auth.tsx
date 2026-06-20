import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Moon } from "lucide-react";

export const Route = createFileRoute("/auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-0 aurora-bg" />
      <div className="pointer-events-none absolute inset-0 grid-pattern opacity-40" />
      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary glow">
            <Moon className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-semibold">DreamDecode</span>
        </Link>
        <div className="glass-strong card-shadow rounded-2xl border border-border/60 p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
