import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { hasRole } from "@/lib/auth";
import type { Animal, Drug } from "@shared/schema";

const treatmentSchema = z.object({
  animalId: z.string().min(1, "Animal is required"),
  drugId: z.string().min(1, "Drug is required"),
  diagnosis: z.string().min(1, "Diagnosis is required"),
  dosage: z.string().min(1, "Dosage is required"),
  treatmentDate: z.string().optional(),
});

interface DrugRecommendation {
  id: string;
  name: string;
  confidence: number;
  reason: string;
}

export default function NewTreatment() {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [recommendations, setRecommendations] = useState<DrugRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof treatmentSchema>>({
    resolver: zodResolver(treatmentSchema),
    defaultValues: {
      animalId: "",
      drugId: "",
      diagnosis: "",
      dosage: "",
      treatmentDate: new Date().toISOString().slice(0, 16),
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [animalsRes, drugsRes] = await Promise.all([
        fetch("/api/animals"),
        fetch("/api/drugs"),
      ]);

      const animalsData = await animalsRes.json();
      const drugsData = await drugsRes.json();

      setAnimals(animalsData);
      setDrugs(drugsData);

      // Set first animal as default if available
      if (animalsData.length > 0) {
        form.setValue("animalId", animalsData[0].id);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
    }
  };

  const getAIRecommendations = async (diagnosis: string) => {
    if (!diagnosis.trim()) return;

    try {
      const response = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diagnosis }),
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data);
      }
    } catch (error) {
      console.error("Failed to get AI recommendations:", error);
    }
  };

  const onSubmit = async (values: z.infer<typeof treatmentSchema>) => {
    setLoading(true);
    try {
      await apiRequest("POST", "/api/treatments", {
        ...values,
        treatmentDate: values.treatmentDate ? new Date(values.treatmentDate) : new Date(),
      });

      toast({
        title: "Success",
        description: "Treatment recorded successfully",
      });

      // Navigate back to treatments page
      setLocation("/treatments");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to record treatment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const applyRecommendation = (drugId: string) => {
    // Find the actual drug ID from our drugs list
    const matchedDrug = drugs.find(drug => 
      drug.name.toLowerCase().includes(drugId.toLowerCase()) ||
      drugId.toLowerCase().includes(drug.name.toLowerCase())
    );
    
    if (matchedDrug) {
      form.setValue("drugId", matchedDrug.id);
    }
    setRecommendations([]);
  };

  const clearForm = () => {
    form.reset();
    setRecommendations([]);
  };

  // Check if user has permission to add treatments
  if (!hasRole(["STAFF", "VETERINARIAN", "MANAGER"])) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to add treatments.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute requiredRoles={["STAFF", "VETERINARIAN", "MANAGER"]}>
      <div className="flex h-screen bg-background">
        <Sidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <Navbar
            title="New Treatment Record"
            subtitle="Record antimicrobial treatment with AI-powered recommendations"
          />

          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-3xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle>Treatment Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="animalId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Animal</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-animal">
                                    <SelectValue placeholder="Select an animal" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {animals.map((animal) => (
                                    <SelectItem key={animal.id} value={animal.id}>
                                      {animal.species} - {animal.breed || "Unknown"} ({animal.id.slice(0, 8)})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="drugId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Drug</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-drug">
                                    <SelectValue placeholder="Select a drug (or from AI suggestions)" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {drugs.map((drug) => (
                                    <SelectItem key={drug.id} value={drug.id}>
                                      {drug.name} ({drug.milkWithdrawalHours}h milk withdrawal)
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="diagnosis"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Diagnosis / Symptoms</FormLabel>
                            <FormControl>
                              <Textarea
                                {...field}
                                placeholder="Describe the diagnosis or symptoms..."
                                onBlur={() => getAIRecommendations(field.value)}
                                data-testid="input-diagnosis"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-center">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => getAIRecommendations(form.getValues("diagnosis"))}
                          data-testid="button-ai-recommendations"
                        >
                          <i className="fas fa-robot mr-2"></i>
                          Get AI Recommendations
                        </Button>
                      </div>

                      {recommendations.length > 0 && (
                        <Card className="bg-accent/5 border-accent/20" data-testid="ai-recommendations">
                          <CardContent className="p-4">
                            <div className="flex items-start space-x-3">
                              <i className="fas fa-robot text-accent mt-1"></i>
                              <div className="flex-1">
                                <h4 className="text-sm font-medium text-foreground mb-3">AI Recommendations</h4>
                                <div className="space-y-3">
                                  {recommendations.map((rec) => (
                                    <div key={rec.id} className="p-3 bg-background rounded-md border">
                                      <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                          <p className="text-sm font-medium">{rec.name}</p>
                                          <p className="text-xs text-muted-foreground mt-1">{rec.reason}</p>
                                          <p className="text-xs text-muted-foreground mt-1">
                                            Confidence: {Math.round(rec.confidence * 100)}%
                                          </p>
                                        </div>
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="sm"
                                          onClick={() => applyRecommendation(rec.id)}
                                          data-testid={`apply-recommendation-${rec.id}`}
                                        >
                                          Apply Recommendation
                                        </Button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="dosage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Dosage</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., 5 mg/kg, 10ml IM" data-testid="input-dosage" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="treatmentDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Treatment Date</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  type="datetime-local"
                                  data-testid="input-treatment-date"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="flex items-center justify-end space-x-4 pt-4 border-t border-border">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={clearForm}
                          data-testid="button-clear"
                        >
                          Clear
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setLocation("/treatments")}
                          data-testid="button-cancel"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={loading}
                          className="bg-primary text-primary-foreground hover:bg-primary/90"
                          data-testid="button-save-treatment"
                        >
                          {loading ? "Recording Treatment..." : "Record Treatment"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
