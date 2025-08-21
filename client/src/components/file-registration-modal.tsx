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

  const registerFileMutation = useMutation({
    mutationFn: async () => {
      if (!fileName || !selectedBoxId || !generatedBarcode) {
        throw new Error("Please fill in all required fields");
      }

      return await apiRequest("POST", "/api/files", {
        name: fileName,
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
      const rack = racks?.find((r: any) => r.id === selectedRackId);
      const shelf = shelves?.find((s: any) => s.id === selectedShelfId);
      const box = boxes?.find((b: any) => b.id === selectedBoxId);
      
      if (rack && shelf && box) {
        const barcode = `${rack.barcode}S${shelf.position}B${box.position}`;
        setGeneratedBarcode(barcode);
      }
    } else {
      setGeneratedBarcode("");
    }
  }, [selectedRackId, selectedShelfId, selectedBoxId, racks, shelves, boxes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerFileMutation.mutate();
  };

  const handleClose = () => {
    setFileName("");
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
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="fileName" className="block text-sm font-medium text-gray-700 mb-2">
              File Name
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
          
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">Rack</Label>
              <Select value={selectedRackId} onValueChange={setSelectedRackId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {racks?.map((rack: any) => (
                    <SelectItem key={rack.id} value={rack.id}>
                      {rack.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">Shelf</Label>
              <Select 
                value={selectedShelfId} 
                onValueChange={setSelectedShelfId}
                disabled={!selectedRackId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {shelves?.map((shelf: any) => (
                    <SelectItem key={shelf.id} value={shelf.id}>
                      {shelf.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">Box</Label>
              <Select 
                value={selectedBoxId} 
                onValueChange={setSelectedBoxId}
                disabled={!selectedShelfId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {boxes?.map((box: any) => (
                    <SelectItem key={box.id} value={box.id}>
                      {box.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
