import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowLeft, QrCode, Layers, Home, ChevronRight } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import RackDetailView from "@/components/rack-detail-view";
import type { RackWithStats } from "@shared/schema";

export default function Racks() {
  const [selectedRackId, setSelectedRackId] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: racks, isLoading } = useQuery({
    queryKey: ["/api/racks"],
  });

  const createRackMutation = useMutation({
    mutationFn: async () => {
      const rackCount = racks?.length || 0;
      const rackNumber = (rackCount + 1).toString().padStart(3, '0');
      
      return await apiRequest("POST", "/api/racks", {
        name: `RACK-${rackNumber}`,
        barcode: `R${rackNumber}`,
        capacity: 5,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/racks"] });
      toast({
        title: "Success",
        description: "Rack created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create rack",
        variant: "destructive",
      });
    },
  });

  const handleAddRack = () => {
    createRackMutation.mutate();
  };

  const handleSelectRack = (rackId: string) => {
    setSelectedRackId(rackId);
  };

  const handleBackToRacks = () => {
    setSelectedRackId(null);
  };

  const getStatusColor = (utilization: number) => {
    if (utilization >= 100) return "bg-warning text-white";
    if (utilization >= 85) return "bg-orange-100 text-orange-800";
    return "bg-success text-white";
  };

  const getStatusText = (utilization: number) => {
    if (utilization >= 100) return "Full";
    if (utilization >= 85) return "Nearly Full";
    return "Active";
  };

  if (selectedRackId) {
    return (
      <RackDetailView 
        rackId={selectedRackId} 
        onBack={handleBackToRacks} 
      />
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Rack Management</h2>
          <p className="text-secondary mt-1">Organize and manage your storage racks</p>
        </div>
        <Button 
          onClick={handleAddRack}
          disabled={createRackMutation.isPending}
          className="bg-primary text-white hover:bg-blue-600"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Rack
        </Button>
      </div>

      {/* Breadcrumb Navigation */}
      <nav className="flex mb-6" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li className="inline-flex items-center">
            <a href="#" className="text-gray-700 hover:text-primary">
              <Home className="mr-2 h-4 w-4" />
              Dashboard
            </a>
          </li>
          <li>
            <div className="flex items-center">
              <ChevronRight className="text-gray-400 mx-2 h-4 w-4" />
              <span className="text-primary font-medium">Racks</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Racks Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="shadow-sm border border-gray-100">
              <CardContent className="p-6">
                <Skeleton className="h-48 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {racks?.map((rack: RackWithStats) => (
            <Card 
              key={rack.id} 
              className="shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleSelectRack(rack.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{rack.name}</h3>
                  <Badge className={getStatusColor(rack.utilization)}>
                    {getStatusText(rack.utilization)}
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-secondary">Shelves:</span>
                    <span className="font-medium">{rack.shelfCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-secondary">Capacity:</span>
                    <span className="font-medium">{rack.utilization}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-secondary">Files:</span>
                    <span className="font-medium">{rack.fileCount}</span>
                  </div>
                </div>
                
                <div className="mt-4 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all" 
                    style={{ width: `${Math.min(rack.utilization, 100)}%` }}
                  />
                </div>
                
                <div className="mt-4 flex items-center justify-center p-3 bg-gray-50 rounded-lg">
                  <QrCode className="text-2xl text-gray-600 mr-3" />
                  <span className="font-mono text-sm font-medium">{rack.barcode}</span>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {/* Add Rack Card */}
          <Card 
            className="shadow-sm border-2 border-dashed border-gray-300 hover:border-primary transition-colors cursor-pointer"
            onClick={handleAddRack}
          >
            <CardContent className="p-6 flex flex-col items-center justify-center h-full min-h-[300px]">
              <Plus className="text-4xl text-gray-400 mb-4" />
              <span className="text-gray-600 font-medium">Add New Rack</span>
            </CardContent>
          </Card>
        </div>
      )}

      {!isLoading && (!racks || racks.length === 0) && (
        <div className="text-center py-12">
          <Layers className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No racks found</h3>
          <p className="text-gray-500 mb-4">Get started by creating your first storage rack.</p>
          <Button onClick={handleAddRack} disabled={createRackMutation.isPending}>
            <Plus className="mr-2 h-4 w-4" />
            Create First Rack
          </Button>
        </div>
      )}
    </div>
  );
}
