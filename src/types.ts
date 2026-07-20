export interface LogoGenerationParams {
  companyName: string;
  description: string;
  industry: string;
  colors: string;
  style: string; // 'minimalist' | 'modern' | 'vintage' | 'playful' | 'futuristic' | 'organic'
  size: '1K' | '2K' | '4K';
  aspectRatio: '1:1' | '16:9' | '3:4' | '4:3';
}

export interface VideoGenerationParams {
  animationPrompt: string;
  aspectRatio: '16:9' | '9:16';
  style: string; // 'kinetic' | 'ambient' | 'particle' | 'reveal' | 'liquid'
}

export interface AppState {
  currentLogoUrl: string | null;
  currentVideoUrl: string | null;
  isGeneratingLogo: boolean;
  isGeneratingVideo: boolean;
  videoOperationName: string | null;
  videoError: string | null;
  logoError: string | null;
  videoProgressMessage: string;
}
