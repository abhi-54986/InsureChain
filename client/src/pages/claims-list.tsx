import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useLocation } from "wouter";
import { Search, Plus } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/lib/auth";
import type { ClaimWithDetails } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function ClaimsList() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const isAgent = user?.role === "agent";
  const endpoint = isAgent ? "/api/claims/pending" : "/api/claims/my-claims";

  const { data: claims, isLoading } = useQuery<ClaimWithDetails[]>({
    queryKey: [endpoint],
  });

  const filteredClaims = claims?.filter(claim =>
    claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    claim.claimType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    claim.user.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{isAgent ? "Review Claims" : "My Claims"}</h1>
          <p className="text-muted-foreground mt-1">
            {isAgent ? "Process and manage insurance claims" : "View and track your submitted claims"}
          </p>
        </div>
        {!isAgent && (
          <Button onClick={() => setLocation("/claims/new")} data-testid="button-new-claim">
            <Plus className="h-4 w-4 mr-2" />
            New Claim
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Claims</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by claim number, type, or policyholder..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-claims"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : filteredClaims.length > 0 ? (
            <div className="space-y-3">
              {filteredClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-4 rounded-lg border hover-elevate active-elevate-2 cursor-pointer"
                  onClick={() => setLocation(isAgent ? `/agent/claims/${claim.id}` : `/claims/${claim.id}`)}
                  data-testid={`card-claim-${claim.id}`}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold">{claim.claimNumber}</h3>
                        <StatusBadge status={claim.status} />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Type:</span>{" "}
                          <span className="font-medium">{claim.claimType}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Policy:</span>{" "}
                          <span className="font-medium">{claim.policy.policyNumber}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Submitted:</span>{" "}
                          <span className="font-medium">{new Date(claim.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      {isAgent && (
                        <div className="mt-2 text-sm">
                          <span className="text-muted-foreground">Policyholder:</span>{" "}
                          <span className="font-medium">{claim.user.fullName}</span>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">${claim.claimAmount}</div>
                      <div className="text-xs text-muted-foreground">Claim Amount</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                {searchTerm ? "No claims found matching your search" : "No claims available"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
