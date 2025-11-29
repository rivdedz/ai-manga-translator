import React, { useState } from 'react';
import { TranslationBlock } from '../types';

interface InteractiveImageProps {
  imageUrl: string;
  blocks: TranslationBlock[];
}

const InteractiveImage: React.FC<InteractiveImageProps> = ({ imageUrl, blocks }) => {
  const [activeBlockId, setActiveBlockId] = useState<number | null>(null);

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      // Using lighter, distinct colors for better visibility on B&W manga
      case 'dialogue': return 'border-cyan-300 bg-cyan-400/20'; 
      case 'narration': return 'border-fuchsia-300 bg-fuchsia-400/20';
      case 'sfx': return 'border-amber-300 bg-amber-400/20';
      case 'sign': return 'border-emerald-300 bg-emerald-400/20';
      default: return 'border-indigo-300 bg-indigo-400/20';
    }
  };

  return (
    <div className="relative inline-block w-full max-w-4xl mx-auto shadow-2xl rounded-lg overflow-hidden bg-slate-900 group/image">
      <img 
        src={imageUrl} 
        alt="Analyzed Manga" 
        className="w-full h-auto block select-none"
      />
      
      {blocks.map((block) => {
        // block.box_2d is [ymin, xmin, ymax, xmax] on a 1000 scale
        // Convert to percentage
        const top = (block.box_2d[0] / 1000) * 100;
        const left = (block.box_2d[1] / 1000) * 100;
        const height = ((block.box_2d[2] - block.box_2d[0]) / 1000) * 100;
        const width = ((block.box_2d[3] - block.box_2d[1]) / 1000) * 100;

        const isActive = activeBlockId === block.id;

        return (
          <div
            key={block.id}
            className={`absolute z-10 ${isActive ? 'z-50' : ''}`}
            style={{
              top: `${top}%`,
              left: `${left}%`,
              height: `${height}%`,
              width: `${width}%`,
            }}
            onMouseEnter={() => setActiveBlockId(block.id)}
            onMouseLeave={() => setActiveBlockId(null)}
          >
            {/* Hit Box Visual - Always visible (opacity-40), brighter on hover */}
            <div 
              className={`
                w-full h-full rounded border-dashed transition-all duration-200 cursor-help
                ${getCategoryColor(block.category)}
                ${isActive ? 'opacity-90 border-2 shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'opacity-40 border hover:opacity-70'}
              `} 
            />

            {/* Tooltip */}
            {isActive && (
              <div 
                className={`
                  absolute w-72 p-0 bg-white rounded-xl shadow-2xl text-left border border-slate-100 pointer-events-none
                  transform transition-all duration-200 ease-out flex flex-col overflow-hidden
                  ${left > 60 ? 'right-full mr-3' : 'left-full ml-3'} 
                  ${top > 80 ? 'bottom-0' : 'top-0'}
                `}
                style={{ minWidth: '240px', zIndex: 100 }}
              >
                {/* Header */}
                <div className={`px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between`}>
                   <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                     <span className={`w-2 h-2 rounded-full ${block.category === 'dialogue' ? 'bg-cyan-400' : 'bg-indigo-400'}`}></span>
                     {block.category}
                   </span>
                   <span className="text-[10px] font-mono text-slate-300">#{block.id}</span>
                </div>
                
                {/* Content */}
                <div className="p-4 bg-white">
                  <p className="text-slate-900 font-medium leading-relaxed text-[15px]">
                    {block.text_translated}
                  </p>

                  {block.text_romaji && (
                    <p className="mt-2 text-sm text-slate-500 italic font-medium border-t border-slate-100 pt-2">
                      {block.text_romaji}
                    </p>
                  )}
                  
                  {block.notes && (
                    <div className="mt-3 flex items-start gap-2 bg-amber-50 p-2 rounded-lg text-amber-800 text-xs border border-amber-100">
                      <svg className="w-4 h-4 flex-shrink-0 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      {block.notes}
                    </div>
                  )}
                </div>
                
                {/* Original Text Footer */}
                <div className="bg-slate-900 px-4 py-2 border-t border-slate-800">
                   <p className="text-xs text-slate-400 font-mono">
                     {block.text_original}
                   </p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default InteractiveImage;