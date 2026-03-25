import React from 'react';
import { Segment } from '../../types/types.commonSearchbar';

export interface ModifySearchValues {
  tripType: 'oneway' | 'return' | 'multicity';
  from: string;
  to: string;
  departureDate: string;
  returnDate: string;
  paxInfo: {
    ADULT: number;
    CHILD: number;
    INFANT: number;
  };
  cabinClass: string;
  segments: Segment[];
}

interface ModifySearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialValues: ModifySearchValues;
  onSearch: (values: ModifySearchValues) => void;
}

const ModifySearchModal: React.FC<ModifySearchModalProps> = ({ 
  isOpen, 
  onClose, 
  initialValues, 
  onSearch 
}) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg w-full max-w-2xl relative">
        <button 
          className="absolute top-4 right-4 text-gray-500 hover:text-black" 
          onClick={onClose}
        >
          Close
        </button>
        <h2 className="text-xl font-semibold mb-4">Modify Search</h2>
        <div className="mb-4 text-sm text-gray-600">
           <p>This modal is currently under construction. Please use the main search bar to modify.</p>
        </div>
        <div className="flex justify-end mt-6">
          <button 
           className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-medium disabled:opacity-50"
           onClick={() => onSearch(initialValues)}
          >
             Search
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModifySearchModal;
