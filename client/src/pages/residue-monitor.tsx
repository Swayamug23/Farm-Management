import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ResidueTestWithRelations } from "@shared/schema";
import farmHeroImage from "@assets/generated_images/Farm_landscape_hero_image_98045f7b.png";

interface ResidueStats {
  milkCompliance: number;
  meatCompliance: number;
  totalTests: number;
  passedTests: number;
  warningTests: number;
  failedTests: number;
}

export default function ResidueMonitor() {
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch residue tests and stats
  const { data: residueTests = [], isLoading: testsLoading } = useQuery<ResidueTestWithRelations[]>({
    queryKey: ["/api/residue-tests"],
  });

  const { data: residueStats, isLoading: statsLoading } = useQuery<ResidueStats>({
    queryKey: ["/api/residue-stats"],
  });

  // Filter tests by type
  const milkTests = residueTests.filter(test => test.testType === 'MILK');
  const meatTests = residueTests.filter(test => test.testType === 'MEAT');

  if (testsLoading || statsLoading) {
    return (
      <ProtectedRoute>
        <div className="flex h-screen">
          <Sidebar />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 farm-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-microscope text-white text-2xl animate-pulse"></i>
              </div>
              <p className="text-muted-foreground">Loading residue monitoring data...</p>
            </div>
          </main>
        </div>
      </ProtectedRoute>
    );
  }

  const getResultBadge = (result: string) => {
    switch (result) {
      case "PASS":
        return <Badge className="status-active">✓ PASS</Badge>;
      case "WARNING":
        return <Badge className="status-warning">⚠ WARNING</Badge>;
      case "FAIL":
        return <Badge className="status-alert">✗ FAIL</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getComplianceColor = (percentage: number) => {
    if (percentage >= 95) return "text-success-green";
    if (percentage >= 85) return "text-warning-orange";
    return "text-alert-red";
  };

  return (
    <ProtectedRoute>
      <div className="flex h-screen">
        <Sidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Hero Section */}
          <div 
            className="relative h-40 bg-cover bg-center flex items-end"
            style={{ 
              backgroundImage: `linear-gradient(rgba(85, 45, 45, 0.7), rgba(85, 45, 45, 0.8)), url(${farmHeroImage})` 
            }}
          >
            <div className="relative z-10 p-6 text-white">
              <h1 className="text-3xl font-bold mb-2" data-testid="residue-monitor-title">
                <i className="fas fa-microscope mr-3"></i>
                Residue Monitoring System
              </h1>
              <p className="text-lg opacity-90">
                Track MRL compliance and ensure food safety standards
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 bg-gradient-to-br from-background to-muted/30">
            {/* Critical Alerts */}
            {residueStats && residueStats.failedTests > 0 && (
              <Alert className="mb-6 border-alert-red bg-alert-red/10">
                <i className="fas fa-exclamation-triangle text-alert-red"></i>
                <AlertDescription className="ml-2">
                  <strong>{residueStats.failedTests} samples</strong> failed MRL compliance testing. 
                  Immediate action required to prevent market release.
                </AlertDescription>
              </Alert>
            )}

            {/* Compliance Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Milk MRL Compliance</p>
                      <p className={`text-3xl font-bold ${getComplianceColor(residueStats?.milkCompliance || 0)}`}>
                        {residueStats?.milkCompliance.toFixed(1) || 0}%
                      </p>
                      <Progress value={residueStats?.milkCompliance || 0} className="mt-2 h-2" />
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-glass-whiskey text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Meat MRL Compliance</p>
                      <p className={`text-3xl font-bold ${getComplianceColor(residueStats?.meatCompliance || 0)}`}>
                        {residueStats?.meatCompliance.toFixed(1) || 0}%
                      </p>
                      <Progress value={residueStats?.meatCompliance || 0} className="mt-2 h-2" />
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-chart-3 to-chart-4 rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-cut text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Total Tests</p>
                      <p className="text-3xl font-bold text-foreground">
                        {residueStats?.totalTests || 0}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">This month</p>
                    </div>
                    <div className="w-16 h-16 farm-gradient rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-vial text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Failed Tests</p>
                      <p className="text-3xl font-bold text-alert-red">
                        {residueStats?.failedTests || 0}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Require action</p>
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-alert-red to-warning-orange rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-times-circle text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Testing Results */}
            <Card className="farm-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <i className="fas fa-chart-bar text-primary"></i>
                  Residue Testing Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
                    <TabsTrigger value="milk" data-testid="tab-milk">Milk Tests</TabsTrigger>
                    <TabsTrigger value="meat" data-testid="tab-meat">Meat Tests</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-4 bg-success-green/10 rounded-lg border border-success-green/20">
                        <div className="flex items-center gap-3 mb-2">
                          <i className="fas fa-check-circle text-success-green text-xl"></i>
                          <h3 className="font-semibold text-success-green">Passed Tests</h3>
                        </div>
                        <p className="text-2xl font-bold">{residueStats?.passedTests || 0}</p>
                        <p className="text-sm text-muted-foreground">
                          {residueStats?.totalTests ? ((residueStats.passedTests / residueStats.totalTests) * 100).toFixed(1) : 0}% of total
                        </p>
                      </div>

                      <div className="p-4 bg-warning-orange/10 rounded-lg border border-warning-orange/20">
                        <div className="flex items-center gap-3 mb-2">
                          <i className="fas fa-exclamation-triangle text-warning-orange text-xl"></i>
                          <h3 className="font-semibold text-warning-orange">Warning Tests</h3>
                        </div>
                        <p className="text-2xl font-bold">{residueStats?.warningTests || 0}</p>
                        <p className="text-sm text-muted-foreground">Near MRL limits</p>
                      </div>

                      <div className="p-4 bg-alert-red/10 rounded-lg border border-alert-red/20">
                        <div className="flex items-center gap-3 mb-2">
                          <i className="fas fa-times-circle text-alert-red text-xl"></i>
                          <h3 className="font-semibold text-alert-red">Failed Tests</h3>
                        </div>
                        <p className="text-2xl font-bold">{residueStats?.failedTests || 0}</p>
                        <p className="text-sm text-muted-foreground">Exceed MRL limits</p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="milk" className="mt-6">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead>Animal ID</TableHead>
                            <TableHead>Test Date</TableHead>
                            <TableHead>Antibiotic</TableHead>
                            <TableHead>MRL Limit (µg/kg)</TableHead>
                            <TableHead>Detected Level</TableHead>
                            <TableHead>Result</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {milkTests.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                No milk residue tests recorded yet
                              </TableCell>
                            </TableRow>
                          ) : (
                            milkTests.map((test) => (
                              <TableRow key={test.id} className="hover:bg-muted/30">
                                <TableCell className="font-medium">{test.animal.species} #{test.animal.id.slice(-4)}</TableCell>
                                <TableCell>{new Date(test.testDate).toLocaleDateString()}</TableCell>
                                <TableCell>{test.antibiotic}</TableCell>
                                <TableCell>{test.mrlLimit}</TableCell>
                                <TableCell>
                                  <span className={test.result === "WARNING" ? "text-warning-orange font-bold" : ""}>
                                    {test.detectedLevel}
                                  </span>
                                </TableCell>
                                <TableCell>{getResultBadge(test.result)}</TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>

                  <TabsContent value="meat" className="mt-6">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead>Animal ID</TableHead>
                            <TableHead>Test Date</TableHead>
                            <TableHead>Antibiotic</TableHead>
                            <TableHead>MRL Limit (µg/kg)</TableHead>
                            <TableHead>Detected Level</TableHead>
                            <TableHead>Result</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {meatTests.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                No meat residue tests recorded yet
                              </TableCell>
                            </TableRow>
                          ) : (
                            meatTests.map((test) => (
                              <TableRow key={test.id} className="hover:bg-muted/30">
                                <TableCell className="font-medium">{test.animal.species} #{test.animal.id.slice(-4)}</TableCell>
                                <TableCell>{new Date(test.testDate).toLocaleDateString()}</TableCell>
                                <TableCell>{test.antibiotic}</TableCell>
                                <TableCell>{test.mrlLimit}</TableCell>
                                <TableCell>
                                  <span className={test.result === "FAIL" ? "text-alert-red font-bold" : ""}>
                                    {test.detectedLevel}
                                  </span>
                                </TableCell>
                                <TableCell>{getResultBadge(test.result)}</TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-6 flex gap-3">
                  <Button className="farm-button" data-testid="button-new-test">
                    <i className="fas fa-plus mr-2"></i>
                    Schedule New Test
                  </Button>
                  <Button variant="outline" data-testid="button-export-results">
                    <i className="fas fa-download mr-2"></i>
                    Export Results
                  </Button>
                  <Button variant="outline" data-testid="button-generate-report">
                    <i className="fas fa-file-alt mr-2"></i>
                    Generate Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}