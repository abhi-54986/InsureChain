import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, Copy, ExternalLink, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { TransactionWithDetails } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function BlockchainLedger() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedHash, setCopiedHash] = useState("");

  const { data: transactions, isLoading } = useQuery<TransactionWithDetails[]>({
    queryKey: ["/api/transactions"],
  });

  const filteredTransactions = transactions?.filter(tx => 
    tx.transactionHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    toast({
      title: "Copied to clipboard",
      description: "Transaction hash copied",
    });
    setTimeout(() => setCopiedHash(""), 2000);
  };

  const truncateHash = (hash: string) => {
    return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Blockchain Ledger</h1>
        <p className="text-muted-foreground mt-1">Immutable transaction history for claim verification</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Blockchain Transactions
          </CardTitle>
          <CardDescription>All claim actions recorded on-chain for transparency</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="Search by transaction hash or claim number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search-transactions"
            />
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : filteredTransactions.length > 0 ? (
            <div className="space-y-4">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-4 rounded-lg border"
                  data-testid={`transaction-${tx.id}`}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {tx.action}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(tx.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Transaction Hash:</span>
                          <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                            {truncateHash(tx.transactionHash)}
                          </code>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => copyToClipboard(tx.transactionHash)}
                            data-testid={`button-copy-hash-${tx.id}`}
                          >
                            {copiedHash === tx.transactionHash ? (
                              <Check className="h-3 w-3 text-green-500" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Claim Hash:</span>
                          <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                            {truncateHash(tx.claimHash)}
                          </code>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Claim:</span>
                          <span className="text-sm">{tx.claim.claimNumber}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Status Change:</span>
                          <span className="text-sm">
                            {tx.previousStatus ? (
                              <>
                                <span className="capitalize">{tx.previousStatus}</span>
                                {" → "}
                                <span className="capitalize font-semibold">{tx.newStatus}</span>
                              </>
                            ) : (
                              <span className="capitalize font-semibold">{tx.newStatus}</span>
                            )}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Performed by:</span>
                          <span className="text-sm">{tx.performer.fullName}</span>
                        </div>

                        {tx.blockNumber && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">Block:</span>
                            <span className="text-sm">#{tx.blockNumber}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                        <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div className="text-xs">
                        <div className="font-medium text-green-600 dark:text-green-400">Verified</div>
                        <div className="text-muted-foreground">On-chain</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">
                {searchTerm ? "No transactions found" : "No blockchain transactions recorded yet"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
