import React, { Dispatch, SetStateAction } from 'react';
import { STYLE_CATEGORIES } from '../constants';
import { IconPrompt, IconRecreate, IconEdit, IconTitle, IconUser, IconImage, IconEnhance, IconMicrophone, IconUpload } from './Icon';
import ImageUploader from './ImageUploader';
import Modal from './Modal';
import { AppState, AspectRatioApi } from '../types';
import AspectRatioSelector from './AspectRatioToggle';
import TitleGenerator from './TitleGenerator';

interface CreationHubProps {
  appState: AppState;
  setAppState: Dispatch<SetStateAction<AppState>>;
  onImageUpload: (file: File, type: 'face' | 'reference' | 'edit') => void;
  onImageRemove: (type: 'face' | 'reference' | 'edit') => void;
  onGenerate: () => void;
  onEnhancePrompt: () => void;
  onGenerateEdit: () => void;
}

const TabButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  badge?: string;
}> = ({ icon, label, isActive, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`relative flex-1 flex items-center justify-center space-x-2 py-2 px-3 text-sm font-semibold rounded-lg transition-all duration-200 ${
      isActive
        ? 'bg-[var(--accent-color)] text-black shadow-md shadow-[#00F0FF]/20'
        : 'bg-gray-700/60 text-gray-300 hover:bg-gray-600/80'
    }`}
  >
    {icon}
    <span>{label}</span>
    {badge && (
        <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
            {badge}
        </span>
    )}
  </button>
);


