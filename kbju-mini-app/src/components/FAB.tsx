import React from 'react';

interface FABProps {
  onClick: () => void;
  icon?: string;
}

export const FAB: React.FC<FABProps> = ({ onClick, icon = '📷' }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-28 right-6 w-16 h-16 bg-green-500 rounded-full shadow-lg flex items-center justify-center text-2xl active:scale-95 transition-transform z-40 border-4 border-white"
    >
      {icon}
    </button>
  );
};
