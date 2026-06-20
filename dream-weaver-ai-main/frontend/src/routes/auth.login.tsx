import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/auth/login")({
  component: Login,
});

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        alert("Login Successful");

        navigate({
          to: "/app",
        });
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert("Server Connection Failed");
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">
        Welcome back
      </h1>

      <p className="mt-1 text-sm text-muted-foreground">
        Sign in to continue decoding your dreams.
      </p>

      <form
        onSubmit={handleLogin}
        className="mt-6 space-y-4"
      >
        <div>
          <Label htmlFor="email">Email</Label>

          <Input
            id="email"
            type="email"
            placeholder="you@dreamer.com"
            required
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            className="mt-1.5 bg-background/40"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">
              Password
            </Label>

            <Link
              to="/auth/forgot"
              className="text-xs text-primary hover:underline"
            >
              Forgot?
            </Link>
          </div>

          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            className="mt-1.5 bg-background/40"
          />
        </div>

        <Button
          type="submit"
          className="w-full gradient-primary text-primary-foreground"
        >
          Sign in
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">
          OR
        </span>
        <Separator className="flex-1" />
      </div>

      <Button
        variant="outline"
        className="w-full border-border/60 bg-background/40"
      >
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link
          to="/auth/register"
          className="text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default Login;