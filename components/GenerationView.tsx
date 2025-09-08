import React from 'react';
import type { GeneratedImage, AspectRatioApi } from '../types';
import ProgressLoader from './LoadingAnimation';
import { IconImage } from './Icon';

interface GenerationViewProps {
  isLoading: boolean;
  images: Map<AspectRatioApi, GeneratedImage>;
  error: string | null;
  onSelectForEditing: (image: GeneratedImage) => void;
  aspectRatiosToGenerate: AspectRatioApi[];
}

const GeneratedThumbnail: React.FC<{
  image: GeneratedImage;
  onSelectForEditing: (image: GeneratedImage) => void;
}> = ({ image, onSelectForEditing }) => {
  const isLandscape = image.aspectRatio === '16:9';
  const aspectClass = isLandscape ? 'aspect-[16/9]' : 'aspect-[9/16]';
  const label = isLandscape ? 'YouTube (16:9)' : 'Vertical (9:16)';

  return (
    <div className="flex flex-col gap-3">
      <div className={`relative rounded-xl overflow-hidden shadow-lg w-full ${aspectClass} bg-black/30`}>
        <img
          src={`data:image/jpeg;base64,${image.base64}`}
          alt={`Generated thumbnail in ${image.aspectRatio} format`}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-gray-400">{label}</span>
        <button
          onClick={() => onSelectForEditing(image)}
          className="text-sm font-bold text-[var(--accent-color)] hover:text-white transition-colors"
        >
          Edit & Download &rarr;
        </button>
      </div>
    </div>
  );
};


const GenerationView: React.FC<GenerationViewProps> = ({ isLoading, images, error, onSelectForEditing, aspectRatiosToGenerate }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="w-full max-w-[960px] aspect-[16/9]">
            <ProgressLoader count={aspectRatiosToGenerate.length} />
        </div>
      );
    }
    if (error) {
      return (
        <div className="text-center text-red-400 bg-red-500/10 p-6 rounded-xl border border-red-500/30">
          <h3 className="font-semibold mb-2">Generation Failed</h3>
          <p className="text-sm">{error}</p>
        </div>
      );
    }
    if (images.size > 0) {
      const landscapeImage = images.get('16:9');
      const verticalImage = images.get('9:16');
      return (
        <div className="w-full flex flex-col md:flex-row items-start gap-8">
          {landscapeImage && (
            <div className="w-full md:w-2/3">
              <GeneratedThumbnail image={landscapeImage} onSelectForEditing={onSelectForEditing} />
            </div>
          )}
          {verticalImage && (
            <div className="w-full md:w-1/3">
              <GeneratedThumbnail image={verticalImage} onSelectForEditing={onSelectForEditing} />
            </div>
          )}
        </div>
      );
    }
    return (
      <div className={`relative w-full mx-auto bg-black/20 rounded-2xl transition-all duration-300 aspect-[16/9] max-w-[960px]`}>
        <div className="absolute inset-0 p-4 flex items-center justify-center">
          <div className="text-center text-gray-500 flex flex-col items-center justify-center h-full">
            <IconImage className="w-16 h-16 mb-4" />
            <h3 className="text-xl font-semibold text-gray-300">Your creations will appear here</h3>
            <p className="text-sm mt-1">Provide a prompt, choose your formats, and let the AI work its magic.</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
};

export default GenerationView;
