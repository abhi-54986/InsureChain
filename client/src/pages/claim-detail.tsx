import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, CheckCircle, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ClaimWithDetails } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function ClaimDetail() {
  const { user } = useAuth();
  const [, params] = useRoute("/claims/:id");
  const [, agentParams] = useRoute("/agent/claims/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [agentNotes, setAgentNotes] = useState("");

  const claimId = params?.id || agentParams?.id;
  const isAgent = user?.role === "agent";

  const { data: claim, isLoading } = useQuery<ClaimWithDetails>({
    queryKey: ["/api/claims", claimId],
    enabled: !!claimId,
  });

  const updateClaimStatus = useMutation({
    mutationFn: async ({ status, notes }: { status: string; notes?: string }) => {
      return await apiRequest("PATCH", `/api/claims/${claimId}/status`, { status, agentNotes: notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/claims", claimId] });
      queryClient.invalidateQueries({ queryKey: ["/api/claims/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Claim updated successfully",
        description: "Status change has been recorded on the blockchain",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to update claim",
        description: error.message || "Please try again",
      });
    },
  });

  const handleStatusUpdate = (status: string) => {
    updateClaimStatus.mutate({ status, notes: agentNotes });
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 space-y-6">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!claim) {
    return (
      <div className="p-6 md:p-8">
        <p className="text-muted-foreground">Claim not found</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <Button
        variant="ghost"
        onClick={() => setLocation(isAgent ? "/agent/claims" : "/claims")}
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Claims
      </Button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{claim.claimNumber}</h1>
            <StatusBadge status={claim.status} />
          </div>
          <p className="text-muted-foreground">
            Submitted on {new Date(claim.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold">${claim.claimAmount}</div>
          <div className="text-sm text-muted-foreground">Claim Amount</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Claim Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Claim Type</Label>
              <p className="font-medium mt-1">{claim.claimType}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Incident Date</Label>
              <p className="font-medium mt-1">{new Date(claim.incidentDate).toLocaleDateString()}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Description</Label>
              <p className="mt-1">{claim.description}</p>
            </div>
            {claim.agentNotes && (
              <div>
                <Label className="text-muted-foreground">Agent Notes</Label>
                <p className="mt-1">{claim.agentNotes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Policy Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Policy Number</Label>
              <p className="font-medium mt-1">{claim.policy.policyNumber}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Policy Type</Label>
              <p className="font-medium mt-1">{claim.policy.policyType}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Policyholder</Label>
              <p className="font-medium mt-1">{claim.user.fullName}</p>
              <p className="text-sm text-muted-foreground">{claim.user.email}</p>
            </div>
            {claim.agent && (
              <div>
                <Label className="text-muted-foreground">Assigned Agent</Label>
                <p className="font-medium mt-1">{claim.agent.fullName}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Supporting Documents</CardTitle>
          <CardDescription>Files submitted with this claim</CardDescription>
        </CardHeader>
        <CardContent>
          {claim.documents && claim.documents.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {claim.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                  data-testid={`document-${doc.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{doc.fileName}</p>
                    <p className="text-xs text-muted-foreground">
                      {(doc.fileSize / 1024).toFixed(2)} KB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => window.open(doc.fileUrl, "_blank")}
                    data-testid={`button-download-${doc.id}`}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No documents uploaded</p>
          )}
        </CardContent>
      </Card>

      {isAgent && claim.status !== "approved" && claim.status !== "rejected" && (
        <Card>
          <CardHeader>
            <CardTitle>Agent Actions</CardTitle>
            <CardDescription>Review and process this claim</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="agentNotes">Notes (Optional)</Label>
              <Textarea
                id="agentNotes"
                placeholder="Add any notes or comments about this claim..."
                value={agentNotes}
                onChange={(e) => setAgentNotes(e.target.value)}
                rows={4}
                data-testid="input-agent-notes"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => handleStatusUpdate("approved")}
                disabled={updateClaimStatus.isPending}
                className="bg-green-600 hover:bg-green-700"
                data-testid="button-approve"
              >
                {updateClaimStatus.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve Claim
              </Button>
              <Button
                onClick={() => handleStatusUpdate("rejected")}
                disabled={updateClaimStatus.isPending}
                variant="destructive"
                data-testid="button-reject"
              >
                {updateClaimStatus.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <XCircle className="h-4 w-4 mr-2" />
                Reject Claim
              </Button>
              <Button
                onClick={() => handleStatusUpdate("info_requested")}
                disabled={updateClaimStatus.isPending}
                variant="outline"
                data-testid="button-request-info"
              >
                {updateClaimStatus.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <AlertCircle className="h-4 w-4 mr-2" />
                Request Info
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
