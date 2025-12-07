import React, { useState } from 'react';
import { UserProfile, LessonTopic } from '../types';
import { Lock, Star, Play, Check, Map, Users, TrendingUp, BrainCircuit } from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  topics: LessonTopic[];
  onStartLesson: (topic: LessonTopic) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, topics, onStartLesson }) => {
  const [parentMode, setParentMode] = useState(false);

  const completedCount = topics.filter(t => t.status === 'completed').length;
  
  // Calculate average score if scores exist
  const scores = topics.filter(t => t.score !== undefined).map(t => t.score as number);
  const avgScore = scores.length > 0 
    ? Math.round((scores.reduce((a, b) => a + b, 0) / (scores.length * 10)) * 100) 
    : 0;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 bg-white p-6 rounded-3xl shadow-sm border-b-4 border-gray-100">
        <div className="flex items-center gap-4">
          <img 
            src={user.avatar} 
            alt="Avatar" 
            className="w-16 h-16 rounded-full border-4 border-spark-accent"
          />
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-800">
              {parentMode ? `Parent View: ${user.name}` : `Explorer ${user.name}`}
            </h1>
            <p className="text-gray-500">
              {parentMode ? 'Monitoring Progress' : `${user.grade} Science • ${user.interests[0]} Edition`}
            </p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex gap-4">
           <button 
             onClick={() => setParentMode(!parentMode)}
             className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-colors ${
               parentMode 
               ? 'bg-spark-primary text-white shadow-lg' 
               : 'bg-white border-2 border-gray-200 text-gray-500 hover:bg-gray-50'
             }`}
           >
             <Users size={20} />
             {parentMode ? 'Exit Parent Mode' : 'Parents'}
           </button>
        </div>
      </div>

      {parentMode ? (
        // PARENT DASHBOARD VIEW
        <div className="animate-fade-in space-y-8">
          <div className="text-center mb-8">
             <h2 className="text-3xl font-display font-bold text-gray-800">Learning Report</h2>
             <p className="text-gray-500">Simple insights into how {user.name} is growing.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl shadow-md border-l-8 border-spark-success">
              <div className="flex items-center gap-3 mb-4">
                 <div className="p-3 bg-green-100 rounded-full text-green-600"><TrendingUp /></div>
                 <h3 className="font-bold text-lg text-gray-700">Overall Progress</h3>
              </div>
              <div className="text-4xl font-bold text-gray-800 mb-2">{completedCount} / {topics.length}</div>
              <p className="text-sm text-gray-500">Lessons completed successfully.</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-md border-l-8 border-spark-secondary">
              <div className="flex items-center gap-3 mb-4">
                 <div className="p-3 bg-purple-100 rounded-full text-purple-600"><BrainCircuit /></div>
                 <h3 className="font-bold text-lg text-gray-700">Knowledge Retention</h3>
              </div>
              <div className="text-4xl font-bold text-gray-800 mb-2">{avgScore}%</div>
              <p className="text-sm text-gray-500">Average score on final quizzes.</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-md border-l-8 border-spark-accent">
              <div className="flex items-center gap-3 mb-4">
                 <div className="p-3 bg-yellow-100 rounded-full text-yellow-600"><Star /></div>
                 <h3 className="font-bold text-lg text-gray-700">Favorite Topics</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {user.interests.map(i => (
                  <span key={i} className="px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full text-sm font-bold border border-yellow-200">{i}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Recent Activity Log</h3>
            <div className="space-y-4">
              {topics.filter(t => t.status === 'completed').length === 0 ? (
                <p className="text-gray-400 italic">No lessons completed yet.</p>
              ) : (
                topics.filter(t => t.status === 'completed').map(topic => (
                  <div key={topic.id} className="flex items-center justify-between p-4 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl">{topic.icon}</span>
                      <div>
                        <h4 className="font-bold text-gray-800">{topic.title}</h4>
                        <p className="text-sm text-gray-500">{topic.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-spark-success">Completed</div>
                      <div className="text-sm text-gray-400">Score: {topic.score ? `${topic.score}/10` : 'N/A'}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        // STUDENT DASHBOARD VIEW
        <div className="animate-fade-in">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-gray-800">Your Learning Map</h2>
            <p className="text-gray-500">Complete each day to unlock the next adventure!</p>
          </div>

          {/* Curriculum Path */}
          <div className="relative max-w-3xl mx-auto pb-20">
            {/* Connecting Line */}
            <div className="absolute left-8 md:left-1/2 top-4 bottom-0 w-1 bg-gray-200 transform md:-translate-x-1/2" />

            <div className="space-y-8">
              {topics.map((topic, index) => (
                <div 
                  key={topic.id} 
                  className={`relative flex items-center md:justify-between flex-row gap-6 ${
                    index % 2 === 0 ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  {/* Timeline Dot */}
                  <div className={`absolute left-8 md:left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full border-4 z-10 flex items-center justify-center bg-white shadow-md ${
                    topic.status === 'completed' ? 'border-spark-success bg-spark-success text-white' : 
                    topic.status === 'unlocked' ? 'border-spark-primary animate-pulse' : 'border-gray-300'
                  }`}>
                    {topic.status === 'completed' ? <Check size={20} /> : <span className="text-xs font-bold text-gray-500">{topic.day}</span>}
                  </div>

                  {/* Card Spacer for Left Side (on Desktop) */}
                  <div className="hidden md:block w-[45%]" />

                  {/* Card */}
                  <div className="w-full md:w-[45%] pl-16 md:pl-0">
                    <button
                      onClick={() => topic.status !== 'locked' && onStartLesson(topic)}
                      disabled={topic.status === 'locked'}
                      className={`w-full group text-left p-6 rounded-3xl transition-all duration-300 relative overflow-hidden border-2 ${
                        topic.status === 'locked' 
                          ? 'bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed opacity-80' 
                          : topic.status === 'completed'
                          ? 'bg-white border-spark-success/30 shadow-sm'
                          : 'bg-white border-spark-primary shadow-lg hover:shadow-xl hover:-translate-y-1 hover:ring-4 ring-spark-primary/10'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-3xl filter drop-shadow-sm">{topic.icon}</span>
                        {topic.status === 'locked' && <Lock className="text-gray-300" size={20} />}
                        {topic.status === 'unlocked' && <Play className="text-spark-primary fill-current" size={20} />}
                        {topic.status === 'completed' && <Star className="text-yellow-400 fill-current" size={20} />}
                      </div>
                      
                      <div className="text-xs uppercase tracking-wider font-bold text-gray-400 mb-1">Day {topic.day}</div>
                      <h3 className={`text-xl font-bold mb-2 font-display ${topic.status === 'locked' ? 'text-gray-400' : 'text-gray-800'}`}>
                        {topic.title}
                      </h3>
                      <p className="text-sm line-clamp-2 leading-relaxed">
                        {topic.description}
                      </p>
                      {topic.score !== undefined && (
                        <div className="mt-2 text-xs font-bold text-spark-success bg-green-50 inline-block px-2 py-1 rounded">
                          Score: {topic.score}/10
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
