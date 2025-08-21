import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { ArrowLeft, Plus, QrCode } from "lucide-react";

interface RackDetailViewProps {
  rackId: string;
  onBack: () => void;
}

export default function RackDetailView({ rackId, onBack }: RackDetailViewProps) {
  const { data: rack, isLoading: rackLoading } = useQuery({
    queryKey: ["/api/racks", rackId],
  });

  const { data: shelves, isLoading: shelvesLoading } = useQuery({
    queryKey: ["/api/racks", rackId, "shelves"],
  });

  if (rackLoading || shelvesLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-12 w-64 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 100) return "bg-warning";
    if (utilization >= 75) return "bg-primary";
    return "bg-success";
  };

  const getUtilizationText = (utilization: number) => {
    if (utilization >= 100) return "100% Full";
    return `${utilization}% Full`;
  };

  return (
    <div className="p-6">
      <Card className="shadow-sm border border-gray-100 mb-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onBack} className="text-gray-500 hover:text-gray-700">
                <ArrowLeft className="text-xl" />
              </Button>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{rack?.name}</h3>
                <p className="text-secondary">{shelves?.length || 0} Shelves • {rack?.fileCount || 0} Files</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button className="bg-primary text-white hover:bg-blue-600">
                <Plus className="mr-2 h-4 w-4" />
                Add File
              </Button>
              <Button variant="outline" className="bg-gray-100 text-gray-700 hover:bg-gray-200">
                <QrCode className="mr-2 h-4 w-4" />
                Print Labels
              </Button>
            </div>
          </div>

          {/* Shelves Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {shelves?.map((shelf: any) => (
              <div 
                key={shelf.id} 
                className="bg-gray-50 rounded-lg p-4 cursor-pointer hover:bg-gray-100 transition-colors"
              >
                <div className="text-center">
                  <div className="bg-surface rounded-lg p-4 mb-3 shadow-sm">
                    <QrCode className="text-2xl text-gray-600 mb-2 mx-auto" />
                    <h4 className="font-semibold text-gray-900">{shelf.name}</h4>
                  </div>
                  <p className="text-sm text-secondary mb-2">{shelf.boxCount} Boxes</p>
                  <div className="bg-gray-200 rounded-full h-2 mb-1">
                    <div 
                      className={`h-2 rounded-full ${getUtilizationColor(shelf.utilization)}`} 
                      style={{ width: `${Math.min(shelf.utilization, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-secondary">{getUtilizationText(shelf.utilization)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
