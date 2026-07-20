import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, UploadCloud, Film, Play, Image as ImageIcon, HelpCircle, Layers, ShieldCheck, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LogoGenerationParams, VideoGenerationParams, AppState } from './types';
import LogoGenerator from './components/LogoGenerator';
import LogoUploader from './components/LogoUploader';
import LogoAnimator from './components/LogoAnimator';
import LogoPreview from './components/LogoPreview';

export default function App() {
  const [activeTab, setActiveTab] = useState<'design' | 'upload' | 'animate'>('design');
  const [state, setState] = useState<AppState>({
    currentLogoUrl: null,
    currentVideoUrl: null,
    isGeneratingLogo: false,
    isGeneratingVideo: false,
    videoOperationName: null,
    videoError: null,
    logoError: null,
    videoProgressMessage: '',
  });

  // Base64 and mime storage specifically for sending to Veo
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [logoMimeType, setLogoMimeType] = useState<string | null>(null);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Clean up poll interval on unmount
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  const handleClear = () => {
    setState({
      currentLogoUrl: null,
      currentVideoUrl: null,
      isGeneratingLogo: false,
      isGeneratingVideo: false,
      videoOperationName: null,
      videoError: null,
      logoError: null,
      videoProgressMessage: '',
    });
    setLogoBase64(null);
    setLogoMimeType(null);
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }
  };

  const handleLogoGenerate = async (params: LogoGenerationParams) => {
    setState((prev) => ({
      ...prev,
      isGeneratingLogo: true,
      logoError: null,
      currentLogoUrl: null,
      currentVideoUrl: null,
    }));

    try {
      const response = await fetch('/api/generate-logo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to design logo. Check if paid models are enabled or description is flagged.');
      }

      setState((prev) => ({
        ...prev,
        currentLogoUrl: data.imageUrl,
        isGeneratingLogo: false,
      }));

      // Store base64 parts for animation
      setLogoBase64(data.imageUrl);
      setLogoMimeType('image/png');

      // Automatically move to animation tab for an outstanding onboarding experience
      setActiveTab('animate');
    } catch (err: any) {
      setState((prev) => ({
        ...prev,
        isGeneratingLogo: false,
        logoError: err.message || 'An error occurred during logo design.',
      }));
    }
  };

  const handleLogoUpload = (base64Data: string, mimeType: string) => {
    handleClear();
    const dataUrl = `data:${mimeType};base64,${base64Data}`;
    setState((prev) => ({
      ...prev,
      currentLogoUrl: dataUrl,
    }));
    setLogoBase64(base64Data);
    setLogoMimeType(mimeType);

    // Prompt user to jump to animation
    setActiveTab('animate');
  };

  const handleAnimate = async (params: VideoGenerationParams) => {
    if (!logoBase64) return;

    setState((prev) => ({
      ...prev,
      isGeneratingVideo: true,
      videoError: null,
      currentVideoUrl: null,
      videoProgressMessage: 'Initializing Veo engine...',
    }));

    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: logoBase64,
          mimeType: logoMimeType,
          animationPrompt: params.animationPrompt,
          aspectRatio: params.aspectRatio,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to initialize animation pipeline.');
      }

      setState((prev) => ({
        ...prev,
        videoOperationName: data.operationName,
        videoProgressMessage: 'Operation created successfully. Starting queue poll...',
      }));

      // Start the status polling process
      startPolling(data.operationName);
    } catch (err: any) {
      setState((prev) => ({
        ...prev,
        isGeneratingVideo: false,
        videoError: err.message || 'An error occurred while starting animation.',
      }));
    }
  };

  const startPolling = (operationName: string) => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    let pollCount = 0;

    pollIntervalRef.current = setInterval(async () => {
      pollCount++;
      setState((prev) => ({
        ...prev,
        videoProgressMessage: `Polling queue status (Check #${pollCount})...`,
      }));

      try {
        const response = await fetch('/api/video-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ operationName }),
        });

        const statusData = await response.json();

        if (!response.ok) {
          throw new Error(statusData.error || 'Failed to check rendering status.');
        }

        if (statusData.done) {
          // Clear polling immediately
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
          }

          if (statusData.error) {
            throw new Error(statusData.error.message || 'Rendering failed.');
          }

          // Trigger download proxy to fetch the actual video MP4
          setState((prev) => ({
            ...prev,
            videoProgressMessage: 'Compiling layers and retrieving video stream...',
          }));

          const dlResponse = await fetch('/api/video-download', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ operationName }),
          });

          if (!dlResponse.ok) {
            const dlErr = await dlResponse.json();
            throw new Error(dlErr.error || 'Failed to transfer generated MP4.');
          }

          const blob = await dlResponse.blob();
          const localVideoUrl = URL.createObjectURL(blob);

          setState((prev) => ({
            ...prev,
            isGeneratingVideo: false,
            currentVideoUrl: localVideoUrl,
            videoProgressMessage: '',
          }));
        }
      } catch (err: any) {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
        }
        setState((prev) => ({
          ...prev,
          isGeneratingVideo: false,
          videoError: err.message || 'An error occurred while rendering the video.',
        }));
      }
    }, 6000); // Poll every 6 seconds
  };

  const showPaidKeyInfoAlert = () => {
    alert(
      "Paid Models Setup:\n\n" +
      "1. Make sure you have entered your personal GEMINI_API_KEY inside the 'Settings > Secrets' panel in AI Studio.\n" +
      "2. The 'gemini-3-pro-image-preview' and 'veo-3.1-fast-generate-preview' models require a Paid API Key active on your billing profile.\n" +
      "3. If you encounter errors, make sure you configure your Google Cloud project for paid API access."
    );
  };

  return (
    <div className="min-h-screen bg-bg-base text-white flex flex-col font-sans selection:bg-brand/30 selection:text-white">
      {/* Top Navigation */}
      <nav className="flex justify-between items-center px-6 sm:px-12 py-6 border-b border-white/10 bg-bg-base">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 border-2 border-brand flex items-center justify-center rotate-45 shrink-0">
            <div className="w-3.5 h-3.5 bg-brand -rotate-45"></div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black tracking-tighter uppercase italic block leading-none">
              AETHER STUDIO
            </span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/40 block mt-1 font-mono">
              MOTION ENGINE v3.1
            </span>
          </div>
        </div>
        
        {/* Decorative Swiss Menu / Navigation Links */}
        <div className="hidden md:flex gap-8 text-[10px] uppercase tracking-[0.25em] font-bold">
          <button
            onClick={() => setActiveTab('design')}
            className={`transition-colors cursor-pointer ${activeTab === 'design' ? 'text-brand' : 'text-white/50 hover:text-brand'}`}
          >
            Create
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`transition-colors cursor-pointer ${activeTab === 'upload' ? 'text-brand' : 'text-white/50 hover:text-brand'}`}
          >
            Upload
          </button>
          <button
            onClick={() => setActiveTab('animate')}
            className={`transition-colors cursor-pointer ${activeTab === 'animate' ? 'text-brand' : 'text-white/50 hover:text-brand'}`}
          >
            Animate
          </button>
        </div>

        <button
          onClick={showPaidKeyInfoAlert}
          className="px-4 py-2 border border-white/20 hover:border-white text-[9px] uppercase tracking-widest font-black transition-all cursor-pointer bg-transparent hover:bg-white hover:text-black"
        >
          Key Configuration
        </button>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-12 py-10 flex flex-col lg:flex-row gap-10 items-stretch">
        
        {/* Left Control Column */}
        <div className="w-full lg:w-[420px] shrink-0 flex flex-col gap-6">
          <div className="bg-bg-base border border-white/10 p-8 relative">
            {/* Top decorative crosshairs for brutalist flair */}
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-brand -mt-[1px] -ml-[1px]"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-brand -mt-[1px] -mr-[1px]"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-brand -mb-[1px] -ml-[1px]"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-brand -mb-[1px] -mr-[1px]"></div>

            {/* Dynamic Step Label & Subheading matching theme template */}
            <div className="mb-8">
              <span className="text-[9px] text-brand uppercase tracking-[0.3em] font-black block">
                {activeTab === 'design' && '01 / THE GENERATOR'}
                {activeTab === 'upload' && '01 / CUSTOM IMPORTER'}
                {activeTab === 'animate' && '02 / CHOREOGRAPH MOTION'}
              </span>
              <h2 className="text-3xl font-light leading-tight mt-3 italic text-white">
                {activeTab === 'design' && 'Draft your brand'}
                {activeTab === 'upload' && 'Upload your design'}
                {activeTab === 'animate' && 'Animate with Veo'}
              </h2>
            </div>

            {/* Tab Controller with sharp aesthetic lines */}
            <div className="grid grid-cols-3 border-b border-white/10 mb-6">
              <button
                onClick={() => setActiveTab('design')}
                disabled={state.isGeneratingLogo || state.isGeneratingVideo}
                className={`py-3 text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer text-center border-b-2 ${
                  activeTab === 'design'
                    ? 'border-brand text-brand font-black'
                    : 'border-transparent text-white/40 hover:text-white/80'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                AI Designer
              </button>

              <button
                onClick={() => setActiveTab('upload')}
                disabled={state.isGeneratingLogo || state.isGeneratingVideo}
                className={`py-3 text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer text-center border-b-2 ${
                  activeTab === 'upload'
                    ? 'border-brand text-brand font-black'
                    : 'border-transparent text-white/40 hover:text-white/80'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                Uploader
              </button>

              <button
                onClick={() => setActiveTab('animate')}
                disabled={state.isGeneratingLogo || state.isGeneratingVideo}
                className={`py-3 text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer text-center border-b-2 ${
                  activeTab === 'animate'
                    ? 'border-brand text-brand font-black'
                    : 'border-transparent text-white/40 hover:text-white/80'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                Veo Motion
              </button>
            </div>

            {/* Content Switcher */}
            <div className="overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                >
                  {activeTab === 'design' && (
                    <LogoGenerator onGenerate={handleLogoGenerate} isLoading={state.isGeneratingLogo} />
                  )}
                  {activeTab === 'upload' && (
                    <LogoUploader onUpload={handleLogoUpload} isLoading={state.isGeneratingLogo} />
                  )}
                  {activeTab === 'animate' && (
                    <LogoAnimator
                      onAnimate={handleAnimate}
                      isLoading={state.isGeneratingVideo}
                      hasLogo={!!logoBase64}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Quick Informational Tip Card styled to match */}
          <div className="border border-white/5 bg-white/[0.02] p-5 relative overflow-hidden">
            <div className="flex gap-4 items-start">
              <div className="w-1.5 h-1.5 rounded-full bg-brand mt-1.5 shrink-0 animate-pulse"></div>
              <div className="space-y-1">
                <h4 className="text-[10px] uppercase tracking-wider font-bold text-white/80">PIPELINE PROTOCOL</h4>
                <p className="text-[11px] text-white/50 leading-relaxed font-mono">
                  Advanced multi-modal model sequence. Your master design is generated via <strong>Gemini 3 Pro</strong> and then transitioned into cinematic video space using the <strong>Veo 3.1</strong> generation engine.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Output Preview Area */}
        <div className="flex-1 min-h-[500px] flex flex-col">
          <LogoPreview
            logoUrl={state.currentLogoUrl}
            videoUrl={state.currentVideoUrl}
            isGeneratingLogo={state.isGeneratingLogo}
            isGeneratingVideo={state.isGeneratingVideo}
            videoProgressMessage={state.videoProgressMessage}
            logoError={state.logoError}
            videoError={state.videoError}
            onClear={handleClear}
            onRequestPaidKey={showPaidKeyInfoAlert}
          />
        </div>

      </main>

      {/* Bottom Bar */}
      <footer className="h-16 border-t border-white/10 flex items-center px-6 sm:px-12 justify-between bg-black text-[9px] uppercase tracking-widest text-white/30 font-mono">
        <div>
          SYSTEM STATUS: <span className="text-emerald-500 font-bold">NEURAL ENGINE ACTIVE</span>
        </div>
        <div className="hidden sm:block">
          © 2026 AETHER STUDIO • ALL RIGHTS RESERVED
        </div>
        <div>
          V3.1.0-EXPERIMENTAL
        </div>
      </footer>
    </div>
  );
}