const CreationHub: React.FC<CreationHubProps> = ({
  appState,
  setAppState,
  onImageUpload,
  onImageRemove,
  onGenerate,
  onEnhancePrompt,
  onGenerateEdit,
}) => {
  const { prompt, selectedStyle, isLoading, faceImage, referenceThumbnail, creationMode, aspectRatios, editPrompt, baseImageForEdit, generatedImages } = appState;
  
  const setCreationMode = (mode: AppState['creationMode']) => {
    setAppState(prev => ({ ...prev, creationMode: mode }));
  };
  
  const setPrompt = (newPrompt: string) => {
    setAppState(prev => ({ ...prev, prompt: newPrompt }));
  }
  
  const setEditPrompt = (newPrompt: string) => {
    setAppState(prev => ({ ...prev, editPrompt: newPrompt }));
  }

  const setSelectedStyle = (style: string) => {
    // Keep modal open by not setting isStylesModalOpen to false here.
    // Let the modal's own close button handle it.
    setAppState(prev => ({ ...prev, selectedStyle: style }));
  }

  const setAspectRatios = (ratios: AspectRatioApi[]) => {
    setAppState(prev => ({...prev, aspectRatios: ratios}));
  }
  
  const firstGeneratedImage = generatedImages.size > 0 ? Array.from(generatedImages.values())[0] : null;

  return (
    <div className="space-y-6">
        <AspectRatioSelector selectedRatios={aspectRatios} onChange={setAspectRatios} />
        
        <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[var(--accent-color)] tracking-wide">Get Started</h2>
            <div className="ui-container p-2 rounded-xl">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <TabButton icon={<IconPrompt className="w-4 h-4"/>} label="Prompt" isActive={creationMode === 'prompt'} onClick={() => setCreationMode('prompt')} />
                    <TabButton icon={<IconRecreate className="w-4 h-4"/>} label="Recreate" isActive={creationMode === 'recreate'} onClick={() => setCreationMode('recreate')} />
                    <TabButton icon={<IconEdit className="w-4 h-4"/>} label="Edit" isActive={creationMode === 'edit'} onClick={() => setCreationMode('edit')} badge="NEW" />
                    <TabButton icon={<IconTitle className="w-4 h-4"/>} label="Title" isActive={creationMode === 'title'} onClick={() => setCreationMode('title')} />
                </div>
            </div>
            
            {creationMode === 'prompt' && (
                <div className="ui-container p-4 rounded-xl space-y-4">
                    <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="A skeleton holding a smartphone, a melting brain dripping green slime, in a neon, glitchy style..."
                    className="w-full h-32 p-3 text-sm text-gray-200 placeholder-gray-500 border border-gray-700 rounded-lg resize-none focus:ring-2 focus:ring-[#00F0FF] focus:border-[#00F0FF] bg-gray-900/50"
                    disabled={isLoading}
                    />
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <button onClick={() => setAppState(p => ({ ...p, isPersonasModalOpen: true }))} className="flex items-center space-x-2 py-2 px-4 text-sm font-semibold rounded-lg bg-gray-700/60 text-gray-300 hover:bg-gray-600/80 transition-colors"><IconUser className="w-4 h-4" /><span>Personas</span></button>
                            <button onClick={() => setAppState(p => ({ ...p, isStylesModalOpen: true }))} className="flex items-center space-x-2 py-2 px-4 text-sm font-semibold rounded-lg bg-gray-700/60 text-gray-300 hover:bg-gray-600/80 transition-colors"><IconImage className="w-4 h-4" /><span>Styles</span></button>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button disabled={true} className="p-2.5 rounded-lg bg-gray-700/60 text-gray-300 hover:bg-gray-600/80 transition-colors opacity-50 cursor-not-allowed"><IconMicrophone className="w-5 h-5" /></button>
                            <button onClick={onEnhancePrompt} disabled={isLoading || !prompt} className="p-2.5 rounded-lg bg-gray-700/60 text-gray-300 hover:bg-gray-600/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><IconEnhance className="w-5 h-5" /></button>
                        </div>
                    </div>
                    <button
                        onClick={onGenerate}
                        disabled={isLoading || !prompt || (!selectedStyle && !referenceThumbnail) || aspectRatios.length === 0}
                        className="w-full glow-button text-black font-bold py-3 px-4 rounded-xl transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-md"
                    >
                        <span>{isLoading ? 'Generating...' : 'Generate'}</span>
                    </button>
                </div>
            )}
            
            {creationMode === 'recreate' && (
                 <div className="ui-container p-4 rounded-xl space-y-4">
                    <h3 className="text-md font-semibold text-gray-200">Recreate from Reference</h3>
                    <p className="text-sm text-gray-400 -mt-3">Upload a thumbnail and write a prompt to generate a new image in a similar style.</p>
                    <ImageUploader id="recreate-uploader" icon={<IconImage className="w-8 h-8 text-gray-400" />} imageData={referenceThumbnail} onImageUpload={(file) => onImageUpload(file, 'reference')} onImageRemove={() => onImageRemove('reference')} disabled={isLoading} helpText="Upload reference thumbnail" />
                    <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., A man reacting to a new laptop, excited expression..." className="w-full h-24 p-3 text-sm text-gray-200 placeholder-gray-500 border border-gray-700 rounded-lg resize-none focus:ring-2 focus:ring-[#00F0FF] focus:border-[#00F0FF] bg-gray-900/50" disabled={isLoading} />
                    <button onClick={onGenerate} disabled={isLoading || !prompt || !referenceThumbnail || aspectRatios.length === 0} className="w-full glow-button text-black font-bold py-3 px-4 rounded-xl transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-md" >
                        <span>{isLoading ? 'Generating...' : 'Recreate Thumbnail'}</span>
                    </button>
                </div>
            )}

            {creationMode === 'edit' && (
                <div className="ui-container p-4 rounded-xl space-y-4">
                    <h3 className="text-md font-semibold text-gray-200">Generative Edit</h3>
                    <p className="text-sm text-gray-400 -mt-3">Upload an image and describe the changes you want to make.</p>
                     <ImageUploader id="edit-uploader" icon={<IconUpload className="w-8 h-8 text-gray-400" />} imageData={baseImageForEdit} onImageUpload={(file) => onImageUpload(file, 'edit')} onImageRemove={() => onImageRemove('edit')} disabled={isLoading} helpText="Upload image to edit" />
                    <textarea value={editPrompt} onChange={(e) => setEditPrompt(e.target.value)} placeholder="e.g., Add a pirate hat to the person, make the background a stormy sea..." className="w-full h-24 p-3 text-sm text-gray-200 placeholder-gray-500 border border-gray-700 rounded-lg resize-none focus:ring-2 focus:ring-[#00F0FF] focus:border-[#00F0FF] bg-gray-900/50" disabled={isLoading} />
                    <button onClick={onGenerateEdit} disabled={isLoading || !editPrompt || !baseImageForEdit} className="w-full glow-button text-black font-bold py-3 px-4 rounded-xl transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-md" >
                        <span>{isLoading ? 'Applying Edit...' : 'Apply Edit'}</span>
                    </button>
                </div>
            )}

            {creationMode === 'title' && (
                <div className="ui-container p-4 rounded-xl space-y-4">
                    {firstGeneratedImage ? (
                        <div>
                             <h3 className="text-md font-semibold text-gray-200 mb-3">Your Thumbnail</h3>
                             <div className={`rounded-lg overflow-hidden shadow-lg mb-4 ${firstGeneratedImage.aspectRatio === '16:9' ? 'aspect-[16/9]' : 'aspect-[9/16]'}`}>
                                <img src={`data:image/jpeg;base64,${firstGeneratedImage.base64}`} alt="Generated thumbnail" className="w-full h-full object-cover" />
                             </div>
                             <TitleGenerator creativeBrief={firstGeneratedImage.creativeBrief} />
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 py-8">
                            <IconTitle className="w-12 h-12 mx-auto mb-3" />
                            <p>Generate a thumbnail first to get title suggestions.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
        
        { /* Modals */ }
        <Modal isOpen={appState.isPersonasModalOpen} onClose={() => setAppState(p => ({...p, isPersonasModalOpen: false}))} title="Add Your Face (Persona)">
            <ImageUploader
              id="face-uploader"
              icon={<IconUser className="w-8 h-8 text-gray-400" />}
              imageData={faceImage}
              onImageUpload={(file) => onImageUpload(file, 'face')}
              onImageRemove={() => onImageRemove('face')}
              disabled={isLoading}
              helpText="For face swaps"
            />
        </Modal>

        <Modal isOpen={appState.isStylesModalOpen} onClose={() => setAppState(p => ({...p, isStylesModalOpen: false}))} title="Choose a Style">
            <div className="grid grid-cols-2 gap-3">
              {STYLE_CATEGORIES.map((style) => (
                <button
                  key={style}
                  onClick={() => setSelectedStyle(style)}
                  disabled={isLoading}
                  className={`py-3 px-3 text-sm font-semibold rounded-lg transition-all duration-200 text-center ${
                    selectedStyle === style
                      ? 'bg-[#00F0FF] text-black shadow-md shadow-[#00F0FF]/20'
                      : 'bg-gray-700/60 text-gray-300 hover:bg-gray-600/80'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
            <div className="mt-6">
                <h3 className="text-md font-semibold text-gray-200 mb-3">...or use a Reference Thumbnail</h3>
                <ImageUploader
                  id="ref-uploader"
                  icon={<IconImage className="w-8 h-8 text-gray-400" />}
                  imageData={referenceThumbnail}
                  onImageUpload={(file) => onImageUpload(file, 'reference')}
                  onImageRemove={() => onImageRemove('reference')}
                  disabled={isLoading}
                  helpText="For style reference"
                />
            </div>
        </Modal>

    </div>
  );
};

export default CreationHub;
