import React, { useState } from 'react';

export interface MasterMarkupData {
  scope: 'PLATFORM' | 'B2C' | '';
  serviceType: string;
  region: string;
  percentageMarkup: number;
  fixedMarkup: number;
  enabled: boolean;
}

interface MasterMarkupCardProps {
  title: string;
  icon: React.ReactNode;
  data: MasterMarkupData;
  onChange: (data: MasterMarkupData) => void;
  showErrors?: boolean;
}

type MarkupType = 'percentage' | 'fixed';

const MasterMarkupCard: React.FC<MasterMarkupCardProps> = ({
  title,
  icon,
  data,
  onChange,
  showErrors = false,
}) => {
  const SERVICE_OPTIONS: readonly string[] = [
    'EVENT_MANAGEMENT',
    'TOUR_PACKAGES',
    'YACHT_CHARTER',
    'FLIGHTS',
    'TRANSFERS',
    'HOTELS',
    'CABS',
    'VISA_SERVICES',
    'CHARTER_SERVICES',
    'GROUP_BOOKINGS',
  ];

  const getInitialMarkupType = (): MarkupType => {
    if (data.percentageMarkup && data.percentageMarkup > 0) return 'percentage';
    if (data.fixedMarkup && data.fixedMarkup > 0) return 'fixed';
    return 'percentage';
  };

  const [markupType, setMarkupType] = useState<MarkupType>(getInitialMarkupType);
  const [touched, setTouched] = useState({
    scope: false,
    serviceType: false,
    region: false,
    markupValue: false,
  });

  const isScopeValid = (): boolean => {
    return !!data.scope;
  };

  const isServiceTypeValid = (): boolean => {
    return !!data.serviceType && data.serviceType.trim() !== '';
  };

  const isMarkupValueValid = (): boolean => {
    if (markupType === 'percentage') {
      return data.percentageMarkup >= 0 && data.percentageMarkup <= 100;
    } else {
      return data.fixedMarkup >= 0;
    }
  };

  const getScopeError = (): string => {
    if ((showErrors || touched.scope) && !isScopeValid()) {
      return 'Please select a markup scope';
    }
    return '';
  };

  const getServiceError = (): string => {
    if ((showErrors || touched.serviceType) && !isServiceTypeValid()) {
      return 'Please select a service type';
    }
    return '';
  };

  const getMarkupValueError = (): string => {
    if ((showErrors || touched.markupValue) && !isMarkupValueValid()) {
      if (markupType === 'percentage') {
        return 'Please enter a percentage markup between 0 and 100';
      } else {
        return 'Please enter a fixed markup greater than or equal to 0';
      }
    }
    return '';
  };

  const handleScopeChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    onChange({ ...data, scope: e.target.value as 'PLATFORM' | 'B2C' | '' });
    setTouched((prev) => ({ ...prev, scope: true }));
  };

  const handleMarkupTypeChange = (type: MarkupType): void => {
    setMarkupType(type);
    if (type === 'percentage') {
      onChange({ ...data, percentageMarkup: data.percentageMarkup || 0, fixedMarkup: 0 });
    } else {
      onChange({ ...data, fixedMarkup: data.fixedMarkup || 0, percentageMarkup: 0 });
    }
    setTouched((prev) => ({ ...prev, markupValue: true }));
  };

  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    onChange({ ...data, serviceType: e.target.value });
    setTouched((prev) => ({ ...prev, serviceType: true }));
  };

  const handlePercentageChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = Number(e.target.value) || 0;
    onChange({ ...data, percentageMarkup: Math.min(value, 100) });
    setTouched((prev) => ({ ...prev, markupValue: true }));
  };

  const handleFixedChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    onChange({ ...data, fixedMarkup: Number(e.target.value) || 0 });
    setTouched((prev) => ({ ...prev, markupValue: true }));
  };

  const formatServiceName = (service: string): string => {
    return service.replace(/_/g, ' ');
  };

  const scopeError = getScopeError();
  const serviceError = getServiceError();
  const markupValueError = getMarkupValueError();

  return (
    <div
      className={`border rounded-xl p-6 transition-colors ${
        scopeError || serviceError || markupValueError
          ? 'border-red-300 bg-red-50'
          : 'border-gray-200 hover:border-red-200'
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {icon}
          <h3 className="font-semibold text-lg">{title}</h3>
        </div>
        
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 font-medium cursor-pointer" htmlFor={`enabled-${title.replace(/\s+/g, '-')}`}>Enabled:</label>
          <input 
            id={`enabled-${title.replace(/\s+/g, '-')}`}
            type="checkbox" 
            checked={data.enabled} 
            onChange={(e) => onChange({...data, enabled: e.target.checked})}
            className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500 cursor-pointer"
          />
        </div>
      </div>

      <div className="space-y-6">
        {/* Scope Dropdown */}
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Markup Scope <span className="text-red-500">*</span>
          </label>
          <select
            value={data.scope || ''}
            onChange={handleScopeChange}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 bg-white ${
              scopeError
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-red-500 focus:ring-red-500'
            }`}
          >
            <option value="">Select Scope</option>
            <option value="PLATFORM">B2B (Platform)</option>
            <option value="B2C">B2C</option>
          </select>
          {scopeError && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <span>⚠️</span> {scopeError}
            </p>
          )}
        </div>

        {/* Service Type Dropdown */}
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Service <span className="text-red-500">*</span>
          </label>
          <select
            value={data.serviceType || ''}
            onChange={handleServiceChange}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 bg-white ${
              serviceError
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-red-500 focus:ring-red-500'
            }`}
          >
            <option value="">Select Service</option>
            {SERVICE_OPTIONS.map((service) => (
              <option key={service} value={service}>
                {formatServiceName(service)}
              </option>
            ))}
          </select>
          {serviceError && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <span>⚠️</span> {serviceError}
            </p>
          )}
        </div>

        {/* Region Dropdown */}
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Region <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <select
            value={data.region || 'ALL'}
            onChange={(e) => {
              onChange({ ...data, region: e.target.value });
              setTouched((prev) => ({ ...prev, region: true }));
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-white"
          >
            <option value="ALL">All Regions (Default)</option>
            <option value="DOMESTIC">Domestic</option>
            <option value="INTERNATIONAL">International</option>
          </select>
        </div>

        {/* Markup Type Dropdown */}
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Markup Type <span className="text-red-500">*</span>
          </label>
          <select
            value={markupType}
            onChange={(e) => handleMarkupTypeChange(e.target.value as MarkupType)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-white"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (₹)</option>
          </select>
        </div>

        {/* Conditional Field: Percentage or Fixed */}
        {markupType === 'percentage' ? (
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Percentage Markup (%) <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center">
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={data.percentageMarkup || 0}
                onChange={handlePercentageChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 ${
                  markupValueError
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:border-red-500 focus:ring-red-500'
                }`}
              />
              <span className="ml-3 text-gray-500 font-medium">%</span>
            </div>
            {markupValueError && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠️</span> {markupValueError}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-1">Applied on selected base</p>
          </div>
        ) : (
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Fixed Markup (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="1"
              value={data.fixedMarkup || 0}
              onChange={handleFixedChange}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 ${
                markupValueError
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:border-red-500 focus:ring-red-500'
              }`}
            />
            {markupValueError && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <span>⚠️</span> {markupValueError}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-1">Added per booking</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MasterMarkupCard;
