import React from 'react';
import type { GeneratedImage } from '../types';
import TitleGenerator from './TitleGenerator';
import { IconClose, IconClipboard } from './Icon';

interface EditSuiteProps {
  isOpen: boolean;
  onClose: () => void;
  image: GeneratedImage | null;
}

const TextSuggestion: React.FC<{text: string}> = ({ text }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between text-sm p-3 bg-gray-900/70 rounded-lg text-gray-300">
      <span className="font-mono tracking-wide">{text}</span>
      <button onClick={handleCopy} className="p-1.5 rounded-md hover:bg-white/10" aria-label="Copy text">
        <IconClipboard className={`w-4 h-4 transition-colors ${copied ? 'text-green-400' : 'text-gray-400'}`} />
      </button>
    </div>
  );
};

const EditSuite: React.FC<EditSuiteProps> = ({ isOpen, onClose, image }) => {
  const downloadImage = () => {
    if (!image) return;
    const link = document.createElement('a');
    link.href = `data:image/jpeg;base64,${image.base64}`;
    link.download = `pinpoint-thumbnail-${image.aspectRatio.replace(':', 'x')}-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const aspectClass = image?.aspectRatio === '16:9' ? 'aspect-[16/9]' : 'aspect-[9/16]';

  return (
    <div
      className={`fixed top-0 right-0 h-full w-full max-w-md bg-[#181C20]/80 backdrop-filter backdrop-blur-xl border-l border-[var(--border-color)] shadow-2xl transition-transform duration-300 ease-in-out z-50 transform ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-[var(--border-color)]">
          <h2 className="text-xl font-semibold clash-display">Pinpoint Edit Suite</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
            aria-label="Close edit suite"
          >
            <IconClose className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-6 space-y-8">
          {image && (
            <div>
              <h3 className="font-semibold mb-3 text-gray-300">Final Thumbnail ({image.aspectRatio})</h3>
              <div className={`rounded-xl overflow-hidden shadow-lg ${aspectClass}`}>
                <img
                  src={`data:image/jpeg;base64,${image.base64}`}
                  alt="Selected thumbnail for editing"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          {image?.creativeBrief?.suggestedTextOverlays && (
            <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
              <h3 className="font-semibold text-gray-200 mb-3">AI Text Suggestions</h3>
              <p className="text-sm text-gray-400 mb-4">Copy these ideas to add impactful text to your thumbnail in an editor.</p>
              <div className="space-y-2">
                {image.creativeBrief.suggestedTextOverlays.map((text, index) => (
                   <TextSuggestion key={index} text={text} />
                ))}
              </div>
            </div>
          )}

          {image && <TitleGenerator creativeBrief={image.creativeBrief} />}
        </div>
        
        <div className="p-6 border-t border-[var(--border-color)]">
          <button
            onClick={downloadImage}
            disabled={!image}
            className="w-full glow-button text-black font-bold py-3 px-4 rounded-xl transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Download JPG
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditSuite;
