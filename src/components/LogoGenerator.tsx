import React, { useState } from 'react';
import { Sparkles, Building2, Palette, Image as ImageIcon, HelpCircle } from 'lucide-react';
import { LogoGenerationParams } from '../types';

interface LogoGeneratorProps {
  onGenerate: (params: LogoGenerationParams) => void;
  isLoading: boolean;
}

const STYLES = [
  { id: 'swiss', name: 'Swiss Modern', desc: 'Bold, asymmetric grid focus, flat values' },
  { id: 'minimalist', name: 'Minimalist Line', desc: 'Brutalist weights & high-contrast negative space' },
  { id: 'vintage', name: 'Neo-Retro Emblem', desc: 'Craft precision with textured, geometric line-work' },
  { id: 'futuristic', name: 'Avant Garde', desc: 'Sleek, futuristic abstract glyph structures' },
];

const PRESETS = [
  {
    companyName: 'Aetheris',
    description: 'A sustainable aerospace tech company building electric aircraft. Use brutalist line weights, clean aerospace geometry, and gold accents.',
    industry: 'Aerospace & Propulsion',
    colors: 'Charcoal, gold, and titanium white',
    style: 'futuristic',
    size: '1K' as const,
    aspectRatio: '1:1' as const,
  },
  {
    companyName: 'Lumina Coffee',
    description: 'An artisanal specialty coffee roastery focusing on sun-dried light roasts. Hyper-minimalist bird silhouette ascending into a golden circle.',
    industry: 'Specialty Coffee',
    colors: 'Charcoal, warm oat, and matte gold',
    style: 'swiss',
    size: '1K' as const,
    aspectRatio: '1:1' as const,
  },
  {
    companyName: 'Chronos Lab',
    description: 'A high-end chronometer workshop blending Swiss precision with modern avant garde typography.',
    industry: 'Luxury Horology',
    colors: 'Obsidian black and silver',
    style: 'minimalist',
    size: '1K' as const,
    aspectRatio: '1:1' as const,
  }
];

