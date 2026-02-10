import { useDashboardMetrics, useDashboardActivity } from "@/hooks/use-dashboard";
import { MetricCard } from "@/components/MetricCard";
import { StatusBadge } from "@/components/StatusBadge";
import { 
  BarChart, Activity, CheckCircle, Clock, DollarSign, 
  ArrowRight, Inbox 
} from "lucide-react";
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: metrics, isLoading: loadingMetrics } = useDashboardMetrics();
  const { data: activity, isLoading: loadingActivity } = useDashboardActivity();

  if (loadingMetrics || loadingActivity) {
    return <DashboardSkeleton />;
  }

  if (!metrics) return null;

  // Transform activity data for charts if needed, or use static example for now
  const chartData = Object.entries(metrics.requestsByStatus).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Real-time automation overview and metrics.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/simulator">
            <button className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              <Activity className="mr-2 h-4 w-4" />
              Simulate Request
            </button>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Requests"
          value={metrics.totalRequests}
          icon={Inbox}
          trend="+12%"
          trendUp={true}
        />
        <MetricCard
          title="Success Rate"
          value={`${(metrics.successRate * 100).toFixed(1)}%`}
          icon={CheckCircle}
          trend="+2.5%"
          trendUp={true}
        />
        <MetricCard
          title="Avg Processing"
          value={`${metrics.avgProcessingTimeMs}ms`}
          icon={Clock}
          trend="-14ms"
          trendUp={true}
        />
        <MetricCard
          title="Pipeline Value"
          value={`$${metrics.totalDealValue.toLocaleString()}`}
          icon={DollarSign}
          trend="+8%"
          trendUp={true}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Feed */}
        <div className="lg:col-span-2 dashboard-card flex flex-col h-[500px]">
          <div className="p-6 border-b border-border/50 flex items-center justify-between">
            <h3 className="font-semibold text-lg">Incoming Webhooks</h3>
            <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-md">Live Feed</span>
          </div>
          <div className="flex-1 overflow-auto p-0">
            {!activity || activity.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8">
                <Inbox className="h-12 w-12 mb-4 opacity-20" />
                <p>No recent activity detected.</p>
                <Link href="/simulator" className="text-primary hover:underline mt-2 text-sm">
                  Send a test webhook
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {activity.map((req) => (
                  <div key={req.id} className="p-4 hover:bg-muted/30 transition-colors flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs font-mono">
                        #{req.id}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-foreground">
                            {/* @ts-ignore - we know payload has name */}
                            {req.payload?.name || "Unknown Source"}
                          </span>
                          <span className="text-xs text-muted-foreground">• {req.source}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                          {req.createdAt ? format(new Date(req.createdAt), "HH:mm:ss 'on' MMM dd") : '-'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs font-medium text-foreground">
                          {req.processingTimeMs ? `${req.processingTimeMs}ms` : '-'}
                        </p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Latency</p>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Analytics Chart */}
        <div className="dashboard-card p-6 flex flex-col h-[500px]">
          <h3 className="font-semibold text-lg mb-6">Request Status</h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Bar 
                  dataKey="value" 
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-4 border-t border-border/50 text-sm text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>Total processed</span>
              <span className="font-medium text-foreground">{metrics.totalRequests}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-8">
        <Skeleton className="col-span-2 h-[500px] rounded-xl" />
        <Skeleton className="h-[500px] rounded-xl" />
      </div>
    </div>
  );
}
