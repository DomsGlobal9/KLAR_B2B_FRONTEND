import React, { useState, useEffect } from 'react';
import {
  Edit2,
  Trash2,
  Plus,
  X,
  Save,
  ShieldCheck,
  Building2
} from 'lucide-react';
import MasterMarkupCard, { MasterMarkupData } from './MasterMarkupCard';
import MasterDisplayCard from './MasterDisplayCard';
import {
  getMarkupConfig,
  upsertMarkupConfig,
  deleteMarkupConfig,
  UpsertMarkupConfigPayload,
} from '@/api/markup.api';

const MasterMarkupSection: React.FC = () => {
  const [markups, setMarkups] = useState<MasterMarkupData[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showValidationErrors, setShowValidationErrors] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editMarkups, setEditMarkups] = useState<MasterMarkupData[]>([]);

  /**
   * Fetch existing master markups when component mounts
   */
  const fetchMarkups = async () => {
    try {
      setLoading(true);
      const response = await getMarkupConfig();

      if (response.data.success && response.data.data) {
        const markupData = response.data.data;
        // API returns an array of objects: { scope, serviceType, type, value, enabled }
        const transformedMarkups: MasterMarkupData[] = markupData.map((item: any) => ({
          scope: item.scope as 'PLATFORM' | 'B2C',
          serviceType: item.serviceType,
          region: item.region || 'ALL',
          percentageMarkup: item.type === 'PERCENTAGE' ? item.value : 0,
          fixedMarkup: item.type === 'FIXED' ? item.value : 0,
          enabled: item.enabled,
        }));

        setMarkups(transformedMarkups);
      } else {
        setMarkups([]);
      }
    } catch (err) {
      console.error('Error fetching master markups:', err);
      setMarkups([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkups();
  }, []);

  const handleEditMode = () => {
    // Copy current markups to edit state
    setEditMarkups([...markups]);
    setIsEditing(true);
    setShowValidationErrors(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditMarkups([]);
    setShowValidationErrors(false);
  };

  const handleEditMarkupChange = (index: number, updatedMarkup: MasterMarkupData) => {
    setEditMarkups((prev) => {
      const updated = [...prev];
      updated[index] = updatedMarkup;
      return updated;
    });
  };

  const addNewMarkup = (): void => {
    setEditMarkups((prev) => [
      ...prev,
      {
        scope: '',
        serviceType: '',
        region: 'ALL',
        percentageMarkup: 0,
        fixedMarkup: 0,
        enabled: true,
      },
    ]);
    setShowValidationErrors(false);
  };

  const removeMarkup = (index: number) => {
    setEditMarkups((prev) => prev.filter((_, i) => i !== index));
  };

  const validateMarkups = (markupsToValidate: MasterMarkupData[]): boolean => {
    for (const markup of markupsToValidate) {
      if (!markup.scope || !markup.serviceType) {
        return false;
      }
      if (markup.percentageMarkup === 0 && markup.fixedMarkup === 0) {
        return false;
      }
      if (
        markup.percentageMarkup > 0 &&
        (markup.percentageMarkup < 0 || markup.percentageMarkup > 100)
      ) {
        return false;
      }
      if (markup.fixedMarkup < 0) {
        return false;
      }
    }
    return true;
  };

  const saveAllMarkups = async (): Promise<void> => {
    if (!validateMarkups(editMarkups)) {
      setShowValidationErrors(true);
      alert('Please fill in all required fields correctly (Scope, Service Type, and Markup value)');
      return;
    }

    setSaving(true);

    try {
      // Find deleted markups
      const deletedMarkups = markups.filter(
        (m) =>
          !editMarkups.some(
            (em) => em.scope === m.scope && em.serviceType === m.serviceType && em.region === m.region
          )
      );

      // Save sequentially
      for (const markup of editMarkups) {
        const payload: UpsertMarkupConfigPayload = {
          scope: markup.scope as 'PLATFORM' | 'B2C',
          serviceType: markup.serviceType,
          region: markup.region || 'ALL',
          type: markup.percentageMarkup > 0 ? 'PERCENTAGE' : 'FIXED',
          value: markup.percentageMarkup > 0 ? markup.percentageMarkup : markup.fixedMarkup,
          enabled: markup.enabled,
        };

        const response = await upsertMarkupConfig(payload);
        if (!response.data.success) {
          throw new Error('Failed to save markup');
        }
      }

      // Delete sequentially
      for (const markup of deletedMarkups) {
        if (markup.scope && markup.serviceType) {
           await deleteMarkupConfig(markup.scope, markup.serviceType, markup.region);
        }
      }

      alert('✅ Master markup configuration saved successfully!');
      await fetchMarkups();
      setShowValidationErrors(false);
      setIsEditing(false);
      setEditMarkups([]);
    } catch (err: any) {
      console.error('❌ Error saving master markups:', err);
      if (err.response) {
        const errorMessage = err.response.data?.message || 'Server error occurred';
        alert(`❌ Failed to save markups: ${errorMessage}`);
      } else {
        alert(`❌ Error: ${err.message || 'Failed to save markups'}`);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow p-8 text-center">
        <div className="flex justify-center items-center space-x-2">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
          <span className="text-gray-600">Loading master markups...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 border-2 border-indigo-100">
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-900">Additional Markup Configuration — KLAR Master</h2>
          </div>
          <p className="text-sm text-gray-500 mt-1">Platform-wide pricing for Hotels. Visible to KLAR master logins only.</p>
        </div>

        {!isEditing ? (
          <button
            onClick={handleEditMode}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            <Edit2 className="w-4 h-4" />
            Edit Markups
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCancelEdit}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button
              onClick={saveAllMarkups}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save All Markups
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* View Mode - Display Cards */}
      {!isEditing && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {markups.map((markup, index) => (
              <MasterDisplayCard
                key={`${markup.scope}-${markup.serviceType}-${index}`}
                scope={markup.scope}
                serviceType={markup.serviceType}
                percentageMarkup={markup.percentageMarkup}
                fixedMarkup={markup.fixedMarkup}
                enabled={markup.enabled}
                region={markup.region}
              />
            ))}
          </div>

          {markups.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              No master markups configured yet. Click "Edit Markups" to add your first markup configuration.
            </div>
          )}

          {/* Refresh button in view mode */}
          <div className="flex justify-end gap-4 mt-10">
            <button
              onClick={fetchMarkups}
              disabled={saving}
              className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Refresh
            </button>
          </div>
        </>
      )}

      {/* Edit Mode - Edit Forms */}
      {isEditing && (
        <>
          <div className="mb-4 flex justify-end">
            <button
              onClick={addNewMarkup}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Master Markup
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {editMarkups.map((markup, index) => (
              <div key={index} className="relative group">
                <MasterMarkupCard
                  title={`${markup.scope === 'PLATFORM' ? 'B2B' : markup.scope || 'New'} ${markup.serviceType || 'Service'} Master Markup`}
                  icon={null}
                  data={markup}
                  onChange={(updated: MasterMarkupData) => handleEditMarkupChange(index, updated)}
                  showErrors={showValidationErrors}
                />
                <button
                  onClick={() => removeMarkup(index)}
                  type="button"
                  disabled={saving}
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 focus:opacity-100 disabled:opacity-50"
                  aria-label="Remove markup"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {editMarkups.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              No master markups configured. Click "Add Master Markup" to get started.
            </div>
          )}

          <div className="flex justify-end gap-4 mt-10">
            <button
              onClick={fetchMarkups}
              disabled={saving}
              className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Refresh
            </button>
          </div>
        </>
      )}
      
      <div className="mt-5 flex items-start gap-2 text-xs text-gray-500">
        <Building2 className="w-4 h-4 mt-0.5 shrink-0" />
        <p>
          Changes apply within about a minute as the search and booking services refresh their
          config. Avoid editing during peak hours: a change mid-session can push an in-flight
          search past the booking price tolerance and surface to the agent as a price change.
        </p>
      </div>
    </div>
  );
};

export default MasterMarkupSection;
