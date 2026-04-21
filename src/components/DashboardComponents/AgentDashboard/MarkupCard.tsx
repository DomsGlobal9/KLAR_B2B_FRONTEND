import React from 'react';

interface MarkupCardProps {
  title: string;
  icon: React.ReactNode;
  data: any;
  onChange: (data: any) => void;
}

const MarkupCard: React.FC<MarkupCardProps> = ({ title, icon, data, onChange }) => {
  return (
    <div className="border border-gray-200 rounded-xl p-6 hover:border-red-200 transition-colors">
      <div className="flex items-center gap-3 mb-6">
        {icon}
        <h3 className="font-semibold text-lg">{title}</h3>
      </div>

      <div className="space-y-6">
        {/* Percentage Markup */}
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">Percentage Markup (%)</label>
          <div className="flex items-center">
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={data.percentageMarkup || 0}
              onChange={(e) => onChange({ ...data, percentageMarkup: Number(e.target.value) || 0 })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
            <span className="ml-3 text-gray-500 font-medium">%</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Applied on selected base</p>
        </div>

        {/* Fixed Markup */}
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">Fixed Markup (₹)</label>
          <input
            type="number"
            min="0"
            step="1"
            value={data.fixedMarkup || 0}
            onChange={(e) => onChange({ ...data, fixedMarkup: Number(e.target.value) || 0 })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
          />
          <p className="text-xs text-gray-500 mt-1">Added per booking</p>
        </div>

        {/* Applied To */}
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">Applied To</label>
          <select
            value={data.appliedTo || "BASE_FARE"}
            onChange={(e) => onChange({ ...data, appliedTo: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500 bg-white"
          >
            <option value="BASE_FARE">Base Fare</option>
            <option value="TOTAL_FARE">Total Fare (incl. taxes)</option>
            <option value="TAXES_ONLY">Taxes Only</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default MarkupCard;