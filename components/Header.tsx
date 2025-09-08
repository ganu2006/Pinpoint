
import React from 'react';
import { IconLogo } from './Icon';

const Header: React.FC = () => {
  return (
    <header className="p-4 sm:p-6 md:p-8 border-b border-[var(--border-color)]">
      <div className="max-w-7xl mx-auto flex items-center space-x-3">
        <IconLogo className="w-8 h-8"/>
        <h1 className="text-2xl font-bold tracking-wider text-gray-100">Pinpoint</h1>
      </div>
    </header>
  );
};

export default Header;