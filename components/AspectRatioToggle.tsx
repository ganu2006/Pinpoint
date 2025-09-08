import React from 'react';
import { AspectRatioApi } from '../types';
import { IconSixteenNine, IconNineSixteen } from './Icon';

const AspectRatioButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isSelected: boolean;
  onClick: () => void;
}> = ({ label, icon, isSelected, onClick }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center space-x-2 py-3 px-3 text-sm font-semibold rounded-lg transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101418] focus-visible:ring-[var(--accent-color)] ${
      isSelected
        ? 'bg-white/10 text-white ring-2 ring-[var(--accent-color)]'
        : 'bg-transparent text-gray-400 hover:bg-white/5'
    }`}
    aria-pressed={isSelected}
  >
    {icon}
    <span>{label}</span>
  </button>
);


const AspectRatioSelector: React.FC<{
  selectedRatios: AspectRatioApi[];
  onChange: (value: AspectRatioApi[]) => void;
}> = ({ selectedRatios, onChange }) => {

  const handleToggle = (ratio: AspectRatioApi) => {
    const currentIndex = selectedRatios.indexOf(ratio);
    const newRatios = [...selectedRatios];

    if (currentIndex === -1) {
      newRatios.push(ratio);
    } else {
      newRatios.splice(currentIndex, 1);
    }
    onChange(newRatios);
  };

  return (
    <div>
        <h3 className="text-sm font-semibold text-gray-400 mb-2">Format(s)</h3>
        <div className="ui-container p-1 rounded-xl flex items-center space-x-1">
            <AspectRatioButton 
                label="YouTube (16:9)"
                icon={<IconSixteenNine className="w-5 h-5"/>}
                isSelected={selectedRatios.includes('16:9')}
                onClick={() => handleToggle('16:9')}
            />
            <AspectRatioButton 
                label="Vertical (9:16)"
                icon={<IconNineSixteen className="w-5 h-5"/>}
                isSelected={selectedRatios.includes('9:16')}
                onClick={() => handleToggle('9:16')}
            />
        </div>
    </div>
  );
};

export default AspectRatioSelector;