export default function LogoGenerator({ onGenerate, isLoading }: LogoGeneratorProps) {
  const [params, setParams] = useState<LogoGenerationParams>({
    companyName: '',
    description: '',
    industry: '',
    colors: '',
    style: 'swiss',
    size: '1K',
    aspectRatio: '1:1',
  });

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setParams(preset);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!params.description.trim()) return;
    onGenerate(params);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      {/* Presets Row */}
      <div>
        <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-2 font-mono">
          00 / Inspiration Catalog
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p, i) => (
            <button
              key={i}
              type="button"
              disabled={isLoading}
              onClick={() => applyPreset(p)}
              className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-none border border-white/10 text-white/60 hover:text-brand hover:border-brand bg-transparent font-mono transition-colors cursor-pointer disabled:opacity-50"
            >
              ✦ {p.companyName}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Company Name */}
        <div className="space-y-1.5">
          <label className="block text-[9px] uppercase tracking-widest text-white/40 flex items-center gap-1.5 font-bold">
            <Building2 className="w-3.5 h-3.5 text-brand" />
            Company / Brand Name
          </label>
          <input
            type="text"
            value={params.companyName}
            onChange={(e) => setParams({ ...params, companyName: e.target.value })}
            placeholder="e.g. Lumina Coffee"
            disabled={isLoading}
            className="w-full bg-white/5 border border-white/10 p-3 text-sm focus:outline-none focus:border-brand text-white placeholder-white/20 rounded-none transition-all"
          />
        </div>

        {/* Industry */}
        <div className="space-y-1.5">
          <label className="block text-[9px] uppercase tracking-widest text-white/40 flex items-center gap-1.5 font-bold">
            <HelpCircle className="w-3.5 h-3.5 text-brand" />
            Industry Segment
          </label>
          <input
            type="text"
            value={params.industry}
            onChange={(e) => setParams({ ...params, industry: e.target.value })}
            placeholder="e.g. Technology, Coffee"
            disabled={isLoading}
            className="w-full bg-white/5 border border-white/10 p-3 text-sm focus:outline-none focus:border-brand text-white placeholder-white/20 rounded-none transition-all"
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="block text-[9px] uppercase tracking-widest text-white/40 flex items-center gap-1.5 font-bold">
          <Sparkles className="w-3.5 h-3.5 text-brand" />
          The Vision / Description
        </label>
        <textarea
          value={params.description}
          onChange={(e) => setParams({ ...params, description: e.target.value })}
          required
          rows={3}
          placeholder="e.g. A hyper-minimalist bird silhouette ascending into a golden circle. Use brutalist line weights and a high-contrast palette."
          disabled={isLoading}
          className="w-full bg-white/5 border border-white/10 p-4 h-24 text-sm focus:outline-none focus:border-brand text-white placeholder-white/20 rounded-none resize-none leading-relaxed transition-all"
        />
      </div>

      {/* Colors */}
      <div className="space-y-1.5">
        <label className="block text-[9px] uppercase tracking-widest text-white/40 flex items-center gap-1.5 font-bold">
          <Palette className="w-3.5 h-3.5 text-brand" />
          Color Palette Specification
        </label>
        <input
          type="text"
          value={params.colors}
          onChange={(e) => setParams({ ...params, colors: e.target.value })}
          placeholder="e.g. Charcoal gray and warm brass gold"
          disabled={isLoading}
          className="w-full bg-white/5 border border-white/10 p-3 text-sm focus:outline-none focus:border-brand text-white placeholder-white/20 rounded-none transition-all"
        />
      </div>

      {/* Style Chooser */}
      <div>
        <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-3 font-bold">
          Style Profile / Aesthetic Profile
        </label>
        <div className="grid grid-cols-2 gap-2">
          {STYLES.map((styleObj) => (
            <button
              key={styleObj.id}
              type="button"
              disabled={isLoading}
              onClick={() => setParams({ ...params, style: styleObj.id })}
              className={`p-3 text-left transition-all duration-200 cursor-pointer rounded-none border ${
                params.style === styleObj.id
                  ? 'border-brand bg-brand/5 text-brand'
                  : 'border-white/10 bg-white/5 text-white/60 hover:border-white/30 hover:text-white'
              }`}
            >
              <div className="font-bold text-[10px] uppercase tracking-wider">{styleObj.name}</div>
              <div className="text-[10px] opacity-60 leading-tight mt-1 font-mono">{styleObj.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Size and Aspect Ratio Selectors */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-2 font-bold">
            Resolution Scale
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['1K', '2K', '4K'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                disabled={isLoading}
                onClick={() => setParams({ ...params, size: sz })}
                className={`py-2 border text-[10px] font-mono tracking-wider transition-all cursor-pointer rounded-none ${
                  params.size === sz
                    ? 'border-brand bg-brand/10 text-brand font-black'
                    : 'border-white/10 bg-white/5 text-white/50 hover:text-white'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-2 font-bold">
            Frame Aspect Ratio
          </label>
          <select
            value={params.aspectRatio}
            onChange={(e) => setParams({ ...params, aspectRatio: e.target.value as any })}
            disabled={isLoading}
            className="w-full bg-white/5 border border-white/10 p-2 text-xs focus:outline-none focus:border-brand text-white rounded-none transition-all cursor-pointer"
          >
            <option value="1:1" className="bg-bg-base">1:1 Standard Square</option>
            <option value="4:3" className="bg-bg-base">4:3 Aspect</option>
            <option value="16:9" className="bg-bg-base">16:9 Cinema Wide</option>
            <option value="3:4" className="bg-bg-base">3:4 Poster Portrait</option>
          </select>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !params.description.trim()}
        className="w-full bg-white hover:bg-brand text-black hover:text-white py-4 px-4 text-xs font-black uppercase tracking-[0.3em] transition-all duration-300 rounded-none shadow-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Sparkles className="w-4 h-4" />
        {isLoading ? 'GENERATING IDENTITY...' : 'GENERATE IDENTITY'}
      </button>
    </form>
  );
}

