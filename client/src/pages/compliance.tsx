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

// Mock compliance data
const mockComplianceData = {
  auditHistory: [
    { id: 1, date: "2024-01-10", auditor: "FDA Regional", type: "Routine", result: "PASSED", score: 96, issues: 2 },
    { id: 2, date: "2023-10-15", auditor: "State Inspector", type: "Follow-up", result: "PASSED", score: 98, issues: 1 },
    { id: 3, date: "2023-07-20", auditor: "FDA Regional", type: "Routine", result: "CONDITIONAL", score: 82, issues: 8 },
  ],
  complianceMetrics: {
    overallScore: 94,
    recordKeeping: 98,
    withdrawalCompliance: 92,
    residueMonitoring: 95,
    facilityStandards: 89,
  },
  upcomingRequirements: [
    { id: 1, requirement: "Annual FDA Audit", dueDate: "2024-03-15", status: "PENDING", priority: "HIGH" },
    { id: 2, requirement: "Record Review", dueDate: "2024-02-01", status: "IN_PROGRESS", priority: "MEDIUM" },
    { id: 3, requirement: "Residue Testing Report", dueDate: "2024-01-25", status: "OVERDUE", priority: "CRITICAL" },
  ],
  violations: [
    { id: 1, date: "2024-01-12", violation: "Incomplete withdrawal record", severity: "MINOR", status: "RESOLVED" },
    { id: 2, date: "2024-01-08", violation: "Missing drug label information", severity: "MODERATE", status: "PENDING" },
  ]
};

