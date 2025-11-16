import React, { useState, useCallback, useEffect } from 'react';
import { GRADE_LEVELS } from './constants';
import { getFormulaExplanation } from './services/geminiService';
import ResultDisplay from './components/ResultDisplay';
import LoadingSpinner from './components/LoadingSpinner';

// TypeScript declaration for the aistudio object
// Fix: Use a named interface 'AIStudio' to avoid declaration conflicts with other global types.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio: AIStudio;
  }
}

const MathIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.93 4.22c.2-.22.45-.37.71-.44.26-.07.53-.07.79.02.24.08.47.23.64.43.19.2.32.45.38.71s.02.53-.1.79c-.11.26-.3.48-.54.64-.22.17-.49.27-.76.29-.27.02-.54-.03-.79-.15-.25-.12-.46-.3-.6-.54s-.22-.51-.18-.79c.04-.28.18-.54.39-.75zm6.86 11.64c-.18.18-.42.29-.68.32-.26.03-.52-.02-.75-.13-.23-.11-.43-.28-.57-.5-.14-.22-.22-.47-.22-.73s.06-.52.2-.75c.14-.23.34-.41.57-.52.23-.11.49-.16.75-.13.26.03.5.14.68.32.18.18.29.42.32.68.03.26-.02.52-.13.75-.11.23-.28.43-.5.57-.22.14-.47.22-.73.22h-.01zm-5.86-6.19l-1.06 1.06-2.12-2.12 1.06-1.06c.2-.2.45-.29.71-.29s.51.1.71.29l.35.35c.2.2.29.45.29.71s-.1.51-.29.71zm-1.41 2.83l2.12 2.12-1.06 1.06c-.2.2-.45.29-.71.29s-.51-.1-.71-.29l-.35-.35c-.2-.2-.29-.45-.29-.71s.1-.51.29-.71l1.06-1.06zM15 8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
  </svg>
);

const App: React.FC = () => {
  const [grade, setGrade] = useState<string>('고1');
  const [formulaInput, setFormulaInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isApiKeySet, setIsApiKeySet] = useState<boolean>(false);

  // Check for API key on initial load
  useEffect(() => {
    const checkApiKey = async () => {
      try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsApiKeySet(hasKey);
      } catch (e) {
        console.error("Error checking for API key:", e);
        setIsApiKeySet(false); // Assume no key if check fails
      }
    };
    checkApiKey();
  }, []);

  const handleSelectApiKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      // Assume success after dialog opens to avoid race conditions.
      setIsApiKeySet(true);
      setError(null);
    } catch (e) {
      console.error("Error opening API key selection:", e);
      setError("API 키 선택 창을 여는 데 실패했습니다.");
    }
  };

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!formulaInput.trim()) {
      setError('궁금한 수학 공식이나 개념을 입력해주세요.');
      return;
    }
    
    setIsLoading(true);
    setResult('');
    setError(null);
    
    try {
      const explanation = await getFormulaExplanation(grade, formulaInput);
      setResult(explanation);
    } catch (apiError) {
      if (apiError instanceof Error && apiError.message.includes('Requested entity was not found')) {
        setError('API 키가 유효하지 않거나 설정되지 않았습니다. 다시 선택해주세요.');
        setIsApiKeySet(false); // Reset key state to show the selection screen
      } else {
        setError(apiError instanceof Error ? `API 오류: ${apiError.message}` : '알 수 없는 오류가 발생했습니다.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [grade, formulaInput]);

  if (!isApiKeySet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center items-center p-4 font-sans">
        <div className="max-w-xl text-center bg-white/70 backdrop-blur-sm p-8 md:p-12 rounded-2xl shadow-lg border border-slate-200">
          <MathIcon className="w-16 h-16 text-blue-600 mx-auto mb-6" />
          <h1 className="text-3xl font-extrabold text-slate-900 mb-4">
            시작하기 전에
          </h1>
          <p className="text-slate-600 mb-6">
            '수학 공식 탐험가'를 사용하려면 Gemini API 키가 필요합니다. 아래 버튼을 클릭하여 API 키를 선택하거나 설정해주세요.
          </p>
          <p className="text-sm text-slate-500 mb-8">
            API 사용량에 대한 요금이 부과될 수 있습니다. 자세한 내용은 <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">Gemini API 결제 정보</a>를 확인하세요.
          </p>
          <button
            onClick={handleSelectApiKey}
            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            API 키 선택하기
          </button>
          {error && <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">{error}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 font-sans text-slate-800">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10 md:mb-16">
          <div className="flex justify-center items-center gap-4">
            <MathIcon className="w-12 h-12 text-blue-600" />
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
              수학 공식 탐험가
            </h1>
          </div>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            어려운 수학 공식, AI 튜터에게 물어보세요! 학년에 맞춰 쉽고 명확하게 설명해 드립니다.
          </p>
        </header>

        <main className="max-w-3xl mx-auto">
          <div className="bg-white/70 backdrop-blur-sm p-6 md:p-8 rounded-2xl shadow-lg border border-slate-200">
            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-6">
                <label className="block text-lg font-bold mb-3 text-slate-700">1. 학년을 선택하세요</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {GRADE_LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setGrade(level)}
                      className={`px-3 py-2 text-sm md:text-base font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                        grade === level 
                        ? 'bg-blue-600 text-white shadow-md scale-105' 
                        : 'bg-white text-slate-700 hover:bg-blue-100 border border-slate-300'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="formula-input" className="block text-lg font-bold mb-3 text-slate-700">
                  2. 공식이나 개념을 입력하세요
                </label>
                <div className="relative">
                  <input
                    id="formula-input"
                    type="text"
                    value={formulaInput}
                    onChange={(e) => setFormulaInput(e.target.value)}
                    placeholder="예: 피타고라스의 정리, 근의 공식"
                    className="w-full px-4 py-3 text-base border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-slate-400 disabled:cursor-not-allowed transform hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {isLoading ? '분석 중...' : '설명 보기'}
                {!isLoading && (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            </form>
          </div>
          
          <div className="mt-8 min-h-[10rem]">
            {isLoading && <LoadingSpinner />}
            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">{error}</div>}
            {result && !isLoading && !error && <ResultDisplay content={result} />}
            {!isLoading && !error && !result && (
              <div className="text-center p-8 bg-white/50 rounded-lg border-2 border-dashed border-slate-300">
                <p className="text-slate-500">결과가 여기에 표시됩니다.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;