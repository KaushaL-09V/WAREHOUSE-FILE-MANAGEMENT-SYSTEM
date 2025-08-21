import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Bed, 
  Users, 
  Activity, 
  AlertTriangle, 
  Clock, 
  Package,
  FileText,
  Search,
  Plus,
  Calendar,
  MapPin
} from "lucide-react";

export default function Hospital() {
  const [searchQuery, setSearchQuery] = useState("");

  // Mock hospital data - in real app this would come from API
  const hospitalStats = {
    totalBeds: 150,
    occupiedBeds: 128,
    availableBeds: 22,
    totalDepartments: 12,
    totalStaff: 245,
    emergencyCases: 8
  };

  const departments = [
    { id: 1, name: "Emergency Department", beds: 15, occupied: 12, files: 45 },
    { id: 2, name: "Surgery", beds: 20, occupied: 18, files: 32 },
    { id: 3, name: "Pediatrics", beds: 25, occupied: 20, files: 28 },
    { id: 4, name: "Cardiology", beds: 18, occupied: 15, files: 22 },
    { id: 5, name: "Maternity", beds: 22, occupied: 18, files: 35 },
    { id: 6, name: "Neurology", beds: 15, occupied: 12, files: 18 }
  ];

  const recentActivity = [
    { id: 1, action: "Patient admitted", department: "Emergency", time: "5 min ago", type: "admission" },
    { id: 2, action: "File checked out", department: "Surgery", time: "12 min ago", type: "file" },
    { id: 3, action: "Bed assigned", department: "Cardiology", time: "18 min ago", type: "bed" },
    { id: 4, action: "Patient discharged", department: "Maternity", time: "25 min ago", type: "discharge" },
    { id: 5, action: "Emergency case", department: "Emergency", time: "32 min ago", type: "emergency" }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "admission": return <Users className="h-4 w-4 text-green-500" />;
      case "file": return <FileText className="h-4 w-4 text-blue-500" />;
      case "bed": return <Bed className="h-4 w-4 text-purple-500" />;
      case "discharge": return <Activity className="h-4 w-4 text-orange-500" />;
      case "emergency": return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getBedOccupancyColor = (occupied: number, total: number) => {
    const percentage = (occupied / total) * 100;
    if (percentage >= 90) return "text-red-600 bg-red-50";
    if (percentage >= 75) return "text-orange-600 bg-orange-50";
    return "text-green-600 bg-green-50";
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              🏥 Hospital Management
            </h1>
            <p className="text-gray-600">Manage hospital departments, beds, and patient files</p>
          </div>
          <div className="flex space-x-3">
            <Button className="modern-button text-white">
              <Plus className="mr-2 h-4 w-4" />
              New Admission
            </Button>
            <Button variant="outline" className="glass-button">
              <Calendar className="mr-2 h-4 w-4" />
              Schedule
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Search */}
      <Card className="gradient-card mb-6">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search patients, files, or departments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button className="modern-button text-white">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Hospital Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="gradient-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Beds</p>
                <p className="text-2xl font-bold text-gray-900">{hospitalStats.totalBeds}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Bed className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Occupied Beds</p>
                <p className="text-2xl font-bold text-orange-600">{hospitalStats.occupiedBeds}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Users className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Available Beds</p>
                <p className="text-2xl font-bold text-green-600">{hospitalStats.availableBeds}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Emergency Cases</p>
                <p className="text-2xl font-bold text-red-600">{hospitalStats.emergencyCases}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Departments */}
        <div className="lg:col-span-2">
          <Card className="gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                <Building2 className="mr-2 h-5 w-5 text-blue-600" />
                Hospital Departments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {departments.map((dept) => (
                  <div key={dept.id} className="glass-panel p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Building2 className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{dept.name}</h4>
                          <p className="text-sm text-gray-600">{dept.files} patient files</p>
                        </div>
                      </div>
                      <Badge className={getBedOccupancyColor(dept.occupied, dept.beds)}>
                        {dept.occupied}/{dept.beds} beds
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <span className="text-gray-600">
                          <Bed className="inline h-4 w-4 mr-1" />
                          {dept.beds} total beds
                        </span>
                        <span className="text-gray-600">
                          <Package className="inline h-4 w-4 mr-1" />
                          {dept.files} files
                        </span>
                      </div>
                      <Button variant="outline" size="sm" className="glass-button text-xs">
                        <MapPin className="mr-1 h-3 w-3" />
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div>
          <Card className="gradient-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 glass-panel rounded-lg">
                    <div className="flex-shrink-0 mt-1">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                      <p className="text-xs text-gray-600">{activity.department}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}