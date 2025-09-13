import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDrugSchema } from "@shared/schema";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { hasRole } from "@/lib/auth";
import type { Drug } from "@shared/schema";

export default function Drugs() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: drugs = [], isLoading } = useQuery<Drug[]>({
    queryKey: ["/api/drugs"],
  });

  const form = useForm<z.infer<typeof insertDrugSchema>>({
    resolver: zodResolver(insertDrugSchema),
    defaultValues: {
      name: "",
      milkWithdrawalHours: 0,
      meatWithdrawalDays: 0,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: z.infer<typeof insertDrugSchema>) =>
      apiRequest("POST", "/api/drugs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drugs"] });
      toast({
        title: "Success",
        description: "Drug created successfully",
      });
      form.reset();
      setCreateModalOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create drug",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof insertDrugSchema>) => {
    createMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div>Loading drugs...</div>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute requiredRoles={["MANAGER"]}>
      <div className="flex h-screen bg-background">
        <Sidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <Navbar
            title="Drugs"
            subtitle="Manage antimicrobial drugs and withdrawal periods"
            actions={
              <Button
                onClick={() => setCreateModalOpen(true)}
                data-testid="button-add-drug"
              >
                <i className="fas fa-plus mr-2"></i>
                Add Drug
              </Button>
            }
          />

          <div className="flex-1 overflow-auto p-6">
            <Card>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Milk Withdrawal (hours)</TableHead>
                      <TableHead>Meat Withdrawal (days)</TableHead>
                      <TableHead>Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {drugs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          No drugs registered yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      drugs.map((drug) => (
                        <TableRow key={drug.id} data-testid={`drug-row-${drug.id}`}>
                          <TableCell className="font-medium">{drug.name}</TableCell>
                          <TableCell>{drug.milkWithdrawalHours || 0}</TableCell>
                          <TableCell>{drug.meatWithdrawalDays || 0}</TableCell>
                          <TableCell>
                            {drug.createdAt 
                              ? new Date(drug.createdAt).toLocaleDateString()
                              : "Unknown"
                            }
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        </main>

        {/* Create Drug Modal */}
        <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
          <DialogContent data-testid="drug-create-modal">
            <DialogHeader>
              <DialogTitle>Add New Drug</DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Drug Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g., Penicillin G" data-testid="input-drug-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="milkWithdrawalHours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Milk Withdrawal Hours</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          value={field.value || 0}
                          type="number" 
                          min="0"
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-milk-withdrawal"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="meatWithdrawalDays"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meat Withdrawal Days</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          value={field.value || 0}
                          type="number" 
                          min="0"
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-meat-withdrawal"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCreateModalOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-save-drug"
                  >
                    {createMutation.isPending ? "Creating..." : "Create Drug"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedRoute>
  );
}
