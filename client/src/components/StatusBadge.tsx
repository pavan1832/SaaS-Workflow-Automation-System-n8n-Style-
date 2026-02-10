import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  let variant = "neutral";
  
  const normalized = status.toLowerCase();
  
  if (['success', 'processed', 'closed', 'active', 'contacted'].includes(normalized)) {
    variant = "success";
  } else if (['pending', 'processing', 'new', 'draft', 'validation', 'assignment'].includes(normalized)) {
    variant = "warning";
  } else if (['failed', 'error', 'inactive', 'failure'].includes(normalized)) {
    variant = "error";
  }

  return (
    <span className={cn("status-badge capitalize", variant, className)}>
      {status}
    </span>
  );
}
