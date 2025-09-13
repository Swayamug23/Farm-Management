import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AnimalWithTreatments } from "@shared/schema";

export default function AnimalDetail() {
  const [match, params] = useRoute("/animals/:id");
  const animalId = params?.id;

  const { data: animal, isLoading } = useQuery<AnimalWithTreatments>({
    queryKey: ["/api/animals", animalId],
    enabled: !!animalId,
  });

  if (!match || !animalId) {
    return <div>Animal not found</div>;
  }

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div>Loading animal details...</div>
        </div>
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div>Animal not found</div>
        </div>
      </div>
    );
  }

  const now = new Date();
  const activeTreatments = animal.treatments?.filter(
    (t) => new Date(t.withdrawalEndDate) > now
  ) || [];

  const isInWithdrawal = activeTreatments.length > 0;
  const nextWithdrawalEnd = activeTreatments.reduce((earliest, treatment) => {
    const endDate = new Date(treatment.withdrawalEndDate);
    return !earliest || endDate < earliest ? endDate : earliest;
  }, null as Date | null);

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

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">
        <Sidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <Navbar
            title="Animal Details"
            subtitle={`${animal.species} - ${animal.breed || "Unknown breed"}`}
          />

          <div className="flex-1 overflow-auto p-6 space-y-6">
            {/* Animal Info Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">
                      {animal.species} - {animal.breed || "Unknown"}
                    </CardTitle>
                    <p className="text-muted-foreground">
                      ID: {animal.id.slice(0, 8)}
                      {animal.dateOfBirth && (
                        <> • Born: {new Date(animal.dateOfBirth).toLocaleDateString()}</>
                      )}
                    </p>
                  </div>
                  <Badge
                    variant={isInWithdrawal ? "destructive" : "secondary"}
                    className="px-4 py-2 text-base"
                    data-testid="withdrawal-status"
                  >
                    {isInWithdrawal 
                      ? `IN WITHDRAWAL - Ends ${nextWithdrawalEnd?.toLocaleDateString()}`
                      : "CLEAR"
                    }
                  </Badge>
                </div>
              </CardHeader>
            </Card>

            {/* Treatment History */}
            <Card>
              <CardHeader>
                <CardTitle>Treatment History</CardTitle>
              </CardHeader>
              <CardContent>
                {!animal.treatments || animal.treatments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No treatments recorded for this animal
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Drug</TableHead>
                          <TableHead>Diagnosis</TableHead>
                          <TableHead>Dosage</TableHead>
                          <TableHead>Administered By</TableHead>
                          <TableHead>Withdrawal End</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {animal.treatments.map((treatment) => {
                          const withdrawalStatus = getWithdrawalStatus(treatment.withdrawalEndDate.toString());
                          return (
                            <TableRow key={treatment.id} data-testid={`treatment-${treatment.id}`}>
                              <TableCell>
                                {treatment.treatmentDate ? new Date(treatment.treatmentDate).toLocaleDateString() : "Unknown"}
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
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
