import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Sparkles,
  BookOpen,
  BookHeart,
  MessageCircle,
  BarChart3,
  Hash,
  Lightbulb,
  FileText,
  User,
  Settings,
  Moon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const nav = [
  { title: "Dashboard", url: "/app", icon: LayoutDashboard, exact: true },
  { title: "Analyze Dream", url: "/app/analyze", icon: Sparkles },
  { title: "Dream Diary", url: "/app/diary", icon: BookHeart },
  { title: "Dream Journal", url: "/app/journal", icon: BookOpen },
  { title: "AI Dream Chat", url: "/app/chat", icon: MessageCircle },
  { title: "Dream Analytics", url: "/app/analytics", icon: BarChart3 },
  { title: "Dream Symbols", url: "/app/symbols", icon: Hash },
  { title: "AI Insights", url: "/app/insights", icon: Lightbulb },
  { title: "Reports", url: "/app/reports", icon: FileText },
];

const account = [
  { title: "Profile", url: "/app/profile", icon: User },
  { title: "Settings", url: "/app/settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (url: string, exact?: boolean) =>
    exact ? pathname === url : pathname === url || pathname.startsWith(url + "/");

  return (
    <Sidebar collapsible="icon" className="border-r border-border/40">
      <SidebarHeader className="border-b border-border/40 px-4 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary glow">
            <Moon className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-semibold gradient-text">DreamDecode</span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url, item.exact)}>
                    <Link to={item.url} className="gap-3">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {account.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <Link to={item.url} className="gap-3">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-4 px-2">
          <div className="glass rounded-xl p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" /> AI Insight
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Water appears in 35% of your dreams this month.
            </p>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
