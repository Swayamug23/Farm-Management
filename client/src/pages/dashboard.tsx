import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { TreatmentModal } from "@/components/treatment-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import { hasRole } from "@/lib/auth";
import type { TreatmentWithRelations } from "@shared/schema";

interface DashboardStats {
  totalAnimals: number;
  activeTreatments: number;
  withdrawalAlerts: number;
  complianceScore: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [treatmentModalOpen, setTreatmentModalOpen] = useState(false);

  const { data: stats, refetch: refetchStats } = useQuery<DashboardStats>({
    queryKey: ["/api/stats"],
  });

  const { data: treatments = [], refetch: refetchTreatments } = useQuery<TreatmentWithRelations[]>({
    queryKey: ["/api/treatments"],
  });

  const handleTreatmentSuccess = () => {
    refetchStats();
    refetchTreatments();
  };

  const recentTreatments = treatments.slice(0, 6);
  const now = new Date();

  const getWithdrawalStatus = (withdrawalEndDate: string) => {
    const endDate = new Date(withdrawalEndDate);
    const isActive = endDate > now;
    
    if (!isActive) {
      return { status: "Cleared", variant: "secondary" as const };
    }
    
    const hoursLeft = (endDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursLeft <= 24) {
      return { status: "Active", variant: "destructive" as const };
    }
    
    return { status: "Active", variant: "secondary" as const };
  };

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">
        <Sidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <Navbar
            title="Dashboard"
            subtitle="Monitor your livestock health and compliance status"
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
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Total Animals</p>
                      <p className="text-3xl font-bold text-foreground" data-testid="stat-total-animals">
                        {stats?.totalAnimals || 0}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-horse text-accent text-xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Active Treatments</p>
                      <p className="text-3xl font-bold text-foreground" data-testid="stat-active-treatments">
                        {stats?.activeTreatments || 0}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-pills text-primary text-xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Withdrawal Alerts</p>
                      <p className="text-3xl font-bold text-destructive" data-testid="stat-withdrawal-alerts">
                        {stats?.withdrawalAlerts || 0}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-exclamation-triangle text-destructive text-xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Compliance Score</p>
                      <p className="text-3xl font-bold text-primary" data-testid="stat-compliance-score">
                        {stats?.complianceScore || 0}%
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-shield-alt text-primary text-xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Treatments */}
            <Card>
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">Recent Treatments</h3>
                  <Button variant="outline" size="sm" data-testid="button-view-all-treatments">
                    View All
                  </Button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Animal</TableHead>
                      <TableHead>Drug</TableHead>
                      <TableHead>Diagnosis</TableHead>
                      <TableHead>Withdrawal</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTreatments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No treatments recorded yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      recentTreatments.map((treatment) => {
                        const withdrawalStatus = getWithdrawalStatus(treatment.withdrawalEndDate.toString());
                        return (
                          <TableRow key={treatment.id} data-testid={`treatment-row-${treatment.id}`}>
                            <TableCell>
                              <div>
                                <p className="text-sm font-medium text-foreground">
                                  {treatment.animal.species}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {treatment.animal.breed || "Unknown"}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{treatment.drug.name}</TableCell>
                            <TableCell className="text-sm">{treatment.diagnosis}</TableCell>
                            <TableCell className="text-sm">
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
