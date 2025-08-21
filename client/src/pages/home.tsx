import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { File, Layers, PieChart, QrCode, Check, Upload, Download } from "lucide-react";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ["/api/activity"],
  });

  if (statsLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="shadow-sm border border-gray-100">
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const getActivityIcon = (action: string) => {
    switch (action) {
      case "checked_in":
        return <Check className="text-success text-sm" />;
      case "registered":
        return <Upload className="text-primary text-sm" />;
      case "checked_out":
        return <Download className="text-warning text-sm" />;
      default:
        return <File className="text-gray-500 text-sm" />;
    }
  };

  const getActivityColor = (action: string) => {
    switch (action) {
      case "checked_in":
        return "bg-green-100";
      case "registered":
        return "bg-blue-100";
      case "checked_out":
        return "bg-orange-100";
      default:
        return "bg-gray-100";
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Dashboard</h2>
        <p className="text-gray-600 mt-2 text-lg">Overview of your warehouse file management system</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="stats-card animate-slide-up">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Files</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{(stats as any)?.totalFiles || 0}</p>
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl shadow-lg">
                <File className="text-white h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="stats-card animate-slide-up" style={{ animationDelay: '100ms' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Active Racks</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{(stats as any)?.activeRacks || 0}</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-xl shadow-lg">
                <Layers className="text-white h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="stats-card animate-slide-up" style={{ animationDelay: '200ms' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Storage Utilization</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{(stats as any)?.utilization || 0}%</p>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-3 rounded-xl shadow-lg">
                <PieChart className="text-white h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="stats-card animate-slide-up" style={{ animationDelay: '300ms' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Recent Scans</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{(stats as any)?.recentScans || 0}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-xl shadow-lg">
                <QrCode className="text-white h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity and Storage Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="gradient-card">
          <div className="p-6 border-b border-gray-100/50">
            <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Recent Activity</h3>
          </div>
          <CardContent className="p-6">
            {activityLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentActivity && (recentActivity as any[]).length > 0 ? (
              <div className="space-y-3">
                {(recentActivity as any[]).map((activity: any) => (
                  <div key={activity.id} className="flex items-center space-x-4 py-3 border-b border-gray-100 last:border-b-0">
                    <div className={`p-2 rounded-full ${getActivityColor(activity.action)}`}>
                      {getActivityIcon(activity.action)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        File {activity.action.replace('_', ' ')}
                      </p>
                      <p className="text-xs text-secondary">
                        {activity.fileBarcode} - {activity.fileName}
                      </p>
                    </div>
                    <span className="text-xs text-secondary">
                      {formatTimeAgo(activity.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-secondary text-center py-8">No recent activity</p>
            )}
          </CardContent>
        </Card>

        {/* Storage Hierarchy Quick View */}
        <Card className="gradient-card">
          <div className="p-6 border-b border-gray-100/50">
            <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Storage Overview</h3>
          </div>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Layers className="text-primary" />
                  <span className="font-medium text-gray-900">Racks</span>
                </div>
                <span className="text-2xl font-bold text-gray-900">{(stats as any)?.activeRacks || 0}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-success rounded flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded"></div>
                  </div>
                  <span className="font-medium text-gray-900">Total Capacity</span>
                </div>
                <span className="text-2xl font-bold text-gray-900">{(stats as any)?.totalCapacity || 0}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-warning rounded flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded"></div>
                  </div>
                  <span className="font-medium text-gray-900">Used Space</span>
                </div>
                <span className="text-2xl font-bold text-gray-900">{(stats as any)?.usedCapacity || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
