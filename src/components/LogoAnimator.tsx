import React, { useState } from 'react';
import { Film, Play, Sliders, Sparkles } from 'lucide-react';
import { VideoGenerationParams } from '../types';

interface LogoAnimatorProps {
  onAnimate: (params: VideoGenerationParams) => void;
  isLoading: boolean;
  hasLogo: boolean;
}

const ANIMATION_PRESETS = [
  {
    id: 'ambient',
    name: 'Particle Aura',
    prompt: 'A gentle, cinematic cinematic zoom-in. Soft, golden dust particles drift gracefully around the logo with elegant ambient lighting and a subtle bokeh background.',
    desc: 'Soft, floating golden particle fields & ambient lights'
  },
  {
    id: 'kinetic',
    name: '3D Camera Orbit',
    prompt: 'A sleek, professional 3D camera pan. The logo starts at an angle and rotates smoothly to the center. Elegant, soft silver backlighting and a clean studio floor reflection.',
    desc: 'Perspective camera rotation & reflection sweeps'
  },
  {
    id: 'reveal',
    name: 'Neon Ripple',
    prompt: 'A cyberpunk, high-energy neon shockwave ripple. Electric blue and hot pink pulses radiate outwards from the logo. Glowing energy trails ignite the lines of the icon.',
    desc: 'Kinetic energy shocks & wireframe light ignitions'
  },
  {
    id: 'liquid',
    name: 'Liquid Reveal',
    prompt: 'A fluid, elegant liquid paint splash. Silk-like organic waves of clean fluid flow smoothly across the screen, parting gracefully to reveal the pristine logo in the center.',
    desc: 'Fluid silk waveforms & custom luxury reveals'
  },
];

export default function LogoAnimator({ onAnimate, isLoading, hasLogo }: LogoAnimatorProps) {
  const [params, setParams] = useState<VideoGenerationParams>({
    animationPrompt: ANIMATION_PRESETS[0].prompt,
    aspectRatio: '16:9',
    style: 'ambient',
  });

  const selectPreset = (preset: typeof ANIMATION_PRESETS[0]) => {
    setParams({
      ...params,
      style: preset.id,
      animationPrompt: preset.prompt,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasLogo) return;
    onAnimate(params);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      {!hasLogo && (
        <div className="p-4 bg-brand/5 border border-brand/20 text-brand text-xs leading-relaxed text-center font-mono">
          ▲ IDENTITY LOGO REQUIRED. Draft a logo or upload a custom asset before using the motion engine.
        </div>
      )}

      {/* Style presets */}
      <div>
        <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-3 flex items-center gap-1.5 font-bold">
          <Sliders className="w-3.5 h-3.5 text-brand" />
          Motion Style profile
        </label>
        <div className="grid grid-cols-2 gap-2">
          {ANIMATION_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={isLoading || !hasLogo}
              onClick={() => selectPreset(p)}
              className={`p-3 text-left transition-all duration-200 cursor-pointer rounded-none border ${
                params.style === p.id && hasLogo
                  ? 'border-brand bg-brand/5 text-brand font-bold'
                  : 'border-white/10 bg-white/5 text-white/50 hover:text-white hover:border-white/20'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <div className="font-bold text-[10px] uppercase tracking-wider">{p.name}</div>
              <div className="text-[10px] opacity-60 leading-tight mt-1 font-mono">{p.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Animation Prompt */}
      <div className="space-y-1.5">
        <label className="block text-[9px] uppercase tracking-widest text-white/40 flex items-center gap-1.5 font-bold">
          <Sparkles className="w-3.5 h-3.5 text-brand" />
          Kinetic Prompt & choreography directions
        </label>
        <textarea
          value={params.animationPrompt}
          onChange={(e) => setParams({ ...params, animationPrompt: e.target.value, style: 'custom' })}
          required
          rows={3}
          disabled={isLoading || !hasLogo}
          placeholder="Describe how the logo should animate (e.g. logo rotates 360 degrees while gold particles float elegantly...)"
          className="w-full bg-white/5 border border-white/10 p-4 h-24 text-sm focus:outline-none focus:border-brand text-white placeholder-white/20 rounded-none resize-none leading-relaxed transition-all disabled:opacity-40"
        />
      </div>

      {/* Aspect Ratio */}
      <div>
        <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-3 flex items-center gap-1.5 font-bold">
          <Film className="w-3.5 h-3.5 text-brand" />
          Render Aspect Ratio
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(['16:9', '9:16'] as const).map((ar) => (
            <button
              key={ar}
              type="button"
              disabled={isLoading || !hasLogo}
              onClick={() => setParams({ ...params, aspectRatio: ar })}
              className={`p-3 border font-bold text-[10px] transition-all cursor-pointer flex flex-col items-center justify-center gap-1 rounded-none ${
                params.aspectRatio === ar && hasLogo
                  ? 'border-brand bg-brand/5 text-brand'
                  : 'border-white/10 bg-white/5 text-white/50 hover:border-white/20'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <span className="uppercase tracking-wider">{ar === '16:9' ? '16:9 Landscape' : '9:16 Portrait'}</span>
              <span className="text-[9px] opacity-50 font-normal font-mono">
                {ar === '16:9' ? 'Wide cinema mode' : 'Vertical feed mode'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !hasLogo || !params.animationPrompt.trim()}
        className="w-full bg-white hover:bg-brand text-black hover:text-white py-4 px-4 text-xs font-black uppercase tracking-[0.3em] transition-all duration-300 rounded-none shadow-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Play className="w-4 h-4 fill-current" />
        {isLoading ? 'RENDERING SEQUENCE...' : 'RENDER KINETIC MOTION'}
      </button>
    </form>
  );
}