export default function Compliance() {
  const [activeTab, setActiveTab] = useState("overview");

  const getScoreColor = (score: number) => {
    if (score >= 95) return "text-success-green";
    if (score >= 85) return "text-warning-orange";
    return "text-alert-red";
  };

  const getResultBadge = (result: string) => {
    switch (result) {
      case "PASSED":
        return <Badge className="status-active">✓ PASSED</Badge>;
      case "CONDITIONAL":
        return <Badge className="status-warning">⚠ CONDITIONAL</Badge>;
      case "FAILED":
        return <Badge className="status-alert">✗ FAILED</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "CRITICAL":
        return <Badge className="status-alert">CRITICAL</Badge>;
      case "HIGH":
        return <Badge className="status-warning">HIGH</Badge>;
      case "MEDIUM":
        return <Badge variant="outline">MEDIUM</Badge>;
      default:
        return <Badge variant="secondary">LOW</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "OVERDUE":
        return <Badge className="status-alert">OVERDUE</Badge>;
      case "IN_PROGRESS":
        return <Badge className="status-warning">IN PROGRESS</Badge>;
      case "PENDING":
        return <Badge variant="outline">PENDING</Badge>;
      case "RESOLVED":
        return <Badge className="status-active">RESOLVED</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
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
              backgroundImage: `linear-gradient(rgba(200, 85, 55, 0.7), rgba(200, 85, 55, 0.8)), url(${farmHeroImage})` 
            }}
          >
            <div className="relative z-10 p-6 text-white">
              <h1 className="text-3xl font-bold mb-2" data-testid="compliance-title">
                <i className="fas fa-clipboard-check mr-3"></i>
                Regulatory Compliance Center
              </h1>
              <p className="text-lg opacity-90">
                Monitor compliance status and regulatory requirements
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 bg-gradient-to-br from-background to-muted/30">
            {/* Critical Compliance Alerts */}
            {mockComplianceData.upcomingRequirements.some(req => req.status === "OVERDUE") && (
              <Alert className="mb-6 border-alert-red bg-alert-red/10">
                <i className="fas fa-exclamation-triangle text-alert-red"></i>
                <AlertDescription className="ml-2">
                  <strong>Overdue compliance requirements detected!</strong> Immediate action required to maintain regulatory standing.
                </AlertDescription>
              </Alert>
            )}

            {/* Compliance Score Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm font-medium">Overall Score</p>
                      <p className={`text-3xl font-bold ${getScoreColor(mockComplianceData.complianceMetrics.overallScore)}`}>
                        {mockComplianceData.complianceMetrics.overallScore}%
                      </p>
                      <Progress value={mockComplianceData.complianceMetrics.overallScore} className="mt-2 h-2" />
                    </div>
                    <div className="w-16 h-16 farm-gradient rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-award text-white text-2xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-muted-foreground text-sm font-medium">Record Keeping</p>
                    <p className={`text-2xl font-bold ${getScoreColor(mockComplianceData.complianceMetrics.recordKeeping)}`}>
                      {mockComplianceData.complianceMetrics.recordKeeping}%
                    </p>
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg mx-auto mt-2 flex items-center justify-center">
                      <i className="fas fa-file-alt text-white"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-muted-foreground text-sm font-medium">Withdrawal</p>
                    <p className={`text-2xl font-bold ${getScoreColor(mockComplianceData.complianceMetrics.withdrawalCompliance)}`}>
                      {mockComplianceData.complianceMetrics.withdrawalCompliance}%
                    </p>
                    <div className="w-12 h-12 bg-gradient-to-br from-chart-3 to-chart-4 rounded-lg mx-auto mt-2 flex items-center justify-center">
                      <i className="fas fa-clock text-white"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-muted-foreground text-sm font-medium">Residue Monitor</p>
                    <p className={`text-2xl font-bold ${getScoreColor(mockComplianceData.complianceMetrics.residueMonitoring)}`}>
                      {mockComplianceData.complianceMetrics.residueMonitoring}%
                    </p>
                    <div className="w-12 h-12 bg-gradient-to-br from-chart-1 to-chart-2 rounded-lg mx-auto mt-2 flex items-center justify-center">
                      <i className="fas fa-microscope text-white"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="farm-stat-card">
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-muted-foreground text-sm font-medium">Facility Standards</p>
                    <p className={`text-2xl font-bold ${getScoreColor(mockComplianceData.complianceMetrics.facilityStandards)}`}>
                      {mockComplianceData.complianceMetrics.facilityStandards}%
                    </p>
                    <div className="w-12 h-12 bg-gradient-to-br from-chart-5 to-primary rounded-lg mx-auto mt-2 flex items-center justify-center">
                      <i className="fas fa-building text-white"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Compliance Management */}
            <Card className="farm-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <i className="fas fa-chart-line text-primary"></i>
                  Compliance Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
                    <TabsTrigger value="audits" data-testid="tab-audits">Audit History</TabsTrigger>
                    <TabsTrigger value="requirements" data-testid="tab-requirements">Requirements</TabsTrigger>
                    <TabsTrigger value="violations" data-testid="tab-violations">Violations</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Compliance Status</h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-3 bg-success-green/10 rounded-lg">
                            <span className="font-medium">FDA Compliance</span>
                            <Badge className="status-active">Current</Badge>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-success-green/10 rounded-lg">
                            <span className="font-medium">State Regulations</span>
                            <Badge className="status-active">Current</Badge>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-warning-orange/10 rounded-lg">
                            <span className="font-medium">USDA Certification</span>
                            <Badge className="status-warning">Renewal Due</Badge>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Quick Actions</h3>
                        <div className="space-y-3">
                          <Button className="w-full farm-button justify-start" data-testid="button-generate-compliance-report">
                            <i className="fas fa-file-alt mr-3"></i>
                            Generate Compliance Report
                          </Button>
                          <Button variant="outline" className="w-full justify-start" data-testid="button-schedule-audit">
                            <i className="fas fa-calendar-plus mr-3"></i>
                            Schedule Internal Audit
                          </Button>
                          <Button variant="outline" className="w-full justify-start" data-testid="button-export-records">
                            <i className="fas fa-download mr-3"></i>
                            Export Treatment Records
                          </Button>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="audits" className="mt-6">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead>Date</TableHead>
                            <TableHead>Auditor</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Result</TableHead>
                            <TableHead>Score</TableHead>
                            <TableHead>Issues Found</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {mockComplianceData.auditHistory.map((audit) => (
                            <TableRow key={audit.id} className="hover:bg-muted/30">
                              <TableCell>{new Date(audit.date).toLocaleDateString()}</TableCell>
                              <TableCell className="font-medium">{audit.auditor}</TableCell>
                              <TableCell>{audit.type}</TableCell>
                              <TableCell>{getResultBadge(audit.result)}</TableCell>
                              <TableCell>
                                <span className={getScoreColor(audit.score)}>
                                  {audit.score}%
                                </span>
                              </TableCell>
                              <TableCell>{audit.issues}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>

                  <TabsContent value="requirements" className="mt-6">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead>Requirement</TableHead>
                            <TableHead>Due Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Priority</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {mockComplianceData.upcomingRequirements.map((req) => (
                            <TableRow key={req.id} className="hover:bg-muted/30">
                              <TableCell className="font-medium">{req.requirement}</TableCell>
                              <TableCell>{new Date(req.dueDate).toLocaleDateString()}</TableCell>
                              <TableCell>{getStatusBadge(req.status)}</TableCell>
                              <TableCell>{getPriorityBadge(req.priority)}</TableCell>
                              <TableCell>
                                <Button size="sm" variant="outline">
                                  <i className="fas fa-eye mr-1"></i>
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>

                  <TabsContent value="violations" className="mt-6">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead>Date</TableHead>
                            <TableHead>Violation</TableHead>
                            <TableHead>Severity</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {mockComplianceData.violations.map((violation) => (
                            <TableRow key={violation.id} className="hover:bg-muted/30">
                              <TableCell>{new Date(violation.date).toLocaleDateString()}</TableCell>
                              <TableCell className="font-medium">{violation.violation}</TableCell>
                              <TableCell>
                                <Badge variant={violation.severity === "MODERATE" ? "secondary" : "outline"}>
                                  {violation.severity}
                                </Badge>
                              </TableCell>
                              <TableCell>{getStatusBadge(violation.status)}</TableCell>
                              <TableCell>
                                <Button size="sm" variant="outline">
                                  <i className="fas fa-edit mr-1"></i>
                                  Update
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}