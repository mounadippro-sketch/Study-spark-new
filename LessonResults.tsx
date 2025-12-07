import React from 'react';
import { QuizResult } from '../types';
import { Trophy, CheckCircle, XCircle, Home, MessageSquare, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';

interface LessonResultsProps {
  result: QuizResult;
  onHome: () => void;
}

const LessonResults: React.FC<LessonResultsProps> = ({ result, onHome }) => {
  const percentage = Math.round((result.score / result.total) * 100);
  
  // Trigger confetti on mount if score is good
  React.useEffect(() => {
    if (percentage > 70) {
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 }
      });
    }
  }, [percentage]);

  const getFeedbackMessage = () => {
    if (percentage === 100) return "Perfect Score! You are a Science Master!";
    if (percentage >= 80) return "Amazing job! You know so much!";
    if (percentage >= 60) return "Good work! Keep exploring!";
    return "Nice try! Let's learn more tomorrow.";
  };

  return (
    <div className="min-h-screen bg-spark-background p-4 md:p-8 flex items-center justify-center">
      <div className="max-w-4xl w-full bg-white rounded-[2rem] shadow-2xl overflow-hidden">
        <div className="bg-spark-primary p-8 text-center text-white relative overflow-hidden">
          <div className="relative z-10">
             <Trophy className="w-20 h-20 mx-auto mb-4 text-yellow-300 animate-bounce-slow" />
             <h1 className="text-4xl font-display font-bold mb-2">Mission Complete!</h1>
             <p className="text-indigo-100 text-lg">{getFeedbackMessage()}</p>
          </div>
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full mix-blend-overlay"></div>
            <div className="absolute bottom-10 right-10 w-48 h-48 bg-white rounded-full mix-blend-overlay"></div>
          </div>
        </div>

        <div className="p-8 grid md:grid-cols-2 gap-8">
          
          {/* Left Column: Score Visualization */}
          <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-3xl">
            <h3 className="text-xl font-bold text-gray-700 mb-6">Your Score</h3>
            <div className="relative w-48 h-48">
              {/* CSS Pie Chart */}
              <div 
                className="w-full h-full rounded-full"
                style={{
                  background: `conic-gradient(#10B981 ${percentage}%, #E5E7EB 0)`
                }}
              ></div>
              <div className="absolute inset-4 bg-white rounded-full flex flex-col items-center justify-center">
                 <span className="text-5xl font-display font-bold text-gray-800">{percentage}%</span>
                 <span className="text-sm text-gray-500 font-bold">{result.score} / {result.total}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Analytics */}
          <div className="space-y-6">
            
            {/* Concept Mastery Bar (Simulated) */}
            <div className="bg-white border-2 border-gray-100 p-5 rounded-2xl shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <Zap className="text-spark-accent fill-current" />
                <h3 className="font-bold text-gray-700">Concept Mastery</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm text-gray-500 mb-1">
                    <span>Understanding</span>
                    <span>{percentage}%</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-spark-secondary rounded-full transition-all duration-1000"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bot Interaction Stats */}
            <div className="bg-white border-2 border-gray-100 p-5 rounded-2xl shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <MessageSquare className="text-blue-500" />
                <h3 className="font-bold text-gray-700">Curiosity Meter</h3>
              </div>
              <p className="text-gray-600 text-sm">
                You asked Sparky <strong className="text-blue-600 text-lg">{result.botInteractions}</strong> questions today!
              </p>
              <p className="text-xs text-gray-400 mt-1">Asking questions helps you learn faster.</p>
            </div>

          </div>
        </div>

        {/* Action Footer */}
        <div className="p-8 bg-gray-50 border-t border-gray-100 flex justify-center">
          <button 
            onClick={onHome}
            className="bg-spark-primary text-white font-display font-bold px-12 py-4 rounded-xl shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2"
          >
            <Home /> Return to Map
          </button>
        </div>
      </div>
    </div>
  );
};

export default LessonResults;
