import { useAuditLogs } from "@/hooks/use-data";
import { StatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Check, X, ArrowRight, ShieldCheck, UserPlus, Database, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

// Helper to get icon based on step name
const StepIcon = ({ step }: { step: string }) => {
  switch (step) {
    case 'validation': return <ShieldCheck className="h-4 w-4" />;
    case 'assignment': return <UserPlus className="h-4 w-4" />;
    case 'crm_update': return <Database className="h-4 w-4" />;
    case 'email_notification': return <Mail className="h-4 w-4" />;
    default: return <Check className="h-4 w-4" />;
  }
};

export default function AuditLogs() {
  const { data: logs, isLoading } = useAuditLogs();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold">Audit Logs</h1>
        <p className="text-muted-foreground mt-1">Detailed timeline of automated workflow execution.</p>
      </div>

      <div className="dashboard-card">
        {isLoading ? (
          <div className="p-8 space-y-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-12 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : !logs || logs.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            No audit logs available yet. Run a simulation!
          </div>
        ) : (
          <div className="relative p-6">
            {/* Timeline Line */}
            <div className="absolute left-9 top-6 bottom-6 w-px bg-border/60" />

            <div className="space-y-8">
              {logs.map((log) => (
                <div key={log.id} className="relative flex gap-6 group">
                  {/* Timeline Dot */}
                  <div className={cn(
                    "relative z-10 h-8 w-8 rounded-full border-2 flex items-center justify-center shrink-0 bg-background transition-colors",
                    log.status === 'success' ? "border-green-500 text-green-600" :
                    log.status === 'failure' ? "border-red-500 text-red-600" :
                    "border-slate-300 text-slate-500"
                  )}>
                    {log.status === 'success' ? <Check className="h-4 w-4" /> : 
                     log.status === 'failure' ? <X className="h-4 w-4" /> : 
                     <ArrowRight className="h-4 w-4" />}
                  </div>

                  <div className="flex-1 dashboard-card p-4 hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-md bg-secondary text-secondary-foreground">
                          <StepIcon step={log.stepName} />
                        </div>
                        <span className="font-semibold capitalize text-sm">{log.stepName.replace('_', ' ')}</span>
                      </div>
                      <span className="text-xs text-muted-foreground font-mono">
                        {log.timestamp ? format(new Date(log.timestamp), "MMM dd, HH:mm:ss.SSS") : ''}
                      </span>
                    </div>
                    
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {log.details || "Step completed successfully."}
                      </p>
                      <StatusBadge status={log.status} className="shrink-0" />
                    </div>

                    <div className="mt-3 pt-3 border-t border-border/40 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-mono bg-muted px-1.5 py-0.5 rounded">Request ID: #{log.requestId}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
