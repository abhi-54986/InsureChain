import { Badge } from "@/components/ui/badge";
import { Check, Clock, XCircle, Info, AlertCircle } from "lucide-react";
import { type ClaimStatus } from "@shared/schema";

const statusConfig = {
  pending: {
    label: "Pending",
    className: "bg-amber-500 text-white hover:bg-amber-500",
    icon: Clock,
  },
  under_review: {
    label: "Under Review",
    className: "bg-blue-500 text-white hover:bg-blue-500",
    icon: Info,
  },
  approved: {
    label: "Approved",
    className: "bg-green-500 text-white hover:bg-green-500",
    icon: Check,
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-500 text-white hover:bg-red-500",
    icon: XCircle,
  },
  info_requested: {
    label: "Info Requested",
    className: "bg-orange-500 text-white hover:bg-orange-500",
    icon: AlertCircle,
  },
};

interface StatusBadgeProps {
  status: ClaimStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <Badge className={`${config.className} rounded-full px-3 py-1 font-medium`} data-testid={`badge-status-${status}`}>
      <Icon className="h-3 w-3 mr-1" />
      {config.label}
    </Badge>
  );
}
