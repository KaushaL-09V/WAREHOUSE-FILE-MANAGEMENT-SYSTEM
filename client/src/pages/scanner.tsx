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
      title: "📍 Exact Location",
      description: `Rack: ${scannedFile.rackName} → Shelf: ${scannedFile.shelfName} → Box: ${scannedFile.boxName}`,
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
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3">📍 File Location Finder</h2>
          <p className="text-gray-600 text-lg">Find exact file location: which rack, which shelf, which box</p>
        </div>

        {/* Scanner Interface */}
        <Card className="gradient-card mb-6">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-blue-50 to-blue-100 rounded-full mb-4 shadow-inner">
                <QrCode className="text-4xl text-blue-500" size={64} />
              </div>
              <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">Ready to Scan</h3>
              <p className="text-gray-600">Point camera at barcode or enter manually below</p>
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
                    className="modern-button text-white"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="text-center">
                <Button 
                  variant="outline" 
                  onClick={handleStartCamera}
                  className="glass-button text-gray-700 hover:bg-white/50"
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
          <Card className="gradient-card border-2 border-blue-200/50">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">📍 File Location Found</h3>
              
              <div className="glass-panel rounded-lg p-6 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg">
                      <FileText className="text-white text-xl" size={24} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-900">{scannedFile.name}</h4>
                      <p className="text-sm text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded mt-1">
                        Barcode: {scannedFile.barcode}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(scannedFile.status)}
                </div>
                
                {/* Enhanced Location Display */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-4 border border-blue-200">
                  <h5 className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
                    <MapPin className="mr-2 h-4 w-4" />
                    EXACT LOCATION
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100">
                        <div className="text-2xl font-bold text-blue-600">{scannedFile.rackName}</div>
                        <div className="text-xs text-blue-500 font-medium uppercase tracking-wide">Rack</div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100">
                        <div className="text-2xl font-bold text-blue-600">{scannedFile.shelfName}</div>
                        <div className="text-xs text-blue-500 font-medium uppercase tracking-wide">Shelf</div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100">
                        <div className="text-2xl font-bold text-blue-600">{scannedFile.boxName}</div>
                        <div className="text-xs text-blue-500 font-medium uppercase tracking-wide">Box</div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-center">
                    <p className="text-sm font-medium text-blue-700">
                      Full Path: <span className="font-mono bg-white px-2 py-1 rounded border">{scannedFile.rackName} → {scannedFile.shelfName} → {scannedFile.boxName}</span>
                    </p>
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
                    className="flex-1 modern-button text-white"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Check Out File
                  </Button>
                ) : (
                  <Button 
                    disabled
                    className="flex-1 bg-gray-300 text-gray-500 cursor-not-allowed rounded-lg"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Already Checked Out
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  onClick={handleViewLocation}
                  className="flex-1 glass-button text-gray-700 hover:bg-white/50"
                >
                  <MapPin className="mr-2 h-4 w-4" />
                  Show Details
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Text */}
        {!scannedFile && (
          <Card className="gradient-card mt-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">📋 How to Use Barcode Search</h3>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">1</div>
                  <p>Enter a file barcode manually (example: R1S2B3)</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">2</div>
                  <p>Use camera scanner to scan physical barcodes on files</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">3</div>
                  <p>View exact location: which rack, which shelf, which box</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">4</div>
                  <p>Check out files directly from the search results</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
