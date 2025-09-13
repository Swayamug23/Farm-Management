import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import farmHeroImage from "@assets/generated_images/Farm_landscape_hero_image_98045f7b.png";

// Mock data for residue monitoring
const mockResidueData = {
  milkTests: [
    { id: 1, animalId: "COW-001", testDate: "2024-01-15", antibiotic: "Penicillin", result: "PASS", mrlLimit: 4, detectedLevel: 0.2 },
    { id: 2, animalId: "COW-003", testDate: "2024-01-14", antibiotic: "Tetracycline", result: "WARNING", mrlLimit: 100, detectedLevel: 85 },
    { id: 3, animalId: "COW-007", testDate: "2024-01-13", antibiotic: "Streptomycin", result: "PASS", mrlLimit: 200, detectedLevel: 15 },
  ],
  meatTests: [
    { id: 4, animalId: "BEEF-001", testDate: "2024-01-10", antibiotic: "Oxytetracycline", result: "PASS", mrlLimit: 600, detectedLevel: 120 },
    { id: 5, animalId: "BEEF-002", testDate: "2024-01-09", antibiotic: "Chloramphenicol", result: "FAIL", mrlLimit: 0.3, detectedLevel: 0.8 },
  ],
  complianceStats: {
    milkCompliance: 95.2,
    meatCompliance: 87.5,
    totalTests: 156,
    passedTests: 142,
    warningTests: 8,
    failedTests: 6,
  }
};

export default function ResidueMonitor() {
  const [activeTab, setActiveTab] = useState("overview");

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
            {mockResidueData.complianceStats.failedTests > 0 && (
              <Alert className="mb-6 border-alert-red bg-alert-red/10">
                <i className="fas fa-exclamation-triangle text-alert-red"></i>
                <AlertDescription className="ml-2">
                  <strong>{mockResidueData.complianceStats.failedTests} samples</strong> failed MRL compliance testing. 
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
                      <p className={`text-3xl font-bold ${getComplianceColor(mockResidueData.complianceStats.milkCompliance)}`}>
                        {mockResidueData.complianceStats.milkCompliance}%
                      </p>
                      <Progress value={mockResidueData.complianceStats.milkCompliance} className="mt-2 h-2" />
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
                      <p className={`text-3xl font-bold ${getComplianceColor(mockResidueData.complianceStats.meatCompliance)}`}>
                        {mockResidueData.complianceStats.meatCompliance}%
                      </p>
                      <Progress value={mockResidueData.complianceStats.meatCompliance} className="mt-2 h-2" />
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
                        {mockResidueData.complianceStats.totalTests}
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
                        {mockResidueData.complianceStats.failedTests}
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
                        <p className="text-2xl font-bold">{mockResidueData.complianceStats.passedTests}</p>
                        <p className="text-sm text-muted-foreground">
                          {((mockResidueData.complianceStats.passedTests / mockResidueData.complianceStats.totalTests) * 100).toFixed(1)}% of total
                        </p>
                      </div>

                      <div className="p-4 bg-warning-orange/10 rounded-lg border border-warning-orange/20">
                        <div className="flex items-center gap-3 mb-2">
                          <i className="fas fa-exclamation-triangle text-warning-orange text-xl"></i>
                          <h3 className="font-semibold text-warning-orange">Warning Tests</h3>
                        </div>
                        <p className="text-2xl font-bold">{mockResidueData.complianceStats.warningTests}</p>
                        <p className="text-sm text-muted-foreground">Near MRL limits</p>
                      </div>

                      <div className="p-4 bg-alert-red/10 rounded-lg border border-alert-red/20">
                        <div className="flex items-center gap-3 mb-2">
                          <i className="fas fa-times-circle text-alert-red text-xl"></i>
                          <h3 className="font-semibold text-alert-red">Failed Tests</h3>
                        </div>
                        <p className="text-2xl font-bold">{mockResidueData.complianceStats.failedTests}</p>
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
                          {mockResidueData.milkTests.map((test) => (
                            <TableRow key={test.id} className="hover:bg-muted/30">
                              <TableCell className="font-medium">{test.animalId}</TableCell>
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
                          ))}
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
                          {mockResidueData.meatTests.map((test) => (
                            <TableRow key={test.id} className="hover:bg-muted/30">
                              <TableCell className="font-medium">{test.animalId}</TableCell>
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
                          ))}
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