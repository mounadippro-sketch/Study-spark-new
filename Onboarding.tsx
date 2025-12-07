
import React, { useState } from 'react';
import { UserProfile, GradeLevel } from '../types';
import { Rocket, Sparkles, BookOpen, Music, Hammer, User } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(GradeLevel.GRADE_1);
  const [gender, setGender] = useState<'boy' | 'girl'>('boy');
  const [interests, setInterests] = useState<string[]>([]);
  const [style, setStyle] = useState<'visual' | 'auditory' | 'hands-on'>('visual');

  const availableInterests = [
    'Superheroes', 'Dinosaurs', 'Space', 'Cooking', 'Robots', 'Animals', 'Sports', 'Video Games'
  ];

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      if (interests.length < 3) {
        setInterests([...interests, interest]);
      }
    }
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      // Use DiceBear for a cute, gender-aware avatar
      // We use the 'avataaars' style which is kid-friendly
      const avatarStyle = gender === 'boy' ? 'shortHair' : 'longHair'; 
      const avatarUrl = `https://api.dicebear.com/9.x/avataaars/svg?seed=${name}&clothing=collarAndSweater&baseColor=f3f4f6`;

      onComplete({
        name,
        grade,
        gender,
        interests,
        learningStyle: style,
        avatar: avatarUrl
      });
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden mt-10 p-8">
      <div className="w-full bg-gray-200 h-2 rounded-full mb-6">
        <div 
          className="bg-spark-primary h-2 rounded-full transition-all duration-500" 
          style={{ width: `${(step / 3) * 100}%` }}
        />
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <h2 className="text-3xl font-display font-bold text-center text-gray-800">Who are you, Explorer?</h2>
          
          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700">My Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-spark-primary focus:outline-none text-lg"
              placeholder="Enter your name"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700">I am a</label>
            <div className="flex gap-4">
              <button
                onClick={() => setGender('boy')}
                className={`flex-1 p-4 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${gender === 'boy' ? 'border-spark-primary bg-spark-primary/10 text-spark-primary font-bold shadow-md' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
              >
                <User size={20} /> Boy
              </button>
              <button
                onClick={() => setGender('girl')}
                className={`flex-1 p-4 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${gender === 'girl' ? 'border-spark-secondary bg-spark-secondary/10 text-spark-secondary font-bold shadow-md' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
              >
                <User size={20} /> Girl
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700">My Grade</label>
            <select 
              value={grade} 
              onChange={(e) => setGrade(e.target.value as GradeLevel)}
              className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-spark-primary focus:outline-none bg-white text-lg"
            >
              {Object.values(GradeLevel).map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <h2 className="text-3xl font-display font-bold text-center text-gray-800">What do you love?</h2>
          <p className="text-center text-gray-500">Pick up to 3!</p>
          <div className="grid grid-cols-2 gap-3">
            {availableInterests.map(interest => (
              <button
                key={interest}
                onClick={() => toggleInterest(interest)}
                className={`p-3 rounded-xl border-2 transition-all ${
                  interests.includes(interest) 
                    ? 'border-spark-secondary bg-spark-secondary/10 text-spark-secondary font-bold scale-105' 
                    : 'border-gray-200 hover:border-spark-secondary/50'
                }`}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <h2 className="text-3xl font-display font-bold text-center text-gray-800">How do you learn best?</h2>
          <div className="space-y-4">
            <button 
              onClick={() => setStyle('visual')}
              className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${style === 'visual' ? 'border-spark-success bg-spark-success/10' : 'border-gray-200'}`}
            >
              <div className="bg-blue-100 p-2 rounded-full"><Sparkles className="text-blue-500" /></div>
              <div className="text-left">
                <div className="font-bold text-gray-800">Visual</div>
                <div className="text-sm text-gray-500">I like pictures and videos</div>
              </div>
            </button>
            <button 
              onClick={() => setStyle('auditory')}
              className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${style === 'auditory' ? 'border-spark-success bg-spark-success/10' : 'border-gray-200'}`}
            >
              <div className="bg-purple-100 p-2 rounded-full"><Music className="text-purple-500" /></div>
              <div className="text-left">
                <div className="font-bold text-gray-800">Auditory</div>
                <div className="text-sm text-gray-500">I like listening to stories</div>
              </div>
            </button>
            <button 
              onClick={() => setStyle('hands-on')}
              className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${style === 'hands-on' ? 'border-spark-success bg-spark-success/10' : 'border-gray-200'}`}
            >
              <div className="bg-orange-100 p-2 rounded-full"><Hammer className="text-orange-500" /></div>
              <div className="text-left">
                <div className="font-bold text-gray-800">Hands-On</div>
                <div className="text-sm text-gray-500">I like building and doing</div>
              </div>
            </button>
          </div>
        </div>
      )}

      <button 
        onClick={handleNext}
        disabled={step === 1 && !name}
        className="w-full mt-8 bg-spark-primary text-white font-display font-bold py-4 rounded-xl shadow-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {step === 3 ? "Launch Mission" : "Next Step"} <Rocket size={20} />
      </button>
    </div>
  );
};

export default Onboarding;
