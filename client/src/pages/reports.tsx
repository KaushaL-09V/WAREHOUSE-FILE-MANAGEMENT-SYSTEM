import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { BarChart3, TrendingUp, Activity, FileText } from "lucide-react";

export default function Reports() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: racks, isLoading: racksLoading } = useQuery({
    queryKey: ["/api/racks"],
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ["/api/activity", { limit: 20 }],
  });

  if (statsLoading || racksLoading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="shadow-sm border border-gray-100">
              <CardContent className="p-6">
                <Skeleton className="h-40 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const getActivityStats = () => {
    if (!recentActivity) return { registered: 0, checkedOut: 0, checkedIn: 0 };
    
    const stats = recentActivity.reduce((acc: any, activity: any) => {
      acc[activity.action] = (acc[activity.action] || 0) + 1;
      return acc;
    }, {});

    return {
      registered: stats.registered || 0,
      checkedOut: stats.checked_out || 0,
      checkedIn: stats.checked_in || 0,
    };
  };

  const activityStats = getActivityStats();

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Storage Reports</h2>
        <p className="text-secondary">Analytics and insights for your warehouse</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Storage Utilization Chart */}
        <Card className="shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-gray-900">Storage Utilization by Rack</h3>
            </div>
          </div>
          <CardContent className="p-6">
            {racks && racks.length > 0 ? (
              <div className="space-y-4">
                {racks.map((rack: any) => (
                  <div key={rack.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">{rack.name}</span>
                      <span className="text-sm font-medium text-gray-900">{rack.utilization}%</span>
                    </div>
                    <Progress 
                      value={rack.utilization} 
                      className="h-2"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{rack.fileCount} files</span>
                      <span>{rack.shelfCount} shelves</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500">No racks to display</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* File Activity */}
        <Card className="shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-gray-900">File Activity (Recent)</h3>
            </div>
          </div>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="text-sm text-secondary">Files Registered</span>
                </div>
                <span className="text-2xl font-bold text-blue-600">{activityStats.registered}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 rounded-full">
                    <TrendingUp className="h-4 w-4 text-orange-600" />
                  </div>
                  <span className="text-sm text-secondary">Files Checked Out</span>
                </div>
                <span className="text-2xl font-bold text-orange-600">{activityStats.checkedOut}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-full">
                    <Activity className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-sm text-secondary">Files Returned</span>
                </div>
                <span className="text-2xl font-bold text-green-600">{activityStats.checkedIn}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Storage Overview */}
        <Card className="shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Storage Overview</h3>
          </div>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats?.totalFiles || 0}</div>
                <div className="text-sm text-blue-800">Total Files</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats?.activeRacks || 0}</div>
                <div className="text-sm text-green-800">Active Racks</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{stats?.utilization || 0}%</div>
                <div className="text-sm text-orange-800">Utilization</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{stats?.recentScans || 0}</div>
                <div className="text-sm text-purple-800">Recent Scans</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity Timeline */}
        <Card className="shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity Timeline</h3>
          </div>
          <CardContent className="p-6">
            {activityLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentActivity && recentActivity.length > 0 ? (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {recentActivity.slice(0, 10).map((activity: any) => (
                  <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 w-16">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {activity.action.replace('_', ' ').toUpperCase()}
                      </div>
                      <div className="text-xs text-gray-600">
                        {activity.fileName} ({activity.fileBarcode})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500">No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
