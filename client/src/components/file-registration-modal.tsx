import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { QrCode } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface FileRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function FileRegistrationModal({ open, onOpenChange }: FileRegistrationModalProps) {
  const [fileName, setFileName] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [patientAddress, setPatientAddress] = useState("");
  const [selectedRackId, setSelectedRackId] = useState("");
  const [selectedShelfId, setSelectedShelfId] = useState("");
  const [selectedBoxId, setSelectedBoxId] = useState("");
  const [generatedBarcode, setGeneratedBarcode] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: racks } = useQuery({
    queryKey: ["/api/racks"],
    enabled: open,
  });

  const { data: shelves } = useQuery({
    queryKey: ["/api/racks", selectedRackId, "shelves"],
    enabled: !!selectedRackId,
  });

  const { data: boxes } = useQuery({
    queryKey: ["/api/shelves", selectedShelfId, "boxes"],
    enabled: !!selectedShelfId,
  });

  const racksArray = (racks as any[]) || [];
  const shelvesArray = (shelves as any[]) || [];
  const boxesArray = (boxes as any[]) || [];

  const registerFileMutation = useMutation({
    mutationFn: async () => {
      if (!fileName || !patientName || !patientAge || !hospitalName || !patientAddress || !selectedBoxId || !generatedBarcode) {
        throw new Error("Please fill in all required fields");
      }

      return await apiRequest("POST", "/api/files", {
        name: fileName,
        patientName,
        patientAge: parseInt(patientAge),
        hospitalName,
        patientAddress,
        barcode: generatedBarcode,
        boxId: selectedBoxId,
        status: "checked_in",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activity"] });
      
      toast({
        title: "Success",
        description: "File registered successfully",
      });
      
      // Reset form
      setFileName("");
      setPatientName("");
      setPatientAge("");
      setHospitalName("");
      setPatientAddress("");
      setSelectedRackId("");
      setSelectedShelfId("");
      setSelectedBoxId("");
      setGeneratedBarcode("");
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to register file",
        variant: "destructive",
      });
    },
  });

  // Generate barcode when all selections are made
  useEffect(() => {
    if (selectedRackId && selectedShelfId && selectedBoxId) {
      const rack = racksArray.find((r: any) => r.id === selectedRackId);
      const shelf = shelvesArray.find((s: any) => s.id === selectedShelfId);
      const box = boxesArray.find((b: any) => b.id === selectedBoxId);
      
      if (rack && shelf && box) {
        const barcode = `${rack.barcode}S${shelf.position}B${box.position}`;
        setGeneratedBarcode(barcode);
      }
    } else {
      setGeneratedBarcode("");
    }
  }, [selectedRackId, selectedShelfId, selectedBoxId, racksArray, shelvesArray, boxesArray]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerFileMutation.mutate();
  };

  const handleClose = () => {
    setFileName("");
    setPatientName("");
    setPatientAge("");
    setHospitalName("");
    setPatientAddress("");
    setSelectedRackId("");
    setSelectedShelfId("");
    setSelectedBoxId("");
    setGeneratedBarcode("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Register New File</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <Label htmlFor="fileName" className="block text-sm font-medium text-gray-700 mb-2">
              File Name *
            </Label>
            <Input
              id="fileName"
              type="text"
              placeholder="Enter file name"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              required
            />
          </div>
          
          {/* Patient Details Section */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Patient Information</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="patientName" className="block text-sm font-medium text-gray-700 mb-2">
                  Patient Name *
                </Label>
                <Input
                  id="patientName"
                  type="text"
                  placeholder="Enter patient full name"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="patientAge" className="block text-sm font-medium text-gray-700 mb-2">
                  Patient Age *
                </Label>
                <Input
                  id="patientAge"
                  type="number"
                  placeholder="Age"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  min="0"
                  max="150"
                  required
                />
              </div>
            </div>
            
            <div className="mt-3">
              <Label htmlFor="hospitalName" className="block text-sm font-medium text-gray-700 mb-2">
                Hospital Name *
              </Label>
              <Input
                id="hospitalName"
                type="text"
                placeholder="Enter hospital name"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                required
              />
            </div>
            
            <div className="mt-3">
              <Label htmlFor="patientAddress" className="block text-sm font-medium text-gray-700 mb-2">
                Patient Address *
              </Label>
              <Input
                id="patientAddress"
                type="text"
                placeholder="Enter patient address"
                value={patientAddress}
                onChange={(e) => setPatientAddress(e.target.value)}
                required
              />
            </div>
          </div>
          
          {/* Storage Location Section */}
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h3 className="text-lg font-semibold text-green-900 mb-3">Storage Location</h3>
            
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">Rack *</Label>
              <Select value={selectedRackId} onValueChange={setSelectedRackId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {racksArray.map((rack: any) => (
                    <SelectItem key={rack.id} value={rack.id}>
                      {rack.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">Shelf *</Label>
              <Select 
                value={selectedShelfId} 
                onValueChange={setSelectedShelfId}
                disabled={!selectedRackId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {shelvesArray.map((shelf: any) => (
                    <SelectItem key={shelf.id} value={shelf.id}>
                      {shelf.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">Box *</Label>
              <Select 
                value={selectedBoxId} 
                onValueChange={setSelectedBoxId}
                disabled={!selectedShelfId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {boxesArray.map((box: any) => (
                    <SelectItem key={box.id} value={box.id}>
                      {box.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-secondary mb-2">Generated Barcode:</p>
            <div className="flex items-center justify-center p-4 bg-surface rounded border-2 border-dashed border-gray-300">
              <QrCode className="text-3xl text-gray-600 mr-3" />
              <span className="font-mono text-xl font-bold text-gray-900">
                {generatedBarcode || "Select location to generate"}
              </span>
            </div>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline"
              onClick={handleClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={registerFileMutation.isPending || !generatedBarcode}
              className="flex-1 bg-primary text-white hover:bg-blue-600"
            >
              Register File
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
