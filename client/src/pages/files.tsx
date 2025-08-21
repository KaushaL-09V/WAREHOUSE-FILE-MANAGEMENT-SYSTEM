import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Filter, FileText, Eye, Download, Upload, Trash2, Search } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import FileRegistrationModal from "@/components/file-registration-modal";
import type { FileWithLocation } from "@shared/schema";

export default function Files() {
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({
    location: "all",
    status: "all",
    search: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: files, isLoading } = useQuery({
    queryKey: ["/api/files"],
  });

  const { data: racks } = useQuery({
    queryKey: ["/api/racks"],
  });

  const checkoutMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiRequest("POST", `/api/files/${fileId}/checkout`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      toast({
        title: "Success",
        description: "File checked out successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to check out file",
        variant: "destructive",
      });
    },
  });

  const checkinMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiRequest("POST", `/api/files/${fileId}/checkin`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      toast({
        title: "Success",
        description: "File checked in successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to check in file",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (fileId: string) => {
      await apiRequest("DELETE", `/api/files/${fileId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      toast({
        title: "Success",
        description: "File deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete file",
        variant: "destructive",
      });
    },
  });

  const handleCheckout = (fileId: string) => {
    checkoutMutation.mutate(fileId);
  };

  const handleCheckin = (fileId: string) => {
    checkinMutation.mutate(fileId);
  };

  const handleDelete = (fileId: string) => {
    if (confirm("Are you sure you want to delete this file?")) {
      deleteMutation.mutate(fileId);
    }
  };

  const clearFilters = () => {
    setFilters({
      location: "all",
      status: "all",
      search: "",
    });
  };

  const filteredFiles = files?.filter((file: FileWithLocation) => {
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      const searchableFields = [
        file.name.toLowerCase(),
        file.barcode.toLowerCase(),
        file.patientName?.toLowerCase() || "",
        file.hospitalName?.toLowerCase() || "",
        file.locationCode?.toLowerCase() || "",
        file.fullLocation.toLowerCase()
      ];
      if (!searchableFields.some(field => field.includes(searchTerm))) {
        return false;
      }
    }
    if (filters.status !== "all" && file.status !== filters.status) {
      return false;
    }
    if (filters.location !== "all" && !file.fullLocation.includes(filters.location)) {
      return false;
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    if (status === "checked_out") {
      return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Checked Out</Badge>;
    }
    return <Badge variant="secondary" className="bg-green-100 text-green-800">Checked In</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">File Management</h2>
          <p className="text-secondary mt-1">Track and manage all stored files</p>
        </div>
        <Button 
          onClick={() => setShowModal(true)}
          className="bg-primary text-white hover:bg-blue-600"
        >
          <Plus className="mr-2 h-4 w-4" />
          Register File
        </Button>
      </div>

      {/* Filters and Search */}
      <Card className="shadow-sm border border-gray-100 mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search files, patients, hospital, or location..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location Filter</label>
              <Select value={filters.location} onValueChange={(value) => setFilters(prev => ({ ...prev, location: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {racks?.map((rack: any) => (
                    <SelectItem key={rack.id} value={rack.name}>{rack.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status Filter</label>
              <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="checked_in">Checked In</SelectItem>
                  <SelectItem value="checked_out">Checked Out</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={clearFilters}
                className="w-full"
              >
                <Filter className="mr-2 h-4 w-4" />
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Files Table */}
      <Card className="shadow-sm border border-gray-100">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-6">
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="px-6 py-4">File Name</TableHead>
                  <TableHead className="px-6 py-4">Patient Info</TableHead>
                  <TableHead className="px-6 py-4">Location Code</TableHead>
                  <TableHead className="px-6 py-4">Full Location</TableHead>
                  <TableHead className="px-6 py-4">Status</TableHead>
                  <TableHead className="px-6 py-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFiles && filteredFiles.length > 0 ? (
                  filteredFiles.map((file: FileWithLocation) => (
                    <TableRow key={file.id} className="hover:bg-gray-50">
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center">
                          <FileText className="text-red-500 mr-3 h-4 w-4" />
                          <div>
                            <span className="text-sm font-medium text-gray-900">{file.name}</span>
                            <div className="text-xs text-gray-500 font-mono">{file.barcode}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">{file.patientName}</div>
                          <div className="text-gray-500">Age: {file.patientAge} • {file.hospitalName}</div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span className="font-mono text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded font-bold">
                          {file.locationCode}
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-secondary">
                        {file.fullLocation}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        {getStatusBadge(file.status)}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <div className="flex space-x-2">
                          {file.status === "checked_in" ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCheckout(file.id)}
                              disabled={checkoutMutation.isPending}
                              className="text-primary hover:text-blue-600"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCheckin(file.id)}
                              disabled={checkinMutation.isPending}
                              className="text-success hover:text-green-600"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(file.id)}
                            disabled={deleteMutation.isPending}
                            className="text-error hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="px-6 py-12 text-center">
                      <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No files found</h3>
                      <p className="text-gray-500 mb-4">
                        {filters.search || filters.location !== "all" || filters.status !== "all" 
                          ? "No files match your current filters." 
                          : "Get started by registering your first file."
                        }
                      </p>
                      {(!filters.search && filters.location === "all" && filters.status === "all") && (
                        <Button onClick={() => setShowModal(true)}>
                          <Plus className="mr-2 h-4 w-4" />
                          Register First File
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>

      <FileRegistrationModal 
        open={showModal} 
        onOpenChange={setShowModal}
      />
    </div>
  );
}
