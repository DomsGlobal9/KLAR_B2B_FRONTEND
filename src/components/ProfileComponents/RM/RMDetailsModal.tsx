import React from 'react';
import { X, Mail, Phone, Calendar, Shield, User, BadgeCheck, Clock, UserCheck } from 'lucide-react';
import { RM } from '@/api/auth.api';

interface RMDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  rm: RM | null;
}

export const RMDetailsModal: React.FC<RMDetailsModalProps> = ({
  isOpen,
  onClose,
  rm,
}) => {
  if (!isOpen || !rm) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return {
          bg: 'bg-green-100',
          text: 'text-green-700',
          icon: <BadgeCheck size={16} />,
          label: 'Active',
        };
      case 'inactive':
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-600',
          icon: <UserCheck size={16} />,
          label: 'Inactive',
        };
      default:
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-700',
          icon: <Clock size={16} />,
          label: 'Pending',
        };
    }
  };

  const getCreatedByName = (createdBy: any) => {
    if (typeof createdBy === 'object' && createdBy !== null) {
      return createdBy.memberName || createdBy.email;
    }
    return createdBy || 'System';
  };

  const statusConfig = getStatusConfig(rm?.status?.toLowerCase() || 'pending');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden">
        {/* Header with gradient */}
        <div className="relative bg-gradient-to-r from-[#FF5A5F] to-[#ff4046] px-6 py-8 text-center">
          <div className="absolute top-4 right-4">
            <button
              onClick={onClose}
              className="p-1.5 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
            >
              <X size={16} className="text-white" />
            </button>
          </div>

          {/* Avatar */}
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
            <span className="text-2xl font-bold text-[#FF5A5F]">
              {(rm?.memberName?.charAt(0) || '?').toUpperCase()}
            </span>
          </div>

          <h3 className="text-xl font-bold text-white">
            {rm?.memberName || 'N/A'}
          </h3>

          <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-medium">
            {statusConfig.icon}
            {statusConfig.label}
          </div>
        </div>

        {/* Details */}
        <div className="p-6 space-y-5">
          {/* ID */}
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Member Name</span>
            <span className="text-sm font-mono text-gray-800">{rm.memberName}</span>
          </div>

          {/* Email */}
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Mail size={16} />
              <span>Email</span>
            </div>
            <span className="text-sm text-gray-800">{rm.email}</span>
          </div>

          {/* Mobile */}
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Phone size={16} />
              <span>Mobile</span>
            </div>
            <span className="text-sm text-gray-800">{rm.mobile}</span>
          </div>

          {/* Role */}
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Shield size={16} />
              <span>Role</span>
            </div>
            <span className="inline-flex px-2 py-0.5 rounded-md bg-red-50 text-red-600 text-xs font-medium">
              {rm.role}
            </span>
          </div>

          {/* Created By */}
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <User size={16} />
              <span>Created By</span>
            </div>
            <span className="text-sm text-gray-800">{getCreatedByName(rm.createdBy)}</span>
          </div>

          {/* Created At */}
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar size={16} />
              <span>Created At</span>
            </div>
            <span className="text-sm text-gray-800">{formatDate(rm.createdAt)}</span>
          </div>

          {/* Updated At */}
          {rm.updatedAt && (
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar size={16} />
                <span>Last Updated</span>
              </div>
              <span className="text-sm text-gray-800">{formatDate(rm.updatedAt)}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 bg-gray-50/30">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};