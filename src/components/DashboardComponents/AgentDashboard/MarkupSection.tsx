import React, { useState, useEffect } from 'react';
import { Plane, Building2, Plus, Trash2 } from 'lucide-react';
import MarkupCard from './MarkupCard';
import { markupService } from '../../../api/markup.api';

interface MarkupData {
  serviceType: string;
  percentageMarkup: number;
  fixedMarkup: number;
  appliedTo: string;
}

const MarkupSection: React.FC = () => {
  const [markups, setMarkups] = useState<MarkupData[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ FETCH DATA
  const fetchMarkups = async () => {
    try {
      setLoading(true);
      const res = await markupService.getMyMarkup();

      let data = res.data || [];

      // fallback defaults
      if (data.length === 0) {
        data = [
          { serviceType: "FLIGHT", percentageMarkup: 5, fixedMarkup: 50, appliedTo: "BASE_FARE" },
          { serviceType: "HOTEL", percentageMarkup: 10, fixedMarkup: 100, appliedTo: "BASE_FARE" }
        ];
      }

      setMarkups(data);
    } catch (err) {
      console.error(err);
      setMarkups([
        { serviceType: "FLIGHT", percentageMarkup: 5, fixedMarkup: 50, appliedTo: "BASE_FARE" },
        { serviceType: "HOTEL", percentageMarkup: 10, fixedMarkup: 100, appliedTo: "BASE_FARE" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkups();
  }, []);

  // ✅ UPDATE STATE
  const handleMarkupChange = (updatedMarkup: MarkupData) => {
    setMarkups(prev =>
      prev.map(m =>
        m.serviceType === updatedMarkup.serviceType ? updatedMarkup : m
      )
    );
  };

  // ✅ ADD NEW
  const addNewMarkup = () => {
    const newMarkup: MarkupData = {
      serviceType: `SERVICE_${Date.now()}`.slice(0, 15),
      percentageMarkup: 0,
      fixedMarkup: 0,
      appliedTo: "BASE_FARE"
    };
    setMarkups(prev => [...prev, newMarkup]);
  };

  // ✅ DELETE
  const removeMarkup = async (serviceType: string) => {
    if (!confirm(`Delete markup for ${serviceType}?`)) return;

    try {
      await markupService.deleteMarkup(serviceType);
      setMarkups(prev => prev.filter(m => m.serviceType !== serviceType));
    } catch (err) {
      console.error(err);
      alert("Failed to delete markup");
    }
  };

  // ✅ SAVE (BULK)
  const saveAllMarkups = async () => {
    setSaving(true);
    try {
      await markupService.bulkUpdate({ markups });
      alert("✅ Markups saved successfully!");
      fetchMarkups();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to save markups");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="bg-white rounded-2xl shadow p-8 text-center">Loading markups...</div>;
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Additional Markup Configuration</h2>
        <button
          onClick={addNewMarkup}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add Service Markup
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {markups.map((markup) => (
          <div key={markup.serviceType} className="relative group">
            <MarkupCard
              title={`${markup.serviceType} Markup`}
              icon={
                markup.serviceType === "FLIGHT" ? (
                  <Plane className="w-5 h-5 text-blue-600" />
                ) : markup.serviceType === "HOTEL" ? (
                  <Building2 className="w-5 h-5 text-purple-600" />
                ) : (
                  <div className="w-5 h-5 bg-gray-400 rounded" />
                )
              }
              data={markup}
              onChange={handleMarkupChange}
            />

            <button
              onClick={() => removeMarkup(markup.serviceType)}
              className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>

      {markups.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          No markups configured yet. Click "Add Service Markup".
        </p>
      )}

      <div className="flex justify-end gap-4 mt-10">
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Reset Page
        </button>
        <button
          onClick={saveAllMarkups}
          disabled={saving || markups.length === 0}
          className="px-8 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-60"
        >
          {saving ? "Saving All Changes..." : "Save All Markups"}
        </button>
      </div>
    </div>
  );
};

export default MarkupSection;