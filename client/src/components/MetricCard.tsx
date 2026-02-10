import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  className?: string;
}

export function MetricCard({ title, value, icon: Icon, trend, trendUp, className }: MetricCardProps) {
  return (
    <div className={cn("dashboard-card p-6", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="mt-2 text-3xl font-bold font-display tracking-tight text-foreground">
            {value}
          </h3>
        </div>
        <div className="p-2 bg-primary/10 rounded-lg text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center text-xs">
          <span
            className={cn(
              "font-medium mr-2",
              trendUp ? "text-green-600" : "text-red-600"
            )}
          >
            {trend}
          </span>
          <span className="text-muted-foreground">vs last month</span>
        </div>
      )}
    </div>
  );
}
