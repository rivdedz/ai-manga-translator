import React from 'react';
import { TranslationBlock } from '../types';

interface ResultCardProps {
  block: TranslationBlock;
}

const ResultCard: React.FC<ResultCardProps> = ({ block }) => {
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'dialogue': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'narration': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'ui': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'sign': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'sfx': return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">#{block.id}</span>
            <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${getCategoryColor(block.category)}`}>
            {block.category}
            </span>
        </div>
        {block.notes && (
          <div className="group relative">
             <span className="cursor-help text-slate-400 hover:text-slate-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
             </span>
             <div className="absolute right-0 top-6 w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
               {block.notes}
             </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1 block">Original</label>
          <div className="text-slate-700 font-medium leading-relaxed bg-slate-50 p-2 rounded border border-slate-100 break-words">
            {block.text_original}
          </div>
        </div>
        
        <div>
           <label className="text-xs font-semibold text-indigo-500 uppercase tracking-wide mb-1 block">Translation</label>
           <div className="text-indigo-900 font-medium leading-relaxed p-2 rounded bg-indigo-50/50 border border-indigo-100 break-words">
             {block.text_translated}
           </div>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
