
import React, { useState, useCallback } from 'react';
import { generateTitles } from '../services/geminiService';
import { IconSparkles } from './Icon';
import type { CreativeBrief } from '../types';

interface TitleGeneratorProps {
  creativeBrief: CreativeBrief;
}

const TitleGenerator: React.FC<TitleGeneratorProps> = ({ creativeBrief }) => {
  const [titles, setTitles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateTitles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const generated = await generateTitles(creativeBrief);
      setTitles(generated);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [creativeBrief]);

  return (
    <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
      <h3 className="font-semibold text-gray-200 mb-3">AI Title Generator</h3>
      <p className="text-sm text-gray-400 mb-4">Generate catchy titles based on your thumbnail concept.</p>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      {titles.length > 0 && (
        <ul className="space-y-2 mb-4">
          {titles.map((title, index) => (
            <li key={index} className="text-sm p-3 bg-gray-900/70 rounded-lg text-gray-300">
              {title}
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={handleGenerateTitles}
        disabled={isLoading}
        className="w-full bg-[#00F0FF]/20 text-[#00F0FF] font-semibold py-2.5 px-4 rounded-lg hover:bg-[#00F0FF]/30 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center space-x-2"
      >
        <IconSparkles className="w-5 h-5" />
        <span>{isLoading ? 'Generating...' : titles.length > 0 ? 'Generate Again' : 'Generate Titles'}</span>
      </button>
    </div>
  );
};

export default TitleGenerator;