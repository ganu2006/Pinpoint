export type AspectRatioApi = '16:9' | '9:16';
export type CreationMode = 'prompt' | 'recreate' | 'edit' | 'title';

export interface ImageFile {
  data: string;
  mimeType: string;
}

export interface CreativeBrief {
  mainSubject: string;
  subjectEmotion: string;
  setting: string;
  composition: string;
  lighting: string;
  colorPalette: string;
  keyObjects: string;
  suggestedTextOverlays: string[];
}

export interface GeneratedImage {
  id: string;
  base64: string;
  creativeBrief: CreativeBrief;
  aspectRatio: AspectRatioApi;
}

export interface AppState {
  prompt: string;
  creationMode: CreationMode;
  selectedStyle: string;
  isLoading: boolean;
  error: string | null;
  generatedImages: Map<AspectRatioApi, GeneratedImage>;
  imageForEditSuite: GeneratedImage | null;
  faceImage: ImageFile | null;
  referenceThumbnail: ImageFile | null;
  isPersonasModalOpen: boolean;
  isStylesModalOpen: boolean;
  aspectRatios: AspectRatioApi[];
  editPrompt: string;
  baseImageForEdit: ImageFile | null;
}
