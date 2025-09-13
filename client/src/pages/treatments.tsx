import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { TreatmentModal } from "@/components/treatment-modal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { hasRole } from "@/lib/auth";
import type { TreatmentWithRelations } from "@shared/schema";

export default function Treatments() {
  const [treatmentModalOpen, setTreatmentModalOpen] = useState(false);

  const { data: treatments = [], isLoading, refetch } = useQuery<TreatmentWithRelations[]>({
    queryKey: ["/api/treatments"],
  });

  const handleTreatmentSuccess = () => {
    refetch();
  };

  const now = new Date();

  const getWithdrawalStatus = (withdrawalEndDate: string) => {
    const endDate = new Date(withdrawalEndDate);
    const isActive = endDate > now;
    
    if (!isActive) {
      return { status: "Cleared", variant: "secondary" as const };
    }
    
    const hoursLeft = (endDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursLeft <= 24) {
      return { status: "Active - Ending Soon", variant: "destructive" as const };
    }
    
    return { status: "Active", variant: "secondary" as const };
  };

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div>Loading treatments...</div>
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
            title="Treatments"
            subtitle="Monitor antimicrobial treatments and withdrawal periods"
            actions={
              hasRole(["STAFF", "VETERINARIAN", "MANAGER"]) && (
                <Button
                  onClick={() => setTreatmentModalOpen(true)}
                  data-testid="button-new-treatment"
                >
                  <i className="fas fa-plus mr-2"></i>
                  New Treatment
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
                      <TableHead>Date</TableHead>
                      <TableHead>Animal</TableHead>
                      <TableHead>Drug</TableHead>
                      <TableHead>Diagnosis</TableHead>
                      <TableHead>Dosage</TableHead>
                      <TableHead>Administered By</TableHead>
                      <TableHead>Withdrawal End</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {treatments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          No treatments recorded yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      treatments.map((treatment) => {
                        const withdrawalStatus = getWithdrawalStatus(treatment.withdrawalEndDate.toString());
                        return (
                          <TableRow key={treatment.id} data-testid={`treatment-row-${treatment.id}`}>
                            <TableCell>
                              {treatment.treatmentDate ? new Date(treatment.treatmentDate).toLocaleDateString() : "Unknown"}
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="text-sm font-medium">
                                  {treatment.animal.species}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {treatment.animal.breed || "Unknown"} • {treatment.animal.id.slice(0, 8)}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>{treatment.drug.name}</TableCell>
                            <TableCell>{treatment.diagnosis}</TableCell>
                            <TableCell>{treatment.dosage}</TableCell>
                            <TableCell>{treatment.administeredBy.email}</TableCell>
                            <TableCell>
                              {new Date(treatment.withdrawalEndDate).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <Badge variant={withdrawalStatus.variant}>
                                {withdrawalStatus.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        </main>

        <TreatmentModal
          open={treatmentModalOpen}
          onOpenChange={setTreatmentModalOpen}
          onSuccess={handleTreatmentSuccess}
        />
      </div>
    </ProtectedRoute>
  );
}
