import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAnimalSchema } from "@shared/schema";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { hasRole } from "@/lib/auth";
import type { Animal } from "@shared/schema";

const animalFormSchema = insertAnimalSchema.extend({
  dateOfBirth: z.string().optional(),
});

export default function Animals() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: animals = [], isLoading } = useQuery<Animal[]>({
    queryKey: ["/api/animals"],
  });

  const form = useForm<z.infer<typeof animalFormSchema>>({
    resolver: zodResolver(animalFormSchema),
    defaultValues: {
      species: "",
      breed: "",
      dateOfBirth: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: z.infer<typeof animalFormSchema>) =>
      apiRequest("POST", "/api/animals", {
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/animals"] });
      toast({
        title: "Success",
        description: "Animal created successfully",
      });
      form.reset();
      setCreateModalOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create animal",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof animalFormSchema>) => {
    createMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div>Loading animals...</div>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">
        <Sidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <Navbar
            title="Animals"
            subtitle="Manage your livestock inventory"
            actions={
              hasRole(["MANAGER"]) && (
                <Button
                  onClick={() => setCreateModalOpen(true)}
                  data-testid="button-add-animal"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Add Animal
                </Button>
              )
            }
          />

          <div className="flex-1 overflow-auto p-6">
            <Card>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Species</TableHead>
                      <TableHead>Breed</TableHead>
                      <TableHead>Date of Birth</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {animals.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No animals registered yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      animals.map((animal) => (
                        <TableRow key={animal.id} data-testid={`animal-row-${animal.id}`}>
                          <TableCell className="font-medium">
                            {animal.id.slice(0, 8)}
                          </TableCell>
                          <TableCell>{animal.species}</TableCell>
                          <TableCell>{animal.breed || "Unknown"}</TableCell>
                          <TableCell>
                            {animal.dateOfBirth 
                              ? new Date(animal.dateOfBirth).toLocaleDateString()
                              : "Unknown"
                            }
                          </TableCell>
                          <TableCell>
                            <Link href={`/animals/${animal.id}`}>
                              <Button
                                variant="outline"
                                size="sm"
                                data-testid={`button-view-animal-${animal.id}`}
                              >
                                View Details
                              </Button>
                            </Link>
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

        {/* Create Animal Modal */}
        <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
          <DialogContent data-testid="animal-create-modal">
            <DialogHeader>
              <DialogTitle>Add New Animal</DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="species"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Species</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g., Cow, Sheep, Pig" data-testid="input-species" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="breed"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Breed (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="e.g., Holstein, Merino" data-testid="input-breed" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dateOfBirth"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Birth (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} type="date" data-testid="input-date-of-birth" />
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
                    data-testid="button-save-animal"
                  >
                    {createMutation.isPending ? "Creating..." : "Create Animal"}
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
