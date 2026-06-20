import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useEffect, useState } from "react";

export function AppTopbar() {
  const [userName, setUserName] = useState("Dream Explorer");
  const [initials, setInitials] = useState("DR");

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user && user.name) {
          setUserName(user.name);
          const parts = user.name.split(" ");
          const init = parts.map((p: string) => p[0]).join("").toUpperCase();
          setInitials(init.slice(0, 2) || "DR");
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/40 glass-strong px-4 md:px-6">
      <SidebarTrigger className="text-muted-foreground" />
      <div className="relative ml-2 hidden max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search dreams, symbols, insights…"
          className="h-9 border-border/60 bg-background/40 pl-9 text-sm"
        />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary glow" />
        </Button>
        <div className="flex items-center gap-2.5 rounded-full border border-border/60 bg-background/40 py-1 pl-1 pr-3">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="gradient-primary text-xs text-primary-foreground">{initials}</AvatarFallback>
          </Avatar>
          <span className="hidden text-sm font-medium md:inline">{userName}</span>
        </div>
      </div>
    </header>
  );
}
