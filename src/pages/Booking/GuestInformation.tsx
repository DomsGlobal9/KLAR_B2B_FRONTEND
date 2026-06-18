import React from 'react';
import { User, Mail, Phone, Badge } from 'lucide-react';

interface GuestInformationProps {
  guest: {
    name: string;
    email: string;
    phone: string;
    employeeId: string;
  };
}

export default function GuestInformation({ guest }: GuestInformationProps) {
  return (
    <div className="bg-white shadow-lg p-6 mt-4">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Guest Information</h2>
      
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 rounded-full p-2">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Primary Guest</p>
            <p className="text-sm font-semibold text-gray-800">{guest.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-gray-100 rounded-full p-2">
            <Mail className="w-4 h-4 text-gray-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Email</p>
            <p className="text-sm text-gray-800">{guest.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-gray-100 rounded-full p-2">
            <Phone className="w-4 h-4 text-gray-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Phone</p>
            <p className="text-sm text-gray-800">{guest.phone}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-gray-100 rounded-full p-2">
            <Badge className="w-4 h-4 text-gray-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Employee ID</p>
            <p className="text-sm text-gray-800">{guest.employeeId}</p>
          </div>
        </div>
      </div>
    </div>
  );
}