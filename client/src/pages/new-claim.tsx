import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ArrowLeft, Upload, X, Loader2, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Policy } from "@shared/schema";

const claimSchema = z.object({
  policyId: z.string().min(1, "Please select a policy"),
  claimType: z.string().min(1, "Claim type is required"),
  claimAmount: z.string().min(1, "Claim amount is required"),
  incidentDate: z.string().min(1, "Incident date is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type ClaimForm = z.infer<typeof claimSchema>;

export default function NewClaim() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);

  const { data: policies } = useQuery<Policy[]>({
    queryKey: ["/api/policies/my-policies"],
  });

  const form = useForm<ClaimForm>({
    resolver: zodResolver(claimSchema),
    defaultValues: {
      policyId: "",
      claimType: "",
      claimAmount: "",
      incidentDate: "",
      description: "",
    },
  });

  const createClaim = useMutation({
    mutationFn: async (data: ClaimForm) => {
      const formData = new FormData();
      formData.append("data", JSON.stringify(data));
      files.forEach((file) => {
        formData.append("files", file);
      });

      return await apiRequest("POST", "/api/claims", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/claims/my-claims"] });
      toast({
        title: "Claim submitted successfully",
        description: "Your claim has been recorded on the blockchain",
      });
      setLocation("/claims");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to submit claim",
        description: error.message || "Please try again",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles([...files, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const onSubmit = (data: ClaimForm) => {
    createClaim.mutate(data);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      <Button
        variant="ghost"
        onClick={() => setLocation("/dashboard")}
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>

      <div>
        <h1 className="text-3xl font-bold">Submit New Claim</h1>
        <p className="text-muted-foreground mt-1">Fill out the details of your insurance claim</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Claim Information</CardTitle>
          <CardDescription>Provide accurate details about your claim</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="policyId">Insurance Policy</Label>
              <Select
                value={form.watch("policyId")}
                onValueChange={(value) => form.setValue("policyId", value)}
              >
                <SelectTrigger id="policyId" data-testid="select-policy">
                  <SelectValue placeholder="Select your policy" />
                </SelectTrigger>
                <SelectContent>
                  {policies?.map((policy) => (
                    <SelectItem key={policy.id} value={policy.id}>
                      {policy.policyNumber} - {policy.policyType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.policyId && (
                <p className="text-sm text-destructive">{form.formState.errors.policyId.message}</p>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="claimType">Claim Type</Label>
                <Select
                  value={form.watch("claimType")}
                  onValueChange={(value) => form.setValue("claimType", value)}
                >
                  <SelectTrigger id="claimType" data-testid="select-claim-type">
                    <SelectValue placeholder="Select claim type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Auto Accident">Auto Accident</SelectItem>
                    <SelectItem value="Property Damage">Property Damage</SelectItem>
                    <SelectItem value="Medical">Medical</SelectItem>
                    <SelectItem value="Life Insurance">Life Insurance</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.claimType && (
                  <p className="text-sm text-destructive">{form.formState.errors.claimType.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="claimAmount">Claim Amount ($)</Label>
                <Input
                  id="claimAmount"
                  type="number"
                  placeholder="0.00"
                  data-testid="input-claim-amount"
                  {...form.register("claimAmount")}
                />
                {form.formState.errors.claimAmount && (
                  <p className="text-sm text-destructive">{form.formState.errors.claimAmount.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="incidentDate">Incident Date</Label>
              <Input
                id="incidentDate"
                type="date"
                data-testid="input-incident-date"
                {...form.register("incidentDate")}
              />
              {form.formState.errors.incidentDate && (
                <p className="text-sm text-destructive">{form.formState.errors.incidentDate.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the incident in detail..."
                rows={5}
                data-testid="input-description"
                {...form.register("description")}
              />
              {form.formState.errors.description && (
                <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Supporting Documents</Label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground mb-2">
                  Drop files here or click to upload
                </p>
                <Input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  data-testid="input-file"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("file-upload")?.click()}
                  data-testid="button-upload"
                >
                  Select Files
                </Button>
              </div>

              {files.length > 0 && (
                <div className="space-y-2 mt-4">
                  {files.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg border"
                      data-testid={`file-item-${index}`}
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(file.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFile(index)}
                        data-testid={`button-remove-file-${index}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={createClaim.isPending}
                data-testid="button-submit-claim"
              >
                {createClaim.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Claim
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/dashboard")}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
