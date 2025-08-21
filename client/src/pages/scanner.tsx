import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { QrCode, Search, Camera, Download, MapPin, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { FileWithLocation } from "@shared/schema";

export default function Scanner() {
  const [searchBarcode, setSearchBarcode] = useState("");
  const [scannedFile, setScannedFile] = useState<FileWithLocation | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const { toast } = useToast();

  const handleSearch = async () => {
    if (!searchBarcode.trim()) {
      toast({
        title: "Error",
        description: "Please enter a barcode to search",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(`/api/files/barcode/${searchBarcode.trim()}`, {
        credentials: "include",
      });
      
      if (response.ok) {
        const file = await response.json();
        setScannedFile(file);
        toast({
          title: "File Found",
          description: `Located file: ${file.name}`,
        });
      } else if (response.status === 404) {
        setScannedFile(null);
        toast({
          title: "File Not Found",
          description: "No file found with this barcode",
          variant: "destructive",
        });
      } else {
        throw new Error("Search failed");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to search for file",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleStartCamera = () => {
    toast({
      title: "Camera Scanner",
      description: "Camera barcode scanning would be implemented here using a library like ZXing or QuaggaJS",
    });
  };

  const handleCheckoutFile = async () => {
    if (!scannedFile) return;

    try {
      const response = await fetch(`/api/files/${scannedFile.id}/checkout`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "File checked out successfully",
        });
        // Refresh the file data
        handleSearch();
      } else {
        throw new Error("Checkout failed");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to check out file",
        variant: "destructive",
      });
    }
  };

  const handleViewLocation = () => {
    if (!scannedFile) return;
    
    toast({
      title: "Location Details",
      description: `File is located at: ${scannedFile.fullLocation}`,
    });
  };

  const getStatusBadge = (status: string) => {
    if (status === "checked_out") {
      return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Checked Out</Badge>;
    }
    return <Badge variant="secondary" className="bg-green-100 text-green-800">Available</Badge>;
  };

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Barcode Scanner</h2>
          <p className="text-secondary">Scan or enter barcode to locate files</p>
        </div>

        {/* Scanner Interface */}
        <Card className="shadow-sm border border-gray-100 mb-6">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-32 h-32 bg-gray-100 rounded-full mb-4">
                <QrCode className="text-4xl text-gray-400" size={64} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Scan</h3>
              <p className="text-secondary">Point camera at barcode or enter manually below</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Enter Barcode Manually</label>
                <div className="flex space-x-2">
                  <Input
                    type="text"
                    placeholder="R1S2B3"
                    value={searchBarcode}
                    onChange={(e) => setSearchBarcode(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="flex-1 font-mono"
                  />
                  <Button 
                    onClick={handleSearch}
                    disabled={isSearching}
                    className="bg-primary text-white hover:bg-blue-600"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="text-center">
                <Button 
                  variant="outline" 
                  onClick={handleStartCamera}
                  className="bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  <Camera className="mr-2 h-4 w-4" />
                  Start Camera Scanner
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scan Results */}
        {scannedFile && (
          <Card className="shadow-sm border border-gray-100">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Scan Result</h3>
              
              <div className="border border-gray-200 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <FileText className="text-red-500 text-xl" />
                    <div>
                      <h4 className="font-semibold text-gray-900">{scannedFile.name}</h4>
                      <p className="text-sm text-secondary">Barcode: {scannedFile.barcode}</p>
                    </div>
                  </div>
                  {getStatusBadge(scannedFile.status)}
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                  <div>
                    <span className="text-secondary">Rack:</span>
                    <p className="font-medium">{scannedFile.rackName}</p>
                  </div>
                  <div>
                    <span className="text-secondary">Shelf:</span>
                    <p className="font-medium">{scannedFile.shelfName}</p>
                  </div>
                  <div>
                    <span className="text-secondary">Box:</span>
                    <p className="font-medium">{scannedFile.boxName}</p>
                  </div>
                </div>

                {scannedFile.status === "checked_out" && scannedFile.checkedOutBy && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-orange-800">
                      <strong>Checked out by:</strong> {scannedFile.checkedOutBy}
                    </p>
                    {scannedFile.checkedOutAt && (
                      <p className="text-sm text-orange-700">
                        <strong>Checked out at:</strong> {new Date(scannedFile.checkedOutAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
              </div>
              
              <div className="flex space-x-3">
                {scannedFile.status === "checked_in" ? (
                  <Button 
                    onClick={handleCheckoutFile}
                    className="flex-1 bg-primary text-white hover:bg-blue-600"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Check Out File
                  </Button>
                ) : (
                  <Button 
                    disabled
                    className="flex-1 bg-gray-300 text-gray-500 cursor-not-allowed"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Already Checked Out
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  onClick={handleViewLocation}
                  className="flex-1 bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  <MapPin className="mr-2 h-4 w-4" />
                  View Location
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Text */}
        {!scannedFile && (
          <Card className="shadow-sm border border-gray-100 mt-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">How to Use</h3>
              <div className="space-y-2 text-sm text-secondary">
                <p>• Enter a barcode manually in the format: R1S2B3 (Rack-Shelf-Box)</p>
                <p>• Use the camera scanner to scan physical barcodes (when available)</p>
                <p>• Search results will show file location and checkout status</p>
                <p>• You can check out available files directly from the scanner</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
