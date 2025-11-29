import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import SettingsPanel from './components/SettingsPanel';
import InteractiveImage from './components/InteractiveImage';
import { TranslationResult, TargetLanguage } from './types';
import { analyzeImage } from './services/geminiService';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [targetLang, setTargetLang] = useState<string>(TargetLanguage.ENGLISH);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Clean up object URL on unmount or change
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageSelected = useCallback(async (file: File) => {
    // Reset previous state
    setResult(null);
    setError(null);
    setShowSettings(false);
    
    // Set new image
    setImageFile(file);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);

    // Auto-analyze
    await processImage(file, targetLang);
  }, [targetLang]);

  const processImage = async (file: File, lang: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const analysis = await analyzeImage(file, lang);
      setResult(analysis);
    } catch (err: any) {
      setError(err.message || "Failed to process image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLangChange = (lang: string) => {
    setTargetLang(lang);
    if (imageFile && !isLoading) {
      processImage(imageFile, lang);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <div className="bg-white border-b border-slate-200 py-3 px-4 sm:px-6 lg:px-8 shadow-sm z-10 sticky top-16">
         <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => document.getElementById('file-upload-hidden')?.click()}
                disabled={isLoading}
                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Translating...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                    Upload New Image
                  </>
                )}
              </button>
              <input
                 id="file-upload-hidden"
                 type="file"
                 className="hidden"
                 accept="image/*"
                 onChange={(e) => e.target.files?.[0] && handleImageSelected(e.target.files[0])}
              />
              
              {result && (
                <div className="text-sm text-slate-500 font-medium hidden sm:block">
                  {result.blocks.length} text blocks found
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
               <button 
                 onClick={() => setShowSettings(!showSettings)}
                 className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${showSettings ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'}`}
               >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                 Settings
               </button>
            </div>
         </div>
      </div>

      {showSettings && (
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-4 animate-in slide-in-from-top-2">
           <div className="max-w-7xl mx-auto">
             <div className="max-w-md ml-auto">
               <SettingsPanel 
                  selectedLang={targetLang} 
                  onLangChange={handleLangChange}
                  disabled={isLoading}
                />
             </div>
           </div>
        </div>
      )}

      <main className="flex-grow w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center">
        {error && (
            <div className="max-w-2xl w-full bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex items-start gap-3 mb-6">
              <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <div>
                <h3 className="font-semibold">Analysis Failed</h3>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
        )}

        {!imagePreview ? (
           <div className="max-w-xl w-full mt-12">
             <ImageUploader onImageSelected={handleImageSelected} isLoading={isLoading} />
             <p className="text-center text-slate-400 mt-8 text-sm">
                Upload a manga page or comic strip. The AI will detect text, speech bubbles, and SFX, providing context-aware translations when you hover over them.
             </p>
           </div>
        ) : (
          <div className="relative w-full flex justify-center">
             {isLoading && !result ? (
               <div className="relative w-full max-w-4xl mx-auto rounded-lg overflow-hidden bg-slate-900 shadow-xl min-h-[600px] flex flex-col items-center justify-center">
                  <img src={imagePreview} className="absolute inset-0 w-full h-full object-contain opacity-30 blur-sm" alt="Processing" />
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                    <h3 className="text-xl font-bold text-white mb-2">Analyzing Manga Page...</h3>
                    <p className="text-indigo-200">Detecting text regions and translating context</p>
                  </div>
               </div>
             ) : (
                <InteractiveImage imageUrl={imagePreview} blocks={result?.blocks || []} />
             )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;