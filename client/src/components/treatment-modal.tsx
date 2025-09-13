import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { getAuthHeaders } from "@/lib/auth";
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

interface TreatmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function TreatmentModal({ open, onOpenChange, onSuccess }: TreatmentModalProps) {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [recommendations, setRecommendations] = useState<DrugRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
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
    if (open) {
      loadData();
    }
  }, [open]);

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

      form.reset();
      setRecommendations([]);
      onOpenChange(false);
      onSuccess();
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
    form.setValue("drugId", drugId);
    setRecommendations([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="treatment-modal">
        <DialogHeader>
          <DialogTitle>New Treatment Record</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="animalId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Animal</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                          <SelectValue placeholder="Select a drug" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {drugs.map((drug) => (
                          <SelectItem key={drug.id} value={drug.id}>
                            {drug.name} ({drug.milkWithdrawalHours}h withdrawal)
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
                  <FormLabel>Diagnosis</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Enter diagnosis or symptoms"
                      onBlur={() => getAIRecommendations(field.value)}
                      data-testid="input-diagnosis"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {recommendations.length > 0 && (
              <Card className="bg-accent/5 border-accent/20" data-testid="ai-recommendations">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <i className="fas fa-robot text-accent mt-1"></i>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-foreground mb-2">AI Recommendations</h4>
                      <div className="space-y-2">
                        {recommendations.map((rec) => (
                          <div key={rec.id} className="p-3 bg-background rounded-md border">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium">{rec.name}</p>
                                <p className="text-xs text-muted-foreground">{rec.reason}</p>
                                <p className="text-xs text-muted-foreground">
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
                                Apply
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
                      <Input {...field} placeholder="e.g., 10ml IM" data-testid="input-dosage" />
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
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                data-testid="button-save-treatment"
              >
                {loading ? "Recording..." : "Record Treatment"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
