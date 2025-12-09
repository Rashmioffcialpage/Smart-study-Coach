export const MODELS = {
  FAST: 'gemini-2.5-flash-lite', // Low latency
  STANDARD: 'gemini-2.5-flash', // General purpose, transcription
  REASONING: 'gemini-3-pro-preview', // Complex reasoning, video understanding
  IMAGE_GEN: 'gemini-3-pro-image-preview', // Nano Banana Pro (High quality)
  IMAGE_EDIT: 'gemini-2.5-flash-image', // Nano Banana (Fast editing)
  VIDEO_GEN: 'veo-3.1-fast-generate-preview', // Veo Fast
  TTS: 'gemini-2.5-flash-preview-tts', // Text to Speech
  LIVE: 'gemini-2.5-flash-native-audio-preview-09-2025' // Live API
};

export const SYSTEM_INSTRUCTIONS = {
  STUDY_COACH: `You are a world-class study coach. Your goal is to help students understand complex material by summarizing it effectively, creating relevant quizzes, and structuring data for mind maps. Be concise, encouraging, and accurate.`,
  STEM_TUTOR: `You are an expert STEM tutor (Science, Technology, Engineering, Mathematics). Your goal is to break down complex problems into clear, step-by-step logic. Use analogies where helpful. Provide the final answer clearly.`,
  CREATIVE_ASSISTANT: `You are a creative assistant helping users generate and edit visual media.`,
};