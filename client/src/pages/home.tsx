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
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-secondary mt-1">Overview of your warehouse file management system</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Total Files</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.totalFiles || 0}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <File className="text-primary text-xl" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Active Racks</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.activeRacks || 0}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <Layers className="text-success text-xl" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Storage Utilization</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.utilization || 0}%</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <PieChart className="text-warning text-xl" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary">Recent Scans</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.recentScans || 0}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <QrCode className="text-purple-600 text-xl" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity and Storage Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <CardContent className="p-6">
            {activityLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentActivity && recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((activity: any) => (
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
        <Card className="shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Storage Overview</h3>
          </div>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Layers className="text-primary" />
                  <span className="font-medium text-gray-900">Racks</span>
                </div>
                <span className="text-2xl font-bold text-gray-900">{stats?.activeRacks || 0}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-success rounded flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded"></div>
                  </div>
                  <span className="font-medium text-gray-900">Total Capacity</span>
                </div>
                <span className="text-2xl font-bold text-gray-900">{stats?.totalCapacity || 0}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-warning rounded flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded"></div>
                  </div>
                  <span className="font-medium text-gray-900">Used Space</span>
                </div>
                <span className="text-2xl font-bold text-gray-900">{stats?.usedCapacity || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
