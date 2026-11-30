import React from 'react';

export const Tabs = ({
  tabs,
  activeTab,
  onChange,
  variant = 'pill'
}) => {
  if (variant === 'pill') {
    return (
      <div className="inline-flex items-center p-1.5 bg-[#EDE7DD]/60 rounded-2xl border border-[#EDE7DD] font-['Montserrat',sans-serif]">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`relative px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 z-10 ${
                isActive
                  ? 'bg-white text-[#14120F] shadow-sm'
                  : 'text-[#6B6560] hover:text-[#14120F]'
              }`}
            >
              {tab.icon && <span>{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-[#14120F] text-[#FAF7F2]'
                      : 'bg-[#EDE7DD] text-[#6B6560]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex border-b border-[#EDE7DD] gap-6 font-['Montserrat',sans-serif]">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 -mb-[2px] ${
              isActive
                ? 'border-[#D1A743] text-[#14120F]'
                : 'border-transparent text-[#6B6560] hover:text-[#14120F]'
            }`}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-[#D1A743]/20 text-[#14120F]'
                    : 'bg-[#EDE7DD] text-[#6B6560]'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
