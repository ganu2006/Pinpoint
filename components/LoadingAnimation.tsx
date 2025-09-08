
import React, { useState, useEffect } from 'react';
import { IconLogo } from './Icon';

interface ProgressLoaderProps {
    count: number;
}

const ProgressLoader: React.FC<ProgressLoaderProps> = ({ count }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 99) {
          clearInterval(interval);
          return 99;
        }
        const increment = Math.random() * 5;
        return Math.min(prev + increment, 99);
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const statusText = `Creating ${count} thumbnail format${count > 1 ? 's' : ''}...`;

  return (
    <div className="w-full h-full ui-container rounded-xl flex flex-col justify-between p-4">
      {/* Top bar with moving gradient */}
      <div className="relative h-1 w-full bg-gray-700/50 rounded-full overflow-hidden">
        <div className="absolute top-0 left-0 h-full w-full bg-[var(--accent-color)] progress-bar-fill" />
      </div>

      {/* Center percentage */}
      <div className="flex-grow flex items-center justify-center">
        <p className="text-8xl font-light text-gray-400/80 tabular-nums">
          {Math.round(progress)}
          <span className="text-7xl">%</span>
        </p>
      </div>

      {/* Bottom status */}
      <div className="flex items-center space-x-2 text-sm text-gray-400">
        <IconLogo className="w-5 h-5 text-[var(--accent-color)] animate-pulse" />
        <span>{statusText}</span>
      </div>
    </div>
  );
};

export default ProgressLoader;
