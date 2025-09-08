import React, { useState, useCallback } from 'react';
import { AppState, ImageFile, GeneratedImage, AspectRatioApi } from './types';
import { generateThumbnail, enhancePrompt as apiEnhancePrompt, editThumbnail } from './services/geminiService';
import Header from './components/Header';
import CreationHub from './components/InputControls';
import GenerationView from './components/GenerationView';
import EditSuite from './components/EditSuite';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    prompt: '',
    creationMode: 'prompt',
    selectedStyle: '',
    isLoading: false,
    error: null,
    generatedImages: new Map(),
    imageForEditSuite: null,
    faceImage: null,
    referenceThumbnail: null,
    isPersonasModalOpen: false,
    isStylesModalOpen: false,
    aspectRatios: ['16:9'],
    editPrompt: '',
    baseImageForEdit: null,
  });

  const handleImageUpload = (file: File, type: 'face' | 'reference' | 'edit') => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const mimeType = result.substring(result.indexOf(':') + 1, result.indexOf(';'));
      const base64String = result.split(',')[1];
      const imageFile: ImageFile = { data: base64String, mimeType };

      if (type === 'face') {
        setAppState(prev => ({ ...prev, faceImage: imageFile }));
      } else if (type === 'reference') {
        setAppState(prev => ({ ...prev, referenceThumbnail: imageFile }));
      } else if (type === 'edit') {
        setAppState(prev => ({ ...prev, baseImageForEdit: imageFile }));
      }
    };
    reader.onerror = () => {
      console.error("File reading error:", reader.error);
      setAppState(prev => ({...prev, error: `Failed to read the image file. Reason: ${reader.error?.message}`}));
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = (type: 'face' | 'reference' | 'edit') => {
    if (type === 'face') {
      setAppState(prev => ({ ...prev, faceImage: null }));
    } else if (type === 'reference') {
      setAppState(prev => ({ ...prev, referenceThumbnail: null }));
    } else if (type === 'edit') {
        setAppState(prev => ({ ...prev, baseImageForEdit: null }));
    }
  };

  const handleEnhancePrompt = async () => {
    if (!appState.prompt) return;
    setAppState(prev => ({ ...prev, isLoading: true }));
    try {
      const enhanced = await apiEnhancePrompt(appState.prompt);
      setAppState(prev => ({ ...prev, prompt: enhanced, isLoading: false }));
    } catch (e) {
      const error = e instanceof Error ? e.message : 'An unknown error occurred.';
      setAppState(prev => ({ ...prev, error: `Failed to enhance prompt: ${error}`, isLoading: false }));
    }
  }

  const handleGenerate = useCallback(async () => {
    const isRecreate = appState.creationMode === 'recreate';
    if (!appState.prompt || (!appState.selectedStyle && !isRecreate)) {
      setAppState(prev => ({ ...prev, error: 'Please provide a prompt and select a style.' }));
      return;
    }
     if (isRecreate && !appState.referenceThumbnail) {
      setAppState(prev => ({ ...prev, error: 'Please upload a reference thumbnail to recreate.' }));
      return;
    }
    if (appState.aspectRatios.length === 0) {
      setAppState(prev => ({ ...prev, error: 'Please select at least one format (16:9 or 9:16).' }));
      return;
    }

    setAppState(prev => ({ ...prev, isLoading: true, error: null, generatedImages: new Map(), imageForEditSuite: null }));

    try {
      const imagesMap = await generateThumbnail(
        appState.prompt,
        appState.selectedStyle,
        appState.aspectRatios,
        appState.faceImage,
        appState.referenceThumbnail
      );
      setAppState(prev => ({ ...prev, generatedImages: imagesMap, isLoading: false }));
    } catch (e) {
      const error = e instanceof Error ? e.message : 'An unknown error occurred.';
      setAppState(prev => ({ ...prev, error: `Failed to generate thumbnail: ${error}`, isLoading: false }));
    }
  }, [appState.prompt, appState.selectedStyle, appState.aspectRatios, appState.faceImage, appState.referenceThumbnail, appState.creationMode]);
  
  const handleGenerateEdit = useCallback(async () => {
    if (!appState.baseImageForEdit || !appState.editPrompt) {
        setAppState(prev => ({ ...prev, error: 'Please upload an image and provide an edit instruction.' }));
        return;
    }
    setAppState(prev => ({ ...prev, isLoading: true, error: null, generatedImages: new Map(), imageForEditSuite: null }));

    try {
        const image = await editThumbnail(
            appState.baseImageForEdit,
            appState.editPrompt,
            '16:9', // Edit mode defaults to 16:9 for now
        );
        const newMap = new Map<AspectRatioApi, GeneratedImage>();
        newMap.set(image.aspectRatio, image);
        setAppState(prev => ({ ...prev, generatedImages: newMap, isLoading: false, imageForEditSuite: image }));
    } catch (e) {
        const error = e instanceof Error ? e.message : 'An unknown error occurred.';
        setAppState(prev => ({ ...prev, error: `Failed to edit image: ${error}`, isLoading: false }));
    }
  }, [appState.baseImageForEdit, appState.editPrompt]);

  const handleSelectImageForEditing = useCallback((image: GeneratedImage) => {
    setAppState(prev => ({ ...prev, imageForEditSuite: image }));
  }, []);

  const closeEditSuite = useCallback(() => {
    setAppState(prev => ({ ...prev, imageForEditSuite: null }));
  }, []);

  return (
    <div className="bg-[#101418] min-h-screen text-[#EAEAEA] selection:bg-cyan-500/30">
      <Header />
      <main className="p-4 sm:p-6 md:p-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-4">
            <CreationHub
              appState={appState}
              setAppState={setAppState}
              onImageUpload={handleImageUpload}
              onImageRemove={handleImageRemove}
              onGenerate={handleGenerate}
              onEnhancePrompt={handleEnhancePrompt}
              onGenerateEdit={handleGenerateEdit}
            />
          </div>

          {/* Right Column */}
          <div className="lg:col-span-8 flex justify-center items-start">
            <GenerationView
              isLoading={appState.isLoading}
              images={appState.generatedImages}
              error={appState.error}
              onSelectForEditing={handleSelectImageForEditing}
              aspectRatiosToGenerate={appState.aspectRatios}
            />
          </div>
        </div>

        {/* Sliding Edit Panel */}
        <EditSuite
          isOpen={!!appState.imageForEditSuite}
          onClose={closeEditSuite}
          image={appState.imageForEditSuite}
        />
      </main>
    </div>
  );
};

export default App;
