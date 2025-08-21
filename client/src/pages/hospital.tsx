import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Layers,
  Package,
  FileText,
  Search,
  Plus,
  ArrowRight,
  MapPin,
  ChevronRight
} from "lucide-react";
import type { Rack } from "@shared/schema";

export default function Hospital() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRack, setSelectedRack] = useState<Rack | null>(null);

  // Fetch hospital racks (treating racks as hospital departments)
  const { data: racks, isLoading } = useQuery({
    queryKey: ["/api/racks"],
  });

  const racksArray = (racks as Rack[]) || [];

  // Create hospital-specific statistics from rack data
  const hospitalStats = {
    totalDepartments: racksArray.length,
    totalRacks: racksArray.length,
    totalFiles: racksArray.reduce((sum: number, rack: any) => sum + (rack.fileCount || 0), 0),
    availableCapacity: racksArray.reduce((sum: number, rack: any) => sum + (rack.totalCapacity || 0), 0)
  };

  const getCapacityColor = (used: number, total: number) => {
    if (total === 0) return "text-gray-600 bg-gray-50";
    const percentage = (used / total) * 100;
    if (percentage >= 90) return "text-red-600 bg-red-50";
    if (percentage >= 75) return "text-orange-600 bg-orange-50";
    return "text-green-600 bg-green-50";
  };

  const handleViewRack = (rack: Rack) => {
    // Navigate to rack detail view
    window.location.href = `/racks`;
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
              <Search className="mr-2 h-4 w-4" />
              Search Files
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
                <p className="text-sm text-gray-600">Hospital Departments</p>
                <p className="text-2xl font-bold text-gray-900">{hospitalStats.totalDepartments}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Storage Racks</p>
                <p className="text-2xl font-bold text-purple-600">{hospitalStats.totalRacks}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Layers className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Files</p>
                <p className="text-2xl font-bold text-green-600">{hospitalStats.totalFiles}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Storage Capacity</p>
                <p className="text-2xl font-bold text-orange-600">{hospitalStats.availableCapacity}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Package className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hospital Department Navigation */}
      <div className="grid grid-cols-1 gap-6">
        <Card className="gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                <Building2 className="mr-2 h-5 w-5 text-blue-600" />
                Hospital Departments (Storage Racks)
              </span>
              <Button className="modern-button text-white" onClick={() => window.location.href = '/racks'}>
                <Plus className="mr-2 h-4 w-4" />
                Add Department
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="glass-panel p-4 rounded-lg animate-pulse">
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : racksArray.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {racksArray.map((rack: any) => (
                  <div 
                    key={rack.id} 
                    className="glass-panel p-6 rounded-lg hover:shadow-lg transition-all duration-200 cursor-pointer border-2 border-transparent hover:border-blue-200"
                    onClick={() => handleViewRack(rack)}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg">
                          <Building2 className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-gray-900">{rack.name}</h4>
                          <p className="text-sm text-gray-600">Department Storage</p>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400" />
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Files Stored:</span>
                        <Badge className="bg-blue-50 text-blue-700 font-medium">
                          {rack.fileCount || 0} files
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Capacity:</span>
                        <Badge className={getCapacityColor(rack.fileCount || 0, rack.totalCapacity || 100)}>
                          {rack.totalCapacity || 0} total
                        </Badge>
                      </div>
                      
                      <div className="pt-3 border-t border-gray-100">
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Navigation Path:</span>
                          <div className="flex items-center space-x-1">
                            <span>Hospital</span>
                            <ChevronRight className="h-3 w-3" />
                            <span>Racks</span>
                            <ChevronRight className="h-3 w-3" />
                            <span>Shelves</span>
                            <ChevronRight className="h-3 w-3" />
                            <span>Boxes</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Hospital Departments</h3>
                <p className="text-gray-600 mb-4">Create your first hospital department to start organizing patient files</p>
                <Button className="modern-button text-white" onClick={() => window.location.href = '/racks'}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Department
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Navigation Help */}
        <Card className="gradient-card">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">
              📋 Hospital Storage Navigation
            </h3>
            <div className="space-y-3 text-sm text-gray-700">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">1</div>
                <p><strong>Departments (Racks):</strong> Each hospital department has its own storage rack</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">2</div>
                <p><strong>Shelves:</strong> Within each department, files are organized on different shelves</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">3</div>
                <p><strong>Boxes:</strong> Individual patient files are stored in boxes on shelves</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">4</div>
                <p><strong>Files:</strong> Patient records with unique barcodes for easy tracking</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}