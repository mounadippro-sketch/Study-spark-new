import React, { useState } from 'react';
import { LessonContent, LessonScene } from '../types';
import { ArrowLeft, Check, X, ChevronRight, PlayCircle, Sparkles, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface LessonViewProps {
  content: LessonContent;
  onBack: () => void;
  onComplete: () => void;
}

const LessonView: React.FC<LessonViewProps> = ({ content, onBack, onComplete }) => {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{correct: boolean, text: string} | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const scene = content.scenes[sceneIndex];
  const isLastScene = sceneIndex === content.scenes.length - 1;

  // Reset state when changing slides
  const nextScene = () => {
    if (isLastScene) {
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      setTimeout(onComplete, 2000);
    } else {
      setSceneIndex(prev => prev + 1);
      setSelectedOption(null);
      setQuizFeedback(null);
      setVideoPlaying(false);
    }
  };

  const handleQuizSubmit = () => {
    if (selectedOption === null || !scene.interactionData) return;
    
    const isCorrect = selectedOption === scene.interactionData.correctIndex;
    setQuizFeedback({
      correct: isCorrect,
      text: isCorrect 
        ? (scene.interactionData.feedback || "Great Job!") 
        : "Not quite, try again!"
    });

    if (isCorrect) {
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
    }
  };

  // Helper to render visuals
  const renderVisual = (desc: string) => {
    // Using a reliable seed-based image service
    const seed = desc.replace(/\s+/g, '-').toLowerCase() + sceneIndex;
    const url = `https://picsum.photos/seed/${seed}/800/450`;
    
    return (
      <div className="w-full h-64 md:h-80 bg-gray-100 rounded-3xl overflow-hidden shadow-inner relative group">
        <img 
          src={url} 
          alt={desc} 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
        />
        {scene.type === 'video' && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
             {!videoPlaying ? (
               <button 
                onClick={() => setVideoPlaying(true)}
                className="bg-white/20 backdrop-blur-md p-6 rounded-full hover:bg-white/30 transition-all transform hover:scale-110"
               >
                 <PlayCircle className="text-white w-16 h-16 fill-white/20" />
               </button>
             ) : (
               <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur text-white p-3 rounded-xl text-center animate-pulse">
                 <Sparkles className="inline mr-2 w-4 h-4 text-yellow-400" />
                 Simulating Animation: "{desc}"
               </div>
             )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-spark-background flex flex-col">
      {/* Top Bar */}
      <div className="p-4 flex items-center justify-between bg-white shadow-sm z-10">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex-1 px-4">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-spark-primary transition-all duration-500"
              style={{ width: `${((sceneIndex + 1) / content.scenes.length) * 100}%` }}
            />
          </div>
        </div>
        <div className="font-display font-bold text-spark-primary">
          {sceneIndex + 1}/{content.scenes.length}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px]">
          
          {/* Visual Side */}
          <div className="md:w-1/2 p-6 bg-gray-50 flex flex-col justify-center">
            {renderVisual(scene.visualDescription)}
            {scene.type === 'video' && videoPlaying && (
              <p className="mt-4 text-sm text-gray-500 italic text-center">
                *Voiceover active*: {scene.content.substring(0, 50)}...
              </p>
            )}
          </div>

          {/* Content Side */}
          <div className="md:w-1/2 p-8 flex flex-col">
            <div className="flex-1">
              <span className="inline-block px-3 py-1 rounded-full bg-spark-secondary/10 text-spark-secondary text-xs font-bold uppercase tracking-wider mb-4">
                {scene.type}
              </span>
              <h2 className="text-3xl font-display font-bold text-gray-800 mb-4">
                {scene.title}
              </h2>
              <div className="text-lg text-gray-600 leading-relaxed mb-8">
                {scene.content}
              </div>

              {/* Interaction Area */}
              {(scene.type === 'quiz' || scene.type === 'interactive') && scene.interactionData && (
                <div className="space-y-3">
                  {scene.interactionData.options?.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        if (!quizFeedback?.correct) {
                           setSelectedOption(idx);
                           setQuizFeedback(null);
                        }
                      }}
                      disabled={quizFeedback?.correct}
                      className={`w-full p-4 rounded-xl text-left border-2 transition-all flex justify-between items-center ${
                        selectedOption === idx 
                          ? quizFeedback 
                            ? quizFeedback.correct 
                              ? 'border-green-500 bg-green-50 text-green-700'
                              : 'border-red-500 bg-red-50 text-red-700'
                            : 'border-spark-primary bg-spark-primary/5 text-spark-primary'
                          : 'border-gray-200 hover:border-spark-primary/50'
                      }`}
                    >
                      <span className="font-semibold">{opt}</span>
                      {selectedOption === idx && quizFeedback && (
                        quizFeedback.correct ? <Check size={20} /> : <X size={20} />
                      )}
                    </button>
                  ))}
                  
                  {quizFeedback && (
                    <div className={`p-3 rounded-lg text-sm font-bold ${quizFeedback.correct ? 'text-green-600' : 'text-red-600'}`}>
                      {quizFeedback.text}
                    </div>
                  )}

                  {!quizFeedback?.correct && selectedOption !== null && (
                    <button 
                      onClick={handleQuizSubmit}
                      className="w-full bg-spark-primary text-white py-3 rounded-xl font-bold shadow-lg hover:bg-indigo-700 mt-2"
                    >
                      Check Answer
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Navigation Footer */}
            <div className="mt-8 flex justify-end">
              {(scene.type !== 'quiz' && scene.type !== 'interactive') || quizFeedback?.correct ? (
                <button
                  onClick={nextScene}
                  className="group bg-spark-accent hover:bg-yellow-400 text-indigo-900 px-8 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2 transition-all transform hover:scale-105"
                >
                  {isLastScene ? 'Finish Lesson' : 'Next Slide'}
                  <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonView;