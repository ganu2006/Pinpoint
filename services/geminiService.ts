import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { AspectRatioApi, GeneratedImage, CreativeBrief, ImageFile } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const enhancePrompt = async (prompt: string): Promise<string> => {
    const systemInstruction = `You are a prompt engineering expert for an AI image generator. 
    Your task is to take a user's simple prompt and expand it into a more descriptive and effective one. 
    Focus on adding visual details about the subject, environment, lighting, and overall mood. Do not change the core concept.
    Return only the enhanced prompt as a single string.`;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Original prompt: "${prompt}"`,
        config: { systemInstruction },
    });

    return response.text.trim();
}

const createCreativeBrief = async (title: string, style: string): Promise<CreativeBrief> => {
    const systemInstruction = `You are a world-class creative director specializing in viral YouTube thumbnails. 
    Your task is to generate a detailed creative brief for an image generation AI.
    Analyze the video title and style to devise a concept that is eye-catching, emotionally resonant, and has a high click-through-rate (CTR).
    Your brief must be structured as a JSON object.
    Based on the analysis of top-performing thumbnails, focus on:
    - **A clear, single focal point:** Often a human face with a strong, readable emotion.
    - **High contrast and vibrant colors:** Use dynamic lighting like rim lighting to make the subject pop.
    - **Telling a story:** The visual should create curiosity and hint at the video's content.
    - **Key objects:** Include recognizable logos or items relevant to the title.
    - **Text Overlays:** Suggest short, punchy text that adds context or poses a question.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Video Title: "${title}"\nStyle: "${style}"`,
        config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    mainSubject: { type: Type.STRING, description: "The primary person or object in the thumbnail. E.g., 'A young man with glasses, mid-30s'." },
                    subjectEmotion: { type: Type.STRING, description: "The specific emotion the subject should convey. E.g., 'Intense surprise and excitement'." },
                    setting: { type: Type.STRING, description: "The background and environment. E.g., 'A modern, dark studio with subtle neon blue backlighting'." },
                    composition: { type: Type.STRING, description: "The shot framing and layout. E.g., 'Dynamic close-up shot, subject looking directly at the camera, rule of thirds'." },
                    lighting: { type: Type.STRING, description: "The lighting style. E.g., 'Dramatic, high-contrast cinematic lighting with a bright key light and a colored rim light'." },
                    colorPalette: { type: Type.STRING, description: "The dominant colors. E.g., 'Vibrant and saturated palette with deep blues, blacks, and a shocking electric yellow accent'." },
                    keyObjects: { type: Type.STRING, description: "Any specific items, products, or logos to include. E.g., 'Holding a brand new laptop with a glowing logo'." },
                    suggestedTextOverlays: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "3-4 short, punchy text overlay ideas. E.g., ['WORTH IT?', 'NEW KING?', 'M4 IS HERE']."
                    },
                },
                required: ["mainSubject", "subjectEmotion", "setting", "composition", "lighting", "colorPalette", "keyObjects", "suggestedTextOverlays"]
            },
        },
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as CreativeBrief;
};

const generateSingleThumbnail = async (
    brief: CreativeBrief,
    style: string,
    aspectRatio: AspectRatioApi,
    faceImage?: ImageFile | null,
    referenceThumbnail?: ImageFile | null
): Promise<GeneratedImage> => {
     // Add specific compositional guidance based on the aspect ratio
    const compositionalGuidance = aspectRatio === '16:9'
      ? "The composition must be a cinematic wide shot, suitable for a landscape 16:9 frame. Ensure the subject is well-positioned with engaging background elements on the sides."
      : "The composition must be a dynamic vertical portrait shot, suitable for a 9:16 frame. Use framing that emphasizes the subject in a tall format, like a full-body or head-to-shoulders shot.";


    if (faceImage || referenceThumbnail) {
        const parts: any[] = [];
        let engineeredPrompt = `
      **Primary Goal:** Create a viral, hyper-realistic, eye-catching YouTube thumbnail based on the following creative brief.
      **Creative Brief:**
      - **Subject:** ${brief.mainSubject}, expressing ${brief.subjectEmotion}.
      - **Environment:** ${brief.setting}.
      - **Composition & Lighting:** ${brief.composition}, with ${brief.lighting}.
      - **Color & Mood:** Use a ${brief.colorPalette}.
      - **Key Objects:** ${brief.keyObjects}.
      **Aspect Ratio:** The final image MUST be in a ${aspectRatio} format. ${compositionalGuidance}
      **Crucial Instruction:** ABSOLUTELY NO TEXT, letters, or numbers in the generated image. The image should be purely visual.

      **Reference Image Instructions:**
      You will be provided with up to two reference images. You MUST follow these instructions precisely.
      1.  **Face Reference Image:** If provided, this will be the FIRST image. You MUST use the face from this image for the main subject.
      2.  **Style Reference Image:** If provided, this will be the SECOND image. You MUST use the overall visual style, color grading, and mood from this image.
      
      Your task is to create a NEW image. Do NOT simply edit one of the provided images. Synthesize a new image that combines the face from the first reference image with the style of the second, all guided by the text brief.
      `;

        // The order is CRITICAL for the model. Text first, then FACE, then STYLE.
        parts.push({ text: engineeredPrompt });
        
        if (faceImage) {
            parts.push({ inlineData: { mimeType: faceImage.mimeType, data: faceImage.data } });
        }
        if (referenceThumbnail) {
            parts.push({ inlineData: { mimeType: referenceThumbnail.mimeType, data: referenceThumbnail.data } });
        }
        
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: { parts },
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (!imagePart || !imagePart.inlineData) {
                throw new Error("The AI did not return an image. The prompt may have been blocked or the input was invalid.");
            }

            return {
                id: `img-${Date.now()}`,
                base64: imagePart.inlineData.data,
                creativeBrief: brief,
                aspectRatio,
            };

        } catch (error) {
            console.error("Error generating multimodal thumbnail:", error);
            const errorMessage = error instanceof Error ? error.message : String(error);
            throw new Error(`Failed to generate thumbnail with images: ${errorMessage}`);
        }

    } else {
        const engineeredPrompt = `
      **Primary Goal:** Create a viral, hyper-realistic, eye-catching YouTube thumbnail.
      **Visual Style:** ${style}.
      **Subject:** ${brief.mainSubject}, expressing ${brief.subjectEmotion}.
      **Key Objects:** Include ${brief.keyObjects}.
      **Environment:** ${brief.setting}.
      **Composition:** ${brief.composition}. Specifically, ${compositionalGuidance}
      **Lighting:** ${brief.lighting}.
      **Color Scheme:** ${brief.colorPalette}.
      **Final Image Quality:** Ultra-detailed, sharp focus, photorealistic 8K quality. The image must look like a professional photograph or a high-end digital composite.
      **Crucial Instruction:** ABSOLUTELY NO TEXT, letters, or numbers in the generated image. The image should be purely visual.
    `;

        try {
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: engineeredPrompt,
                config: {
                    numberOfImages: 1,
                    outputMimeType: 'image/jpeg',
                    // The API expects '1:1', '16:9', '9:16', '4:3', '3:4'
                    aspectRatio: aspectRatio as '16:9' | '9:16' | '1:1' | '4:3' | '3:4',
                },
            });

            if (!response.generatedImages || response.generatedImages.length === 0) {
                throw new Error("The AI did not return an image. Try a different title or style.");
            }

            const firstImage = response.generatedImages[0];
            return {
                id: `img-${Date.now()}`,
                base64: firstImage.image.imageBytes,
                creativeBrief: brief,
                aspectRatio,
            };
        } catch (error) {
            console.error("Error generating thumbnail:", error);
            throw new Error("Failed to generate thumbnail. The prompt might have been blocked.");
        }
    }
}

export const generateThumbnail = async (
    prompt: string,
    style: string,
    aspectRatios: AspectRatioApi[],
    faceImage?: ImageFile | null,
    referenceThumbnail?: ImageFile | null
): Promise<Map<AspectRatioApi, GeneratedImage>> => {
    const brief = await createCreativeBrief(prompt, style);
    
    const generationPromises = aspectRatios.map(ratio => 
        generateSingleThumbnail(brief, style, ratio, faceImage, referenceThumbnail)
    );

    const results = await Promise.all(generationPromises);

    const resultsMap = new Map<AspectRatioApi, GeneratedImage>();
    results.forEach(result => {
        resultsMap.set(result.aspectRatio, result);
    });

    return resultsMap;
};

export const editThumbnail = async (
    baseImage: ImageFile,
    editPrompt: string,
    aspectRatio: AspectRatioApi
): Promise<GeneratedImage> => {
    const engineeredPrompt = `
    **Task:** Perform a generative edit on the provided base image.
    **Edit Instruction:** ${editPrompt}.
    **Important:** Maintain the original image's overall style, composition, and quality. The edit should be seamless and photorealistic.
    **Aspect Ratio:** The final output MUST be in a ${aspectRatio} format.
    **Crucial Instruction:** Do not add any text, letters, or numbers to the image unless explicitly asked to in the edit instruction.
    `;

    const parts = [
        { text: engineeredPrompt },
        { inlineData: { mimeType: baseImage.mimeType, data: baseImage.data } },
    ];

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (!imagePart || !imagePart.inlineData) {
            throw new Error("The AI did not return an edited image.");
        }

        const placeholderBrief: CreativeBrief = {
            mainSubject: 'Edited Image',
            subjectEmotion: 'N/A',
            setting: 'Based on original image',
            composition: 'Based on original image',
            lighting: 'Based on original image',
            colorPalette: 'Based on original image',
            keyObjects: editPrompt,
            suggestedTextOverlays: ['New Look!', 'Before & After?', 'Updated!'],
        };

        return {
            id: `img-edit-${Date.now()}`,
            base64: imagePart.inlineData.data,
            creativeBrief: placeholderBrief,
            aspectRatio: aspectRatio,
        };
    } catch (error) {
        console.error("Error editing thumbnail:", error);
        throw new Error("Failed to edit the image. The prompt may have been blocked.");
    }
};


export const generateTitles = async (brief: CreativeBrief): Promise<string[]> => {
    const systemInstruction = `You are an expert in creating viral titles for platforms like YouTube. 
    Based on the following creative brief for a thumbnail, generate 5 catchy, high-click-through-rate titles.
    The titles should be concise, intriguing, and synergistic with the visual concept described.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Creative Brief: ${JSON.stringify(brief)}`,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        titles: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING,
                                description: 'A catchy title'
                            }
                        }
                    }
                },
            },
        });

        const jsonStr = response.text.trim();
        const parsed = JSON.parse(jsonStr);
        
        if (parsed.titles && Array.isArray(parsed.titles)) {
            return parsed.titles;
        }
        
        throw new Error("Invalid response format from AI.");

    } catch (error) {
        console.error("Error generating titles:", error);
        throw new Error("Failed to generate titles.");
    }
};
