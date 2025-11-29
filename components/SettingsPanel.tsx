import React from 'react';
import { TargetLanguage } from '../types';

interface SettingsPanelProps {
  selectedLang: string;
  onLangChange: (lang: string) => void;
  disabled: boolean;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ selectedLang, onLangChange, disabled }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Configuration</h2>
      
      <div className="space-y-4">
        <div>
          <label htmlFor="language" className="block text-sm font-medium text-slate-600 mb-2">
            Target Language
          </label>
          <div className="relative">
            <select
              id="language"
              value={selectedLang}
              onChange={(e) => onLangChange(e.target.value)}
              disabled={disabled}
              className="w-full appearance-none bg-slate-50 border border-slate-300 text-slate-700 py-2.5 px-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:opacity-50"
            >
              {Object.values(TargetLanguage).map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">
           The AI will auto-detect the source text language.
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
