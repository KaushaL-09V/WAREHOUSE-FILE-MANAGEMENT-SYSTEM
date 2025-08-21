import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Warehouse } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
              <Warehouse className="text-white text-2xl" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">WarehouseTrack</h1>
            <p className="text-secondary">File Management System</p>
          </div>
          
          <div className="space-y-6">
            <Button 
              onClick={handleLogin}
              className="w-full bg-primary text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-600 focus:ring-4 focus:ring-blue-200 transition-all duration-200"
            >
              <i className="fas fa-sign-in-alt mr-2"></i>
              Login with Replit
            </Button>
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Secure file tracking with barcode management
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
