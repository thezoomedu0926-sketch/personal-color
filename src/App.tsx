import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, Camera, RefreshCw, AlertCircle, Palette, Sparkles, User, CheckCircle2, XCircle } from "lucide-react";
import { PersonalColorResult } from "./types";

const REWARD_ANIMATION = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PersonalColorResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("이미지 크기가 너무 큽니다 (최대 10MB)");
        return;
      }
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPreview(base64);
      const cleanBase64 = base64.replace(/^data:image\/\w+;base64,/, "");
      setImage(cleanBase64);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "분석에 실패했습니다.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-bg-main text-text-main font-sans">
      {/* Header (Hidden when results shown in large screens to match sidebar layout) */}
      <header className={`border-b border-border-custom bg-white/50 backdrop-blur-sm sticky top-0 z-50 ${result ? 'lg:hidden' : ''}`}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
              <Palette className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-serif italic text-2xl tracking-tight">AI Report</h1>
          </div>
          {result && (
            <button
              onClick={reset}
              className="text-sm font-medium text-text-sub hover:text-accent transition-colors flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              다시 하기
            </button>
          )}
        </div>
      </header>

      <main className="min-h-[calc(100vh-73px)]">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="uploader"
              {...REWARD_ANIMATION}
              className="max-w-4xl mx-auto px-6 py-12 md:py-24 flex flex-col items-center text-center space-y-16"
            >
              <div className="space-y-6 max-w-2xl">
                <span className="inline-block px-4 py-1 bg-accent text-white rounded-full text-xs font-bold uppercase tracking-wider">Expert Analysis</span>
                <h2 className="text-5xl md:text-6xl font-serif italic tracking-tight leading-[1.05]">
                  가장 나다운 빛깔을 <br /> AI로 찾아보세요.
                </h2>
                <p className="text-text-sub text-lg font-light">
                  당신의 피부톤과 전체적인 무드를 분석하여 <br className="hidden md:block" />
                  최적의 퍼스널 컬러를 제안해드립니다.
                </p>
              </div>

              <div className="w-full max-w-lg aspect-[3/4] relative">
                <div 
                  onClick={() => !loading && fileInputRef.current?.click()}
                  className={`w-full h-full border-8 border-white rounded-[180px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] flex flex-col items-center justify-center transition-all duration-500 cursor-pointer overflow-hidden relative
                    ${preview ? '' : 'bg-[#E0E0E0]'}
                  `}
                >
                  {preview ? (
                    <img src={preview} alt="Upload Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-4 text-white">
                      <Camera className="w-12 h-12" />
                      <div className="space-y-1">
                        <p className="font-medium text-lg text-text-main">사진 선택하기</p>
                      </div>
                    </div>
                  )}
                  
                  {loading && (
                    <div className="absolute inset-0 bg-accent/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 text-white z-10">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      >
                        <RefreshCw className="w-12 h-12" />
                      </motion.div>
                      <p className="text-xl font-medium">분석 진행 중...</p>
                    </div>
                  )}
                </div>
                
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              {preview && !loading && (
                <button
                  onClick={analyzeImage}
                  className="px-16 py-4 bg-accent text-white rounded-full font-bold text-lg hover:brightness-105 transition-all hover:shadow-[0_10px_30px_rgba(146,168,209,0.3)] active:scale-95"
                >
                  분석 시작하기
                </button>
              )}

              <footer className="max-w-md pt-8">
                <p className="text-[11px] text-text-sub leading-relaxed opacity-50 uppercase tracking-widest">
                  * 조명, 화장, 필터에 따라 결과가 달라질 수 있습니다.
                </p>
              </footer>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="lg:grid lg:grid-cols-[360px_1fr] min-h-screen"
            >
              {/* Sidebar */}
              <aside className="bg-sidebar p-10 border-r border-border-custom flex flex-col justify-between">
                <div>
                  <div className="inline-block px-3 py-1 bg-accent text-white text-[10px] font-bold rounded-full mb-6 uppercase tracking-wider">Expert Analysis</div>
                  <h1 className="font-serif italic text-4xl mb-8">Image Report</h1>
                  
                  <div className="w-full aspect-[3/4] rounded-[180px] overflow-hidden border-8 border-white shadow-2xl relative mb-10">
                    <img src={preview!} alt="User photo" className="w-full h-full object-cover" />
                    <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/30 to-transparent" />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-3xl font-serif font-bold text-text-main">{result.sub_type}</h2>
                    <p className="text-text-sub text-lg">{result.season_type}</p>
                  </div>
                </div>

                <div className="mt-12 pt-10 border-t border-border-custom">
                  <p className="text-[11px] text-text-sub/60 leading-relaxed uppercase tracking-wider">
                    {result.disclaimer}
                  </p>
                </div>
              </aside>

              {/* Main Content */}
              <div className="p-8 lg:p-14 space-y-12">
                {/* Analysis Cards */}
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-white border border-border-custom rounded-xl p-8 shadow-sm">
                    <h3 className="font-serif font-bold text-xl pb-3 mb-6 border-b border-border-custom tracking-tight">Skin Tone Analysis</h3>
                    <div className="space-y-6">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-text-sub">Skin Brightness</span>
                        <div className="w-32 h-1 bg-gray-100 rounded-full relative">
                          <div className="absolute top-0 left-0 h-full bg-accent rounded-full" style={{ width: '75%' }} />
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-text-sub">Cool / Warm</span>
                        <div className="w-32 h-1 bg-gray-100 rounded-full relative overflow-hidden">
                          <div className={`absolute top-0 h-full rounded-full transition-all duration-500 ${result.tone_direction === 'cool' ? 'left-0 bg-blue-300 w-full' : result.tone_direction === 'warm' ? 'left-0 bg-orange-200 w-full' : 'left-0 bg-gray-300 w-full'}`} />
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-text-sub">Contrast</span>
                        <span className="font-medium">{result.analysis.contrast}</span>
                      </div>
                    </div>
                    <p className="mt-8 text-sm leading-relaxed text-text-sub">
                      {result.analysis.skin_tone} {result.analysis.overall_impression}
                    </p>
                  </div>

                  <div className="bg-white border border-border-custom rounded-xl p-8 shadow-sm">
                    <h3 className="font-serif font-bold text-xl pb-3 mb-6 border-b border-border-custom tracking-tight">Style Overview</h3>
                    <div className="space-y-4">
                      <p className="text-2xl font-serif italic text-text-main leading-tight">
                        "{result.summary}"
                      </p>
                      <div className="pt-4 space-y-3">
                        <p className="text-sm font-bold text-accent uppercase tracking-widest flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-accent rounded-full" /> Advice
                        </p>
                        <p className="text-sm leading-relaxed text-text-sub">
                          {result.style_tip}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recommended Palette */}
                <div className="space-y-8">
                  <h3 className="font-serif font-bold text-xl pb-3 border-b border-border-custom tracking-tight inline-block">Recommended Palette</h3>
                  <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                    {result.recommended_colors.slice(0, 8).map((color, idx) => (
                      <div key={idx} className="group">
                        <div 
                          className="w-full h-12 rounded shadow-sm mb-2 transition-transform group-hover:scale-105"
                          style={{ backgroundColor: color.hex }}
                        />
                        <div className="text-[10px] text-text-sub text-center leading-tight">
                          {color.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Styling & Avoid Cards */}
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-white border border-border-custom rounded-xl p-8 shadow-sm">
                    <h3 className="font-serif font-bold text-xl pb-3 mb-6 border-b border-border-custom tracking-tight">Styling Guide</h3>
                    <div className="space-y-5">
                      <div>
                        <span className="text-[11px] font-bold text-accent uppercase tracking-[0.2em] block mb-1">LIP</span>
                        <p className="text-sm font-medium">{result.makeup_recommendations.lip.join(', ')}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-accent uppercase tracking-[0.2em] block mb-1">HAIR</span>
                        <p className="text-sm font-medium">{result.hair_recommendations.join(', ')}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-accent uppercase tracking-[0.2em] block mb-1">FASHION</span>
                        <p className="text-sm font-medium">{result.fashion_recommendations.join(', ')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#FFF9F9] border border-red-100 rounded-xl p-8 shadow-sm">
                    <h3 className="font-serif font-bold text-xl pb-3 mb-6 border-b border-red-100 tracking-tight text-red-800">Avoid Colors</h3>
                    <div className="flex flex-wrap gap-3 mb-6">
                      {result.avoid_colors.map((color, idx) => (
                        <div 
                          key={idx} 
                          className="w-8 h-8 rounded-full border border-white shadow-sm" 
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-red-600/80">
                      {result.avoid_colors.map(c => c.reason).join(' ')}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center pt-8">
                  <button
                    onClick={reset}
                    className="px-8 py-3 border border-border-custom rounded-full text-sm font-medium text-text-sub hover:bg-white transition-all flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    새로운 사진 분석하기
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
