// components/TicketActions.tsx
import React from 'react';

interface TicketActionsProps {
  onDownloadPDF?: () => void;
  onEmailTicket?: () => void;
  onShare?: () => void;
  onAddToCalendar?: () => void;
}

const TicketActions: React.FC<TicketActionsProps> = ({
  onDownloadPDF,
  onEmailTicket,
  onShare,
  onAddToCalendar,
}) => {
  const actions = [
    {
      id: 'download',
      label: 'DOWNLOAD PDF',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
      ),
      onClick: onDownloadPDF,
    },
    {
      id: 'email',
      label: 'EMAIL TICKET',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
      onClick: onEmailTicket,
    },
    {
      id: 'share',
      label: 'SHARE',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
          />
        </svg>
      ),
      onClick: onShare,
    },
    {
      id: 'calendar',
      label: 'ADD TO CALENDAR',
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      onClick: onAddToCalendar,
    },
  ];

  return (
    <div className="block md:hidden lg:hidden rounded-xl p-4 mb-4">
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={action.onClick}
            className="flex items-center justify-center gap-2 py-3 px-2 rounded-lg border border-[#93C5FD] transition-all duration-200 hover:scale-[1.02] w-full h-14"
            style={{ background: '#DBEAFE' }}
          >
            <span className="text-blue-600 flex-shrink-0">{action.icon}</span>
            <span className="text-xs font-semibold text-gray-700 text-center leading-tight">
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TicketActions;
