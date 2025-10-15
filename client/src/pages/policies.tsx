import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileStack } from "lucide-react";
import type { Policy } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function Policies() {
  const { data: policies, isLoading } = useQuery<Policy[]>({
    queryKey: ["/api/policies/my-policies"],
  });

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Policies</h1>
        <p className="text-muted-foreground mt-1">View your active insurance policies</p>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : policies && policies.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {policies.map((policy) => (
            <Card key={policy.id} data-testid={`card-policy-${policy.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{policy.policyNumber}</CardTitle>
                    <CardDescription className="mt-1">{policy.policyType}</CardDescription>
                  </div>
                  <Badge variant={policy.status === "active" ? "default" : "secondary"}>
                    {policy.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Coverage Amount</p>
                  <p className="text-2xl font-bold">${policy.coverageAmount}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Start Date</p>
                    <p className="font-medium">{new Date(policy.startDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">End Date</p>
                    <p className="font-medium">{new Date(policy.endDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <FileStack className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No active policies found</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
