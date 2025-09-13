import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import { TreatmentModal } from "@/components/treatment-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { hasRole } from "@/lib/auth";
import type { TreatmentWithRelations } from "@shared/schema";
import farmHeroImage from "@assets/generated_images/Farm_landscape_hero_image_98045f7b.png";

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
      <div className="flex h-screen">
        <Sidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Hero Section with Farm Background */}
          <div 
            className="relative h-48 md:h-56 bg-cover bg-center flex items-end"
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.5)), url(${farmHeroImage})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent"></div>
            <div className="relative z-10 p-6 text-white">
              <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="dashboard-title">
                FarmGuard Pro Dashboard
              </h1>
              <p className="text-lg opacity-90">
                Monitor livestock health, track treatments, and ensure MRL compliance
              </p>
              <div className="flex flex-wrap gap-3 mt-4">
                {hasRole(["STAFF", "VETERINARIAN", "MANAGER"]) && (
                  <>
                    <Button
                      onClick={() => setTreatmentModalOpen(true)}
                      className="farm-button"
                      data-testid="button-new-treatment"
                    >
                      <i className="fas fa-plus mr-2"></i>
                      New Treatment
                    </Button>
                    <Link href="/residue">
                      <Button
                        variant="outline"
                        className="bg-white/20 backdrop-blur border-white/30 text-white hover:bg-white/30"
                        data-testid="button-residue-monitoring"
                      >
                        <i className="fas fa-microscope mr-2"></i>
                        Residue Monitor
                      </Button>
                    </Link>
                    <Link href="/compliance">
                      <Button
                        variant="outline"
                        className="bg-white/20 backdrop-blur border-white/30 text-white hover:bg-white/30"
                        data-testid="button-compliance-report"
                      >
                        <i className="fas fa-clipboard-check mr-2"></i>
                        Compliance Report
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 bg-gradient-to-br from-background to-muted/30">
            {/* MRL Compliance Alert */}
            {stats?.withdrawalAlerts && stats.withdrawalAlerts > 0 && (
              <Alert className="mb-6 border-warning-orange bg-warning-orange/10">
                <i className="fas fa-exclamation-triangle text-warning-orange"></i>
                <AlertDescription className="ml-2">
                  <strong>{stats.withdrawalAlerts} animals</strong> have withdrawal periods ending within 24 hours. 
                  Review compliance status immediately.
                </AlertDescription>
              </Alert>
            )}

            {/* Enhanced Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 stats-grid">
              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Total Animals</p>
                      <p className="text-3xl font-bold text-foreground" data-testid="stat-total-animals">
                        {stats?.totalAnimals || 0}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Under management</p>
                    </div>
                    <div className="w-16 h-16 farm-gradient rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-cow text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Active Treatments</p>
                      <p className="text-3xl font-bold text-foreground" data-testid="stat-active-treatments">
                        {stats?.activeTreatments || 0}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">In withdrawal period</p>
                    </div>
                    <div className="w-16 h-16 farm-gradient-alt rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-pills text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Withdrawal Alerts</p>
                      <p className="text-3xl font-bold text-alert-red" data-testid="stat-withdrawal-alerts">
                        {stats?.withdrawalAlerts || 0}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Ending within 24h</p>
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-alert-red to-warning-orange rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-exclamation-triangle text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Compliance Score</p>
                      <p className="text-3xl font-bold text-success-green" data-testid="stat-compliance-score">
                        {stats?.complianceScore || 0}%
                      </p>
                      <Progress value={stats?.complianceScore || 0} className="mt-2 h-2" />
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-success-green to-primary rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-shield-check text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* MRL Monitoring Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <Card className="farm-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <i className="fas fa-microscope text-primary"></i>
                    Residue Monitoring Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-success-green/10 rounded-lg">
                      <div className="flex items-center gap-3">
                        <i className="fas fa-check-circle text-success-green"></i>
                        <span className="font-medium">Milk MRL Compliance</span>
                      </div>
                      <Badge className="status-active">98.5%</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-warning-orange/10 rounded-lg">
                      <div className="flex items-center gap-3">
                        <i className="fas fa-clock text-warning-orange"></i>
                        <span className="font-medium">Meat MRL Tracking</span>
                      </div>
                      <Badge className="status-warning">95.2%</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-info-blue/10 rounded-lg">
                      <div className="flex items-center gap-3">
                        <i className="fas fa-chart-line text-info-blue"></i>
                        <span className="font-medium">Residue Testing</span>
                      </div>
                      <Badge variant="outline">12 Pending</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <i className="fas fa-gavel text-primary"></i>
                    Regulatory Compliance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-success-green/10 rounded-lg">
                      <div className="flex items-center gap-3">
                        <i className="fas fa-certificate text-success-green"></i>
                        <span className="font-medium">FDA Compliance</span>
                      </div>
                      <Badge className="status-active">Current</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-success-green/10 rounded-lg">
                      <div className="flex items-center gap-3">
                        <i className="fas fa-book text-success-green"></i>
                        <span className="font-medium">Record Keeping</span>
                      </div>
                      <Badge className="status-active">Complete</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-warning-orange/10 rounded-lg">
                      <div className="flex items-center gap-3">
                        <i className="fas fa-calendar-check text-warning-orange"></i>
                        <span className="font-medium">Audit Due</span>
                      </div>
                      <Badge className="status-warning">30 Days</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Treatments with Enhanced Design */}
            <Card className="farm-card">
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3">
                    <i className="fas fa-history text-primary"></i>
                    Recent Treatments
                  </CardTitle>
                  <Button variant="outline" size="sm" className="farm-button" data-testid="button-view-all-treatments">
                    <i className="fas fa-list mr-2"></i>
                    View All
                  </Button>
                </div>
              </CardHeader>
              <div className="overflow-x-auto table-responsive">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Animal</TableHead>
                      <TableHead className="font-semibold">Drug</TableHead>
                      <TableHead className="font-semibold">Diagnosis</TableHead>
                      <TableHead className="font-semibold">Withdrawal End</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTreatments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-12">
                          <div className="flex flex-col items-center gap-3">
                            <i className="fas fa-clipboard-list text-4xl text-muted-foreground"></i>
                            <p className="text-muted-foreground font-medium">No treatments recorded yet</p>
                            <p className="text-sm text-muted-foreground">Start by adding a new treatment</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      recentTreatments.map((treatment) => {
                        const withdrawalStatus = getWithdrawalStatus(treatment.withdrawalEndDate.toString());
                        return (
                          <TableRow 
                            key={treatment.id} 
                            data-testid={`treatment-row-${treatment.id}`}
                            className="hover:bg-muted/30 transition-colors"
                          >
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 farm-gradient rounded-lg flex items-center justify-center">
                                  <i className="fas fa-cow text-white text-sm"></i>
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-foreground">
                                    {treatment.animal.species}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {treatment.animal.breed || "Unknown breed"}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="text-sm font-medium">{treatment.drug.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {treatment.drug.milkWithdrawalHours}h withdrawal
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm">{treatment.diagnosis}</p>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm font-medium">
                                {new Date(treatment.withdrawalEndDate).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(treatment.withdrawalEndDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={withdrawalStatus.variant}
                                className={
                                  withdrawalStatus.variant === "destructive" 
                                    ? "status-alert" 
                                    : withdrawalStatus.variant === "secondary" && withdrawalStatus.status === "Active"
                                    ? "status-warning"
                                    : "status-active"
                                }
                              >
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
