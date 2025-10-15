import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Clock, CheckCircle, XCircle, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { StatusBadge } from "@/components/status-badge";
import type { ClaimWithDetails } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function PolicyholderDashboard() {
  const [, setLocation] = useLocation();

  const { data: claims, isLoading } = useQuery<ClaimWithDetails[]>({
    queryKey: ["/api/claims/my-claims"],
  });

  const stats = {
    total: claims?.length || 0,
    pending: claims?.filter(c => c.status === "pending").length || 0,
    approved: claims?.filter(c => c.status === "approved").length || 0,
    rejected: claims?.filter(c => c.status === "rejected").length || 0,
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome to your insurance claims portal</p>
        </div>
        <Button onClick={() => setLocation("/claims/new")} data-testid="button-new-claim">
          <Plus className="h-4 w-4 mr-2" />
          New Claim
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Claims</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-claims">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">All time submissions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600" data-testid="text-pending-claims">{stats.pending}</div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-approved-claims">{stats.approved}</div>
            <p className="text-xs text-muted-foreground mt-1">Successfully processed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="text-rejected-claims">{stats.rejected}</div>
            <p className="text-xs text-muted-foreground mt-1">Not approved</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Claims</CardTitle>
          <CardDescription>Your latest claim submissions</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : claims && claims.length > 0 ? (
            <div className="space-y-3">
              {claims.slice(0, 5).map((claim) => (
                <div
                  key={claim.id}
                  className="flex items-center justify-between p-4 rounded-lg border hover-elevate active-elevate-2 cursor-pointer"
                  onClick={() => setLocation(`/claims/${claim.id}`)}
                  data-testid={`card-claim-${claim.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <p className="font-semibold">{claim.claimNumber}</p>
                      <StatusBadge status={claim.status} />
                    </div>
                    <p className="text-sm text-muted-foreground">{claim.claimType}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Filed on {new Date(claim.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">${claim.claimAmount}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No claims filed yet</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setLocation("/claims/new")}
                data-testid="button-create-first-claim"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Claim
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
