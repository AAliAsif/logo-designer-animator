import React, { useState, useEffect } from 'react';
import { Download, Play, RotateCcw, Image as ImageIcon, Video, HelpCircle, Sparkles, Loader2 } from 'lucide-react';

interface LogoPreviewProps {
  logoUrl: string | null;
  videoUrl: string | null;
  isGeneratingLogo: boolean;
  isGeneratingVideo: boolean;
  videoProgressMessage: string;
  logoError: string | null;
  videoError: string | null;
  onClear: () => void;
  onRequestPaidKey: () => void;
}

const VIDEO_STAGES = [
  'Prepping starting frame for Veo...',
  'Registering generation request...',
  'Scheduling model processing queue...',
  'Animating textures & adding motion paths...',
  'Applying cinematic lighting & volumetric effects...',
  'Rendering full 3D layout simulation...',
  'Compiling high-definition MP4 stream...',
  'Streaming video back from servers...'
];

export default function LogoPreview({
  logoUrl,
  videoUrl,
  isGeneratingLogo,
  isGeneratingVideo,
  videoProgressMessage,
  logoError,
  videoError,
  onClear,
  onRequestPaidKey,
}: LogoPreviewProps) {
  const [stageIndex, setStageIndex] = useState(0);

  // Rotate through simulated progress stages for video generation to keep the user engaged
  useEffect(() => {
    if (!isGeneratingVideo) {
      setStageIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setStageIndex((prev) => (prev < VIDEO_STAGES.length - 1 ? prev + 1 : prev));
    }, 12000); // changes stage every 12 seconds

    return () => clearInterval(interval);
  }, [isGeneratingVideo]);

  const handleDownloadLogo = () => {
    if (!logoUrl) return;
    const a = document.createElement('a');
    a.href = logoUrl;
    a.download = 'brand-logo-design.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadVideo = () => {
    if (!videoUrl) return;
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = 'animated-brand-logo.mp4';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-[#0F0F0F] border border-white/10 p-8 h-full flex flex-col justify-between relative overflow-hidden">
      {/* Absolute grid and framing borders from Artistic Flair template */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-brand -mt-[1px] -ml-[1px] z-20"></div>
      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-brand -mt-[1px] -mr-[1px] z-20"></div>
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-brand -mb-[1px] -ml-[1px] z-20"></div>
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-brand -mb-[1px] -mr-[1px] z-20"></div>

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-brand animate-pulse"></div>
            <h2 className="text-[11px] uppercase tracking-[0.25em] font-black text-white font-mono">
              CREATIVE LAB CANVAS
            </h2>
          </div>
          {(logoUrl || videoUrl) && (
            <button
              onClick={onClear}
              className="px-4 py-2 border border-white/20 hover:border-white text-[9px] uppercase tracking-widest font-black transition-all cursor-pointer bg-transparent hover:bg-white hover:text-black rounded-none"
            >
              Reset Canvas
            </button>
          )}
        </div>

        {/* Errors Block */}
        {(logoError || videoError) && (
          <div className="mb-6 space-y-3">
            {logoError && (
              <div className="p-4 bg-red-950/20 border border-red-500/30 text-red-400 text-xs rounded-none font-mono">
                <span className="font-bold">LOGO GENERATION ERROR:</span> {logoError}
                {logoError.includes('key') && (
                  <button
                    onClick={onRequestPaidKey}
                    className="mt-3 block w-full py-2 bg-red-500/20 hover:bg-red-500/35 border border-red-500/50 text-white font-black text-[10px] uppercase tracking-wider cursor-pointer text-center rounded-none"
                  >
                    Activate Paid Models in AI Studio
                  </button>
                )}
              </div>
            )}
            {videoError && (
              <div className="p-4 bg-red-950/20 border border-red-500/30 text-red-400 text-xs rounded-none font-mono">
                <span className="font-bold">VIDEO GENERATION ERROR:</span> {videoError}
                {videoError.includes('key') && (
                  <button
                    onClick={onRequestPaidKey}
                    className="mt-3 block w-full py-2 bg-red-500/20 hover:bg-red-500/35 border border-red-500/50 text-white font-black text-[10px] uppercase tracking-wider cursor-pointer text-center rounded-none"
                  >
                    Activate Paid Models in AI Studio
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 flex flex-col justify-center items-center min-h-[360px] relative">
          
          {isGeneratingLogo ? (
            <div className="flex flex-col items-center justify-center text-center space-y-4 py-8">
              {/* Spinning geometric wireframe */}
              <div className="relative w-24 h-24 flex items-center justify-center">
                <div className="absolute inset-0 border border-white/5 animate-spin duration-10000"></div>
                <div className="absolute inset-4 border border-brand/20 animate-reverse-spin"></div>
                <Loader2 className="w-8 h-8 text-brand animate-spin" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-white font-bold text-xs uppercase tracking-widest">Drafting Brand Concept</h3>
                <p className="text-[11px] text-white/50 max-w-xs leading-relaxed font-mono">
                  Our advanced design neural nets are generating vector geometry and fine-tuning typography...
                </p>
              </div>
            </div>
          ) : isGeneratingVideo ? (
            <div className="flex flex-col items-center justify-center text-center py-8 w-full">
              {/* Spinning geometric video rendering loop */}
              <div className="relative w-24 h-24 flex items-center justify-center mb-6">
                <div className="absolute inset-0 border border-white/5 rotate-45 animate-spin duration-7000"></div>
                <div className="absolute inset-3 border border-brand/30 -rotate-45 animate-reverse-spin"></div>
                <Loader2 className="w-8 h-8 text-brand animate-spin" />
              </div>

              <div className="space-y-2 w-full max-w-md">
                <div>
                  <h3 className="text-white font-bold text-xs uppercase tracking-widest">Veo Kinetic Rendering</h3>
                  <p className="text-[10px] text-white/40 max-w-xs mx-auto leading-normal font-mono">
                    Generating high-definition motion sequence frame-by-frame. This typically takes 1-2 minutes.
                  </p>
                </div>

                {/* Elegant Swiss Brutalist timeline indicator and render info */}
                <div className="border border-white/10 bg-black/40 p-5 text-left space-y-3 font-mono">
                  <div className="flex items-center justify-between text-[10px] text-brand uppercase font-bold">
                    <span>Rendering State Active</span>
                    <span className="opacity-55">Stage {stageIndex + 1} of {VIDEO_STAGES.length}</span>
                  </div>
                  <p className="text-xs text-white/90 font-bold flex items-center gap-2">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand animate-ping" />
                    {VIDEO_STAGES[stageIndex]}
                  </p>
                  
                  {/* Progress Line */}
                  <div className="w-full bg-white/10 h-[2px] relative overflow-hidden">
                    <div
                      className="bg-brand h-[2px] transition-all duration-1000 ease-out"
                      style={{ width: `${((stageIndex + 1) / VIDEO_STAGES.length) * 100}%` }}
                    />
                  </div>
                  
                  {videoProgressMessage && (
                    <span className="text-[9px] text-white/30 block leading-tight truncate">
                      Queue signal: {videoProgressMessage}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : logoUrl ? (
            <div className="w-full h-full flex flex-col md:flex-row gap-6 items-stretch">
              {/* Logo Box */}
              <div className="flex-1 flex flex-col bg-black/40 border border-white/10 p-5 justify-between min-h-[280px] relative group">
                <div className="text-[9px] text-white/40 uppercase tracking-wider font-bold mb-3 flex items-center gap-2 font-mono">
                  <ImageIcon className="w-3.5 h-3.5 text-brand" />
                  Logo Master Frame
                </div>
                <div className="flex-1 flex items-center justify-center bg-white/5 border border-white/5 p-4 relative overflow-hidden">
                  {/* Decorative corner lines on image frames */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/20"></div>
                  <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/20"></div>
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/20"></div>
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/20"></div>
                  
                  <img
                    src={logoUrl}
                    alt="Designed brand logo"
                    referrerPolicy="no-referrer"
                    className="max-h-[190px] max-w-full object-contain grayscale-0 group-hover:scale-[1.03] transition duration-300"
                  />
                </div>
                <button
                  onClick={handleDownloadLogo}
                  className="mt-4 bg-white hover:bg-brand text-black hover:text-white py-3 px-3 text-[10px] font-black uppercase tracking-widest transition-all rounded-none cursor-pointer border-none"
                >
                  Download PNG
                </button>
              </div>

              {/* Video Box */}
              <div className="flex-1 flex flex-col bg-black/40 border border-white/10 p-5 justify-between min-h-[280px] relative">
                <div className="text-[9px] text-white/40 uppercase tracking-wider font-bold mb-3 flex items-center gap-2 font-mono">
                  <Video className="w-3.5 h-3.5 text-brand" />
                  Veo Kinetic Stream
                </div>
                <div className="flex-1 flex items-center justify-center bg-white/5 border border-white/5 p-4 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/20"></div>
                  <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/20"></div>
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/20"></div>
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/20"></div>

                  {videoUrl ? (
                    <video
                      src={videoUrl}
                      controls
                      autoPlay
                      loop
                      className="max-h-[190px] max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center p-6 space-y-3 font-mono">
                      <div className="w-10 h-10 border border-white/10 flex items-center justify-center mx-auto text-white/40">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                      <p className="text-[10px] uppercase tracking-wider text-white/40">No Motion Stream</p>
                      <p className="text-[9px] text-white/30 max-w-[150px] mx-auto leading-relaxed">
                        Specify details and trigger the Veo Motion engine.
                      </p>
                    </div>
                  )}
                </div>
                {videoUrl && (
                  <button
                    onClick={handleDownloadVideo}
                    className="mt-4 bg-white hover:bg-brand text-black hover:text-white py-3 px-3 text-[10px] font-black uppercase tracking-widest transition-all rounded-none cursor-pointer border-none"
                  >
                    Download MP4
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center p-8 space-y-6 max-w-sm flex flex-col items-center">
              {/* Rotating wireframe preset from Morphic Studio design layout */}
              <div className="relative w-36 h-36 border border-white/10 flex items-center justify-center mb-2">
                <div className="absolute inset-4 border border-white/5"></div>
                <div className="w-16 h-16 border-2 border-brand flex items-center justify-center rotate-45">
                  <div className="w-6 h-6 bg-brand/10 border border-brand/50 -rotate-45 flex items-center justify-center">
                    <ImageIcon className="w-3.5 h-3.5 text-brand" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-white font-bold text-xs uppercase tracking-widest">No Active Brand assets</h3>
                <p className="text-[11px] text-white/50 leading-relaxed font-mono mt-2">
                  Initiate design draft sequence using the Left Side Panels or import local custom vectors.
                </p>
              </div>
              <div>
                <div className="inline-flex items-center gap-2 text-[8px] uppercase tracking-widest text-white/30 border border-white/10 bg-black/40 px-3 py-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                  Ready to draft
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic bottom motion status / Timeline decoration */}
        {isGeneratingVideo && (
          <div className="h-20 border-t border-white/10 bg-black/40 flex flex-col px-6 justify-center mt-6 w-full font-mono">
            <div className="flex justify-between items-end mb-2">
              <span className="text-[8px] uppercase tracking-widest text-brand font-bold">Motion Engine Active</span>
              <div className="flex gap-2">
                <div className="w-1 h-1 bg-white/20"></div>
                <div className="w-1 h-1 bg-white/20"></div>
                <div className="w-1.5 h-1.5 bg-brand animate-pulse"></div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex-1 h-[2px] bg-white/10 relative overflow-hidden">
                <div
                  className="absolute left-0 top-0 bottom-0 bg-brand"
                  style={{ width: `${((stageIndex + 1) / VIDEO_STAGES.length) * 100}%` }}
                ></div>
              </div>
              <div className="flex gap-2 ml-6">
                <div className="w-6 h-6 border border-white/20 flex items-center justify-center opacity-40">
                  <div className="w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-r-[5px] border-r-white"></div>
                </div>
                <div className="w-6 h-6 border border-brand flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white"></div>
                </div>
                <div className="w-6 h-6 border border-white/20 flex items-center justify-center opacity-40">
                  <div className="w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-l-[5px] border-l-white"></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
