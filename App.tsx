import React, { useState } from 'react';
import { AppPhase, UserProfile, LessonTopic, LessonContent, QuizQuestion, QuizResult } from './types';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import LessonView from './components/LessonView';
import Assessment from './components/Assessment'; // Now Post-Lesson Quiz
import LessonResults from './components/LessonResults';
import AITutor from './components/AITutor';
import LoadingOverlay from './components/LoadingOverlay';
import { generateCurriculum, generateLessonContent, generateQuiz } from './services/geminiService';
import { FlaskConical } from 'lucide-react';

const App: React.FC = () => {
  const [phase, setPhase] = useState<AppPhase>(AppPhase.WELCOME);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  
  // App State
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [curriculum, setCurriculum] = useState<LessonTopic[]>([]);
  const [currentLesson, setCurrentLesson] = useState<LessonContent | null>(null);
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion[]>([]);
  const [currentResult, setCurrentResult] = useState<QuizResult | null>(null);
  const [botInteractionCount, setBotInteractionCount] = useState(0); // Track interactions for this session

  // Phase 1: Welcome Screen
  if (phase === AppPhase.WELCOME) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-spark-primary to-spark-secondary flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-white/10 p-8 rounded-full mb-8 backdrop-blur-sm animate-bounce-slow">
           <FlaskConical size={80} className="text-white" />
        </div>
        <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6">Science Spark</h1>
        <p className="text-indigo-100 text-xl md:text-2xl max-w-2xl mb-12">
          Your hyper-personalized science adventure. <br/>
          Select your grade, pick your interests, and start exploring instantly!
        </p>
        <button 
          onClick={() => setPhase(AppPhase.ONBOARDING)}
          className="bg-spark-accent hover:bg-yellow-300 text-indigo-900 font-display font-bold text-xl py-4 px-12 rounded-full shadow-lg transform transition hover:scale-105 active:scale-95"
        >
          Start Exploring
        </button>
      </div>
    );
  }

  // Phase 2: Onboarding -> Direct to Map
  const handleOnboardingComplete = async (profile: UserProfile) => {
    setUserProfile(profile);
    setLoading(true);
    setLoadingMsg(`Building your ${profile.grade} Science Map...`);
    
    try {
      // Generate the map directly
      const topics = await generateCurriculum(profile.grade, profile.interests);
      setCurriculum(topics);
      setPhase(AppPhase.DASHBOARD);
    } catch (e) {
      alert("Failed to connect to Mission Control. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Phase 3: Start Lesson
  const handleStartLesson = async (topic: LessonTopic) => {
    if (!userProfile) return;
    setLoading(true);
    setLoadingMsg(`Loading Day ${topic.day}: ${topic.title}...`);
    setBotInteractionCount(0); // Reset for new lesson

    try {
      const content = await generateLessonContent(
        topic.title,
        userProfile.grade,
        userProfile.interests,
        userProfile.learningStyle
      );
      setCurrentLesson(content);
      setPhase(AppPhase.LESSON);
    } catch (e) {
      alert("Mission load failed.");
    } finally {
      setLoading(false);
    }
  };

  // Phase 4: Lesson Complete -> Start Quiz
  const handleLessonComplete = async () => {
    if(!currentLesson || !userProfile) return;
    setLoading(true);
    setLoadingMsg("Generating Final Challenge...");
    
    try {
      const questions = await generateQuiz(currentLesson.topicTitle, userProfile.grade);
      setCurrentQuiz(questions);
      setPhase(AppPhase.ASSESSMENT);
    } catch (e) {
      alert("Quiz generation failed.");
      setPhase(AppPhase.DASHBOARD);
    } finally {
      setLoading(false);
    }
  };

  // Phase 5: Quiz Complete -> Show Results
  const handleQuizComplete = (score: number, userAnswers: number[]) => {
     setCurrentResult({
       score,
       total: currentQuiz.length,
       questions: currentQuiz,
       userAnswers,
       botInteractions: botInteractionCount
     });
     
     // Update Curriculum with score
     const newCurriculum = curriculum.map(t => {
       if (t.title === currentLesson?.topicTitle) {
         // Also unlock next topic
         return { ...t, status: 'completed' as const, score: score };
       }
       return t;
     });
     
     // Find current index to unlock next
     const currentIndex = curriculum.findIndex(t => t.title === currentLesson?.topicTitle);
     if (currentIndex !== -1 && currentIndex < curriculum.length - 1) {
       newCurriculum[currentIndex + 1] = { ...newCurriculum[currentIndex + 1], status: 'unlocked' };
     }

     setCurriculum(newCurriculum);
     setPhase(AppPhase.RESULTS);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {loading && <LoadingOverlay message={loadingMsg} />}

      {phase === AppPhase.ONBOARDING && (
        <Onboarding onComplete={handleOnboardingComplete} />
      )}

      {phase === AppPhase.DASHBOARD && userProfile && (
        <>
          <Dashboard 
            user={userProfile} 
            topics={curriculum} 
            onStartLesson={handleStartLesson} 
          />
          {/* AI Tutor is available on Dashboard too */}
          <div onClick={() => setBotInteractionCount(p => p + 1)}>
             <AITutor userProfile={userProfile} />
          </div>
        </>
      )}

      {phase === AppPhase.LESSON && currentLesson && userProfile && (
        <>
          <LessonView 
            content={currentLesson} 
            onBack={() => setPhase(AppPhase.DASHBOARD)}
            onComplete={handleLessonComplete}
          />
          {/* Tracking clicks on the tutor wrapper to count interactions approx */}
          <div onClick={() => setBotInteractionCount(p => p + 1)}>
            <AITutor userProfile={userProfile} />
          </div>
        </>
      )}

      {phase === AppPhase.ASSESSMENT && (
        <Assessment 
          questions={currentQuiz} 
          botInteractions={botInteractionCount}
          onComplete={handleQuizComplete}
        />
      )}

      {phase === AppPhase.RESULTS && currentResult && (
        <LessonResults 
          result={currentResult} 
          onHome={() => {
            setPhase(AppPhase.DASHBOARD);
            setCurrentLesson(null);
            setCurrentResult(null);
          }}
        />
      )}
    </div>
  );
};

export default App;
