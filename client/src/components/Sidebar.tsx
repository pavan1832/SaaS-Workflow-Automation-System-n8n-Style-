import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, FileText, Activity, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/crm", label: "CRM Leads", icon: Users },
    { href: "/logs", label: "Audit Logs", icon: FileText },
    { href: "/simulator", label: "Simulator", icon: PlayCircle },
  ];

  return (
    <div className="w-64 h-screen border-r border-border bg-card flex flex-col sticky top-0 left-0">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
            <Activity className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">AutoFlow</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          
          return (
            <Link key={link.href} href={link.href}>
              <div className={cn("nav-item cursor-pointer", isActive && "active")}>
                <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground")} />
                <span>{link.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/50">
        <div className="bg-secondary/50 rounded-lg p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground mb-1">System Status</p>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span>Webhook Listener Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
