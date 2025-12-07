import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';

interface AssessmentProps {
  questions: QuizQuestion[];
  botInteractions: number;
  onComplete: (score: number, userAnswers: number[]) => void;
}

const Assessment: React.FC<AssessmentProps> = ({ questions, botInteractions, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);

  const handleNext = () => {
    if (selectedAnswer !== null) {
      const newAnswers = [...userAnswers, selectedAnswer];
      setUserAnswers(newAnswers);

      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedAnswer(null);
      } else {
        // Calculate score
        let score = 0;
        newAnswers.forEach((ans, idx) => {
          if (ans === questions[idx].correctIndex) score++;
        });
        onComplete(score, newAnswers);
      }
    }
  };

  const question = questions[currentIndex];

  return (
    <div className="min-h-screen bg-spark-background p-6 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <div className="mb-8 flex justify-between items-center">
          <h2 className="text-3xl font-display font-bold text-gray-800">Final Challenge!</h2>
          <span className="bg-spark-accent/20 text-spark-accent text-lg font-bold px-4 py-2 rounded-full border-2 border-spark-accent">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 border-b-8 border-spark-primary">
          <h3 className="text-2xl font-bold text-gray-800 mb-8 leading-relaxed">
            {question.text}
          </h3>

          <div className="grid gap-4">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedAnswer(idx)}
                className={`w-full p-5 rounded-2xl border-2 text-left flex items-center gap-4 transition-all transform duration-200 ${
                  selectedAnswer === idx 
                    ? 'border-spark-primary bg-spark-primary/10 scale-[1.02] shadow-md' 
                    : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {selectedAnswer === idx ? (
                  <CheckCircle2 className="text-spark-primary w-6 h-6 flex-shrink-0" />
                ) : (
                  <Circle className="text-gray-300 w-6 h-6 flex-shrink-0" />
                )}
                <span className={`text-lg font-medium ${selectedAnswer === idx ? 'text-spark-primary' : 'text-gray-600'}`}>
                  {option}
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleNext}
          disabled={selectedAnswer === null}
          className="w-full bg-spark-primary text-white font-display font-bold text-xl py-5 rounded-2xl shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {currentIndex === questions.length - 1 ? 'See Results' : 'Next Question'}
          <ArrowRight />
        </button>
      </div>
    </div>
  );
};

export default Assessment;
