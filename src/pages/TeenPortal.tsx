import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles, Calendar, BookOpen, AlertCircle, Award, CheckSquare, Clock, LogOut, Heart, MapPin, RefreshCw,
  Sun, Moon
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { TeenProfile, AttendanceRecord, TestResult, Announcement, Event, QuizTest } from '../types';

export default function TeenPortal() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Selected subview
  const [activeTab, setActiveTab] = useState<'overview' | 'scores' | 'announcements' | 'events' | 'quizzes'>('overview');

  const [profile, setProfile] = useState<TeenProfile | null>(null);
  const [news, setNews] = useState<Announcement[]>([]);
  const [personalScores, setPersonalScores] = useState<TestResult[]>([]);
  const [personalAttendance, setPersonalAttendance] = useState<AttendanceRecord[]>([]);
  const [upEvents, setUpEvents] = useState<Event[]>([]);
  const [tests, setTests] = useState<QuizTest[]>([]);

  // Active quiz playing engine state variables
  const [activeQuizToSolve, setActiveQuizToSolve] = useState<QuizTest | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submittingAnswers, setSubmittingAnswers] = useState(false);
  const [quizScoreResult, setQuizScoreResult] = useState<{ score: number; total: number; remarks: string } | null>(null);

  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const [signingUpId, setSigningUpId] = useState<string | null>(null);
  const [localFeedback, setLocalFeedback] = useState<{ msg: string; success: boolean } | null>(null);

  const fetchPortalData = async () => {
    if (!user || user.role !== 'teen' || !user.teenId) {
      setErrorStatus('This workspace is reserved for registered church youngsters. Redirecting to website...');
      setTimeout(() => navigate('/'), 3000);
      return;
    }

    try {
      // Load current teen profile
      const [allTeensRes, allNews, allScores, allAttendance, allEvents, resTests] = await Promise.all([
        api.get('/teens'),
        api.get('/announcements'),
        api.get(`/results?teenId=${user.teenId}`),
        api.get('/attendance'),
        api.get('/events'),
        api.get('/tests').catch(() => ({ data: [] }))
      ]);

      const matchedTeen = allTeensRes.data.find((t: any) => t.id === user.teenId);
      if (matchedTeen) {
        setProfile(matchedTeen);
      } else {
        // Fallback profile if server mock is silent
        setProfile({
          id: user.teenId,
          username: user.username,
          fullName: user.fullName,
          age: 15,
          gender: 'Male',
          phoneNumber: '+234 812 000 0000',
          department: 'None',
          groupName: "Daniel's Band",
          profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
          joinedDate: '2025-01-01'
        });
      }

      setNews(allNews.data);
      setPersonalScores(allScores.data);
      
      const filteredAttendance = allAttendance.data.filter((a: any) => a.teenId === user.teenId);
      setPersonalAttendance(filteredAttendance);

      setUpEvents(allEvents.data);
      setTests(resTests.data || []);
    } catch (err) {
      console.error('Failed to parse dashboard values', err);
      setErrorStatus('Could not load portal. Make sure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortalData();
  }, [user]);

  const handleRegisterEvent = async (eventId: string) => {
    setSigningUpId(eventId);
    setLocalFeedback(null);
    try {
      const res = await api.post(`/events/${eventId}/register`);
      setLocalFeedback({ msg: res.data.message || '🎉 Registered successfully!', success: true });
      fetchPortalData();
    } catch (err: any) {
      setLocalFeedback({ msg: err?.response?.data?.error || 'Registration failed', success: false });
    } finally {
      setSigningUpId(null);
      setTimeout(() => setLocalFeedback(null), 4000);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (errorStatus) {
    return (
      <div className="bg-brand-bg min-h-screen py-20 flex flex-col justify-center items-center text-center font-sans px-4">
        <div className="max-w-md bg-brand-bg-card border border-brand-border/60 p-8 rounded-3xl space-y-3 shadow-2xl">
          <AlertCircle className="w-12 h-12 text-primary animate-pulse mx-auto" />
          <h3 className="font-extrabold text-white">Access Denied</h3>
          <p className="text-xs text-brand-muted leading-relaxed font-mono">{errorStatus}</p>
        </div>
      </div>
    );
  }

  // Calculated metrics
  const totalPresent = personalAttendance.filter(a => a.status === 'Present').length;
  const totalAbsent = personalAttendance.filter(a => a.status === 'Absent').length;
  const totalRatio = personalAttendance.length > 0 ? Math.round((totalPresent / personalAttendance.length) * 100) : 100;

  return (
    <div className="bg-brand-bg min-h-screen font-sans flex flex-col md:flex-row text-brand-text">
      
      {/* COMPACT SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-60 bg-slate-950 border-r border-brand-border/60 flex flex-col">
        <div className="p-6 border-b border-brand-border/40 flex items-center space-x-2">
          <div className="p-1.5 bg-primary rounded-lg text-white shadow-md shadow-primary/20">
            <Sparkles className="w-4 h-4 fill-white animate-bounce" />
          </div>
          <div>
            <h1 className="font-bold text-white text-xs leading-none">Teens Portal</h1>
            <p className="text-[10px] text-accent font-mono font-bold uppercase tracking-wider mt-1">Youth Space</p>
          </div>
        </div>

        {/* MINISTRIES ASSIGNMENTS DETAILS */}
        {profile && (
          <div className="p-6 border-b border-brand-border/40 bg-slate-900/40 text-center space-y-2">
            <img
              src={profile.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
              alt={profile.fullName}
              className="w-16 h-16 rounded-full object-cover ring-2 ring-primary mx-auto shadow-md"
              referrerPolicy="no-referrer"
            />
            <div className="truncate">
              <h4 className="font-bold text-white text-xs truncate leading-none mb-1">{profile.fullName}</h4>
              <p className="text-[9px] text-accent font-mono uppercase tracking-wider font-semibold">🧬 {profile.groupName}</p>
              <p className="text-[9px] text-brand-muted font-mono mt-1">Dept: {profile.department || 'None'}</p>
            </div>
          </div>
        )}

        <nav className="p-4 space-y-1.5 flex-1 text-xs">
          {[
            { id: 'overview', label: 'My Dashboard', icon: Sparkles },
            { id: 'quizzes', label: 'Take Bible Quizzes', icon: CheckSquare },
            { id: 'scores', label: 'My Quiz Results', icon: Award },
            { id: 'announcements', label: 'Minister Bulletin', icon: BookOpen },
            { id: 'events', label: 'Sign Up Events', icon: Calendar }
          ].map(menu => {
            const Icon = menu.icon;
            return (
              <button
                key={menu.id}
                onClick={() => {
                  setActiveTab(menu.id as any);
                  setLocalFeedback(null);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl font-bold transition-all border ${
                  activeTab === menu.id
                    ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                    : 'text-brand-muted border-transparent hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shadow-xs" />
                <span>{menu.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-brand-border/40 space-y-2">
          <button
            onClick={toggleTheme}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-brand-muted hover:text-white rounded-xl border border-brand-border/40 font-bold flex justify-center items-center space-x-2 text-xs transition-colors cursor-pointer"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-4 h-4 text-primary animate-pulse" />
                <span>Enable Dark Theme</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-accent animate-spin-slow" />
                <span>Enable Light Theme</span>
              </>
            )}
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-1.5 py-2.5 bg-slate-900 hover:bg-slate-800 border border-brand-border/40 rounded-xl text-brand-muted hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* CORE WORKSPACE SCREEN */}
      <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
        
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto" />
            <p className="text-xs text-brand-muted font-mono">Syncing shephards database. Please wait...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* OVERVIEW SECTION */}
            {activeTab === 'overview' && (
              <motion.div
                key="ov"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* HERO BANNER GREETING */}
                <div className="p-8 bg-gradient-to-r from-primary via-purple-900 to-secondary text-white rounded-3xl shadow-xl relative overflow-hidden flex flex-col justify-between">
                  {/* Visual Background Star Pattern */}
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] opacity-10 [background-size:20px_20px]"></div>
                  
                  <div className="relative z-10 space-y-3">
                    <span className="inline-flex px-3 py-1 bg-white/10 text-white border border-white/20 text-[9px] font-mono tracking-widest font-bold uppercase rounded-full">
                      🔥 Active Young Star
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                      Shine on, <span className="underline decoration-white/40">{profile?.fullName}</span>!
                    </h2>
                    <p className="text-xs text-slate-200 max-w-xl leading-relaxed">
                      "Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven." - Matthew 5:16
                    </p>
                  </div>
                </div>

                {/* METRICS ROW CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  
                  {/* ATTENDANCE PILL */}
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-brand-bg-card/25 border border-brand-border/60 p-5 rounded-2xl shadow-lg hover:border-primary/50 transition-colors"
                  >
                    <span className="text-[10px] font-mono font-bold text-brand-muted uppercase">My Registration Rating</span>
                    <p className="text-2xl font-black text-white tracking-tight leading-none pt-1">
                      {totalRatio}% <span className="text-xs font-mono font-normal text-brand-muted">Ratio</span>
                    </p>
                    <div className="text-[10px] text-brand-muted font-mono pt-2 leading-none">
                      Present: <strong className="text-emerald-400">{totalPresent}</strong> | Absent: <strong className="text-red-400">{totalAbsent}</strong>
                    </div>
                  </motion.div>

                  {/* ASSIGNED DEPARTMENT */}
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className="bg-brand-bg-card/25 border border-brand-border/60 p-5 rounded-2xl shadow-lg hover:border-primary/50 transition-colors"
                  >
                    <span className="text-[10px] font-mono font-bold text-brand-muted uppercase">My Service Ministry</span>
                    <p className="text-2xl font-black text-white tracking-tight leading-none pt-1">
                      {profile?.department || 'Visitor'}
                    </p>
                    <p className="text-[9px] text-brand-muted pt-2 font-mono">Assigned spiritual desk</p>
                  </motion.div>

                  {/* HIGHEST SCORE GAUGE */}
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-brand-bg-card/25 border border-brand-border/60 p-5 rounded-2xl shadow-lg hover:border-primary/50 transition-colors"
                  >
                    <span className="text-[10px] font-mono font-bold text-brand-muted uppercase">Best Quiz Mark</span>
                    <p className="text-2xl font-black text-white tracking-tight leading-none pt-1">
                      {personalScores.length > 0 
                        ? Math.max(...personalScores.map(p => p.score)) 
                        : '0'} <span className="text-xs font-mono font-normal text-brand-muted">marks</span>
                    </p>
                    <p className="text-[9px] text-emerald-400 pt-2 font-semibold font-mono">🎉 Pure brilliance!</p>
                  </motion.div>

                </div>

                {/* BROADCAST AND EVENTS OVERVIEW */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* BULLETINS */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="lg:col-span-2 bg-brand-bg-card/20 border border-brand-border/60 p-6 rounded-3xl shadow-lg space-y-4"
                  >
                    <h3 className="font-bold text-white font-sans text-xs uppercase tracking-wider">Latest Bulletins announcements</h3>
                    
                    <div className="space-y-4 divide-y divide-brand-border/40">
                      {news.slice(0, 3).map((ann, i) => (
                        <div key={ann.id} className={`${i > 0 ? 'pt-4' : ''} space-y-1.5`}>
                          <div className="flex justify-between text-[10px] font-mono text-brand-muted">
                            <span className="text-accent font-bold uppercase">📁 {ann.category}</span>
                            <span>{ann.createdDate}</span>
                          </div>
                          <h4 className="font-bold text-white text-sm">{ann.title}</h4>
                          <p className="text-xs text-brand-muted leading-normal font-sans line-clamp-3">{ann.content}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* MINI CALENDAR RSVPs WIDGETS */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-slate-950 border border-brand-border/60 p-6 rounded-3xl shadow-lg space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <span className="text-[10px] font-mono text-accent tracking-wider font-bold">CALENDAR ACTIVATION</span>
                      <h3 className="text-white font-bold text-sm tracking-tight leading-none">Upcoming Activities</h3>
                      
                      {localFeedback && (
                        <div className={`p-2 rounded text-[11px] border leading-normal text-center ${
                          localFeedback.success ? 'bg-emerald-950/35 border-emerald-900/35 text-emerald-400' : 'bg-red-950/25 border-red-900/25 text-red-400'
                        }`}>
                          {localFeedback.msg}
                        </div>
                      )}

                      <div className="space-y-3 text-xs pt-2">
                        {upEvents.slice(0, 2).map(evt => {
                          const isReg = evt.registeredTeens.includes(user?.teenId || '');
                          return (
                            <div key={evt.id} className="p-3 bg-slate-900/40 rounded-xl space-y-1.5 border border-brand-border/40">
                              <h4 className="font-bold text-white truncate text-xs">{evt.title}</h4>
                              <p className="text-[10px] text-brand-muted truncate font-mono">⏱️ {evt.date} &bull; {evt.time}</p>
                              
                              {isReg ? (
                                <span className="inline-block text-[9px] bg-emerald-950/30 text-emerald-400 border border-emerald-930 font-mono py-0.5 px-2 rounded-lg font-bold">Registered &bull; Yes</span>
                              ) : (
                                <button
                                  onClick={() => handleRegisterEvent(evt.id)}
                                  disabled={signingUpId === evt.id}
                                  className="mt-2 text-white bg-primary hover:bg-primary-hover font-bold py-1 px-3 text-[10px] rounded-lg shadow-md cursor-pointer transition-colors shadow-primary/10"
                                >
                                  {signingUpId === evt.id ? 'Loading...' : 'Sign Up seat'}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>

                </div>
              </motion.div>
            )}

            {/* RESULTS VIEW */}
            {activeTab === 'scores' && (
              <motion.div
                key="sc"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div className="bg-slate-950 border border-brand-border/60 rounded-2xl shadow-xl overflow-hidden pb-4">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900 border-b border-brand-border/40 text-[10px] font-mono font-bold text-brand-muted uppercase">
                      <tr>
                        <th className="p-4 text-white">Quiz Subject</th>
                        <th className="p-4 text-white">Score Mark</th>
                        <th className="p-4 text-white">Submission Date</th>
                        <th className="p-4 text-white">Teacher's Praise & Comments</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border/30 text-slate-300 leading-normal">
                      {personalScores.length > 0 ? (
                        personalScores.map(score => (
                          <tr key={score.id} className="hover:bg-slate-900/30">
                            <td className="p-4 font-bold text-white">{score.subject}</td>
                            <td className="p-4 font-mono">
                              <span className={`font-mono font-bold px-2.5 py-1 rounded-lg border ${
                                score.score >= 80 ? 'bg-emerald-950/25 text-emerald-450 border-emerald-900/30' :
                                score.score >= 60 ? 'bg-amber-950/25 text-amber-440 border-amber-900/30' : 'bg-red-900/20 text-red-400 border-red-900/20'
                              }`}>
                                {score.score} marks
                              </span>
                            </td>
                            <td className="p-4 font-mono text-brand-muted">{score.date}</td>
                            <td className="p-4 italic text-brand-muted font-sans font-light">
                              {score.remarks || 'Keep up the good progress! Awesome job.'}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-brand-muted text-sm italic">
                            No quiz marks logged for your account yet. Participate in weekly quizzes to see performance metrics!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* BULLETIN VIEW */}
            {activeTab === 'announcements' && (
              <motion.div
                key="ann"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {news.map((ann, idx) => (
                  <motion.div
                    key={ann.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.05, 0.35) }}
                    className="bg-brand-bg-card/20 border border-brand-border/60 p-6 rounded-2xl shadow-lg flex flex-col justify-between hover:border-primary/50 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-start text-[10px] font-mono text-brand-muted">
                        <span className="font-bold text-accent uppercase">📁 {ann.category}</span>
                        <span>{ann.createdDate}</span>
                      </div>
                      <h4 className="font-bold text-white text-sm sm:text-base leading-snug">{ann.title}</h4>
                      <p className="text-xs text-brand-muted leading-relaxed font-sans">{ann.content}</p>
                    </div>
                    <div className="pt-3 border-t border-brand-border/40 text-[10px] font-mono text-brand-muted flex items-center space-x-1.5 mt-4">
                      <span>Publisher Shephard: <strong className="text-slate-300">{ann.author}</strong></span>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* REGISTER SESSIONS VIEW */}
            {activeTab === 'events' && (
              <motion.div
                key="evt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {upEvents.map((evt, idx) => {
                  const registered = evt.registeredTeens.includes(user?.teenId || '');
                  return (
                    <motion.div
                      key={evt.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.05, 0.35) }}
                      className="bg-brand-bg-card/25 border border-brand-border/60 rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between hover:border-primary/55 transition-all"
                    >
                      <div>
                        <div className="h-40 bg-slate-950 relative border-b border-brand-border/40">
                          <img src={evt.imageUrl} alt={evt.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="p-5 space-y-3">
                          <span className="text-[10px] font-mono uppercase bg-primary/20 text-accent border border-primary/30 px-2.5 py-0.5 rounded font-bold">
                            CALENDAR SCHEDULE
                          </span>
                          <h4 className="font-extrabold text-white text-xs sm:text-sm tracking-tight leading-tight pt-1">{evt.title}</h4>
                          <p className="text-xs text-brand-muted leading-normal line-clamp-3">{evt.description}</p>
                          
                          <div className="p-2.5 bg-slate-900 border border-brand-border/40 rounded-xl leading-normal text-[11px] text-brand-muted font-mono">
                            📍 <b>Location:</b> {evt.location}
                          </div>
                        </div>
                      </div>

                      <div className="p-5 pt-0 mt-2">
                        {registered ? (
                          <div className="w-full py-2 bg-emerald-950/20 text-emerald-400 border border-emerald-990 rounded-lg text-center font-mono font-bold text-[10px]">
                            ✅ REGISTERED SUCCESSFULLY
                          </div>
                        ) : (
                          <button
                            onClick={() => handleRegisterEvent(evt.id)}
                            disabled={signingUpId === evt.id || !evt.registrationOpen}
                            className="w-full py-2 bg-primary hover:bg-primary-hover text-white font-bold rounded-lg text-xs tracking-wide transition-colors cursor-pointer shadow-md shadow-primary/15"
                          >
                            {signingUpId === evt.id ? 'Registering...' : evt.registrationOpen ? 'Secure My Spot' : 'Registration Closed'}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}

            {/* INTERACTIVE BIBLE QUIZZES VIEW */}
            {activeTab === 'quizzes' && (
              <motion.div
                key="qzs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6 text-left animate-fade-in"
              >
                {!activeQuizToSolve ? (
                  // SCREEN A: QUIZ SELECTION LIST
                  <div className="space-y-6">
                    <div className="p-6 bg-brand-bg-card/30 border border-brand-border/60 rounded-2xl shadow-lg">
                      <h3 className="font-extrabold text-white text-sm">Interactive Bible Study Quizzes</h3>
                      <p className="text-[11px] text-brand-muted leading-normal mt-1">
                        Test your scripture memory, class lesson performance, and leadership training metrics! All submitted results are automatically computed and performance marks recorded for teachers' inspection.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {tests.filter(t => t.active).length > 0 ? (
                        tests.filter(t => t.active).map((quiz, idx) => {
                          const previousResult = personalScores.find(s => s.subject === quiz.title);
                          return (
                            <motion.div
                              key={quiz.id}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: Math.min(idx * 0.05, 0.35) }}
                              className="bg-brand-bg-card/20 border border-brand-border/60 rounded-3xl p-6 shadow-lg flex flex-col justify-between hover:border-primary/50 transition-all"
                            >
                              <div className="space-y-3">
                                <div className="flex justify-between items-center text-[10px] font-mono font-bold">
                                  <span className="text-brand-muted">DUE DATE: {quiz.dueDate}</span>
                                  <span className="px-2.5 py-0.5 rounded bg-primary/20 text-accent border border-primary/30 uppercase">
                                    {quiz.subject}
                                  </span>
                                </div>

                                <h4 className="font-extrabold text-white text-base leading-snug">{quiz.title}</h4>
                                <p className="text-xs text-brand-muted leading-relaxed font-sans">{quiz.description}</p>
                                
                                <div className="inline-flex items-center space-x-1 py-1 px-2.5 bg-slate-900 border border-brand-border/40 rounded-lg text-brand-muted font-mono text-[10px]">
                                  <span>📝 Total Questions: </span>
                                  <strong className="text-white">{quiz.questions?.length || 0}</strong>
                                </div>
                              </div>

                              <div className="pt-4 border-t border-brand-border/40 mt-5 flex justify-between items-center text-xs">
                                {previousResult ? (
                                  <div className="flex items-center justify-between w-full">
                                    <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider flex items-center">
                                      ✅ Completed &bull; Checked
                                    </span>
                                    <span className="p-1 px-3 bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 rounded-lg font-mono font-bold">
                                      Grade: {previousResult.score} Marks
                                    </span>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setActiveQuizToSolve(quiz);
                                      setCurrentQuestionIdx(0);
                                      setSelectedAnswers({});
                                      setQuizScoreResult(null);
                                    }}
                                    className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white font-extrabold rounded-xl text-center shadow-lg shadow-primary/20 transition-all cursor-pointer text-xs border border-primary/10"
                                  >
                                    🔥 Begin Quiz Challenge
                                  </button>
                                )}
                              </div>
                            </motion.div>
                          );
                        })
                      ) : (
                        <div className="col-span-2 text-center py-16 bg-slate-950 border border-brand-border/50 rounded-3xl text-sm text-brand-muted shadow-lg italic">
                          There are no active quiz challenges assigned. Check back later in class!
                        </div>
                      )}
                    </div>
                  </div>
                ) : quizScoreResult ? (
                  // SCREEN B: COMPLETED GRADED SCORE RECAP REVIEW
                  <div className="max-w-xl mx-auto bg-brand-bg-card/25 border border-brand-border/60 p-8 rounded-3xl shadow-2xl space-y-6 text-center">
                    <div className="space-y-2">
                      <span className="text-emerald-400 bg-emerald-950/20 border border-emerald-900/30 px-3 py-1 text-[9px] font-mono uppercase font-black rounded-full tracking-widest leading-none">
                        TRIVIA CHALLENGE COMPLETED!
                      </span>
                      <h3 className="font-black text-2xl text-white tracking-tight">{activeQuizToSolve.title}</h3>
                    </div>

                    <div className="p-6 bg-slate-950 rounded-2xl border border-brand-border/40 inline-block w-full">
                      <div className="text-center font-mono">
                        <span className="text-[10px] text-brand-muted font-bold uppercase block mb-1">AUTOMATED PERFORMANCE GRADE</span>
                        <div className="text-4xl font-black text-primary mt-1">
                          {quizScoreResult.score} / 100
                        </div>
                        <p className="text-xs text-brand-muted font-sans tracking-tight mt-1">
                          Solved: <b>{Math.round((quizScoreResult.score / 100) * (activeQuizToSolve.questions?.length || 1))}</b> out of <b>{activeQuizToSolve.questions?.length || 1}</b> correctly!
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-300 font-medium leading-relaxed bg-primary/10 p-4 rounded-xl border border-primary/20">
                      💬 <b>Instructor Feedback:</b> <span className="italic">"{quizScoreResult.remarks || 'Exceptional effort! Your scriptural understanding is expanding. Keep moving!'}"</span>
                    </div>

                    {/* QUESTION DEEP REVIEW REVIEW */}
                    <div className="space-y-3.5 text-left border-t border-brand-border/40 pt-5">
                      <h4 className="font-extrabold text-white text-xs uppercase font-mono tracking-wider">Review Choices:</h4>
                      <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                        {activeQuizToSolve.questions?.map((q, qIndex) => {
                          const selectedIdx = selectedAnswers[qIndex] ?? -1;
                          const isCorrect = selectedIdx === q.correctAnswerIndex;
                          return (
                            <div key={q.id} className="p-3 bg-slate-950 rounded-xl border border-brand-border/40 space-y-2">
                              <p className="text-xs font-bold text-slate-205">
                                <span className="font-mono text-brand-muted mr-1">Q{qIndex + 1}.</span>
                                {q.questionText}
                              </p>
                              <div className="grid grid-cols-2 gap-1.5 pl-4">
                                {q.options.map((opt, oIdx) => (
                                  <div 
                                    key={oIdx} 
                                    className={`p-1.5 rounded-lg text-[10px] border font-semibold ${
                                      oIdx === q.correctAnswerIndex 
                                        ? 'bg-emerald-950/20 text-emerald-400 border-emerald-990/40' 
                                        : oIdx === selectedIdx
                                          ? 'bg-primary/20 text-accent border-primary/30'
                                          : 'bg-slate-900 text-brand-muted border-brand-border/40'
                                    }`}
                                  >
                                    <span className="font-mono mr-1">[{String.fromCharCode(65 + oIdx)}]</span>
                                    {opt}
                                  </div>
                                ))}
                              </div>
                              <p className="text-[10px] pl-4 font-mono font-bold">
                                {isCorrect ? (
                                  <span className="text-emerald-400">✓ Your choice is correct!</span>
                                ) : (
                                  <span className="text-primary">✗ You guessed wrong (Ascribed answer: {String.fromCharCode(65 + q.correctAnswerIndex)})</span>
                                )}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setActiveQuizToSolve(null);
                        setSelectedAnswers({});
                        setQuizScoreResult(null);
                        setCurrentQuestionIdx(0);
                      }}
                      className="w-full py-3 bg-primary hover:bg-primary-hover text-white font-extrabold rounded-xl shadow-lg shadow-primary/20 transition-all cursor-pointer text-xs uppercase tracking-wide border border-primary/10"
                    >
                      Return to Quiz Circle
                    </button>
                  </div>
                ) : (
                  // SCREEN C: ACTIVE QUIZ SOLVER SLIDESHOW SCREEN
                  <div className="max-w-xl mx-auto bg-brand-bg-card/25 border border-brand-border/65 p-8 rounded-3xl shadow-2xl space-y-6 relative">
                    {/* Header */}
                    <div className="flex justify-between items-start pb-4 border-b border-brand-border/40">
                      <div className="pr-4">
                        <span className="text-[10px] text-accent font-mono uppercase tracking-wider font-bold block">ACTIVE QUIZ RUNNING</span>
                        <h3 className="font-extrabold text-white text-sm tracking-tight leading-tight mt-0.5">{activeQuizToSolve.title}</h3>
                      </div>
                      <span className="text-xs font-mono font-bold bg-slate-950 border border-brand-border/40 px-3 py-1 rounded-full text-white shrink-0">
                        {currentQuestionIdx + 1} of {activeQuizToSolve.questions?.length || 1}
                      </span>
                    </div>

                    {/* Progress Slider Bar */}
                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-300" 
                        style={{ width: `${((currentQuestionIdx + 1) / (activeQuizToSolve.questions?.length || 1)) * 100}%` }}
                      />
                    </div>

                    {/* Question Slideshow container */}
                    <div className="py-2 space-y-5">
                      <h4 className="font-extrabold text-white text-sm sm:text-base leading-relaxed">
                        {activeQuizToSolve.questions?.[currentQuestionIdx]?.questionText}
                      </h4>

                      {/* Options Grid */}
                      <div className="space-y-2.5">
                        {activeQuizToSolve.questions?.[currentQuestionIdx]?.options?.map((opt, oIdx) => {
                          const isSelected = selectedAnswers[currentQuestionIdx] === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setSelectedAnswers({ ...selectedAnswers, [currentQuestionIdx]: oIdx })}
                              className={`w-full flex items-center space-x-3.5 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                                isSelected 
                                  ? 'bg-primary border-primary text-white shadow-lg shadow-primary/15' 
                                  : 'bg-slate-950 border-brand-border/60 text-slate-300 hover:bg-slate-900 hover:border-slate-800'
                              }`}
                            >
                              <div className={`w-6 h-6 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 border transition-all ${
                                isSelected 
                                  ? 'bg-white text-primary border-white' 
                                  : 'bg-slate-900 border-brand-border/40 text-brand-muted'
                              }`}>
                                {String.fromCharCode(65 + oIdx)}
                              </div>
                              <span className="text-xs font-semibold leading-normal">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Action navigation buttons */}
                    <div className="pt-4 border-t border-brand-border/40 flex justify-between items-center text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("Are you sure you want to stop this quiz? Your selections will be cleared.")) {
                            setActiveQuizToSolve(null);
                          }
                        }}
                        className="p-2 px-3 hover:bg-slate-900 text-brand-muted hover:text-white rounded-lg transition-colors font-bold"
                      >
                        Exit Test
                      </button>

                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          disabled={currentQuestionIdx === 0}
                          onClick={() => setCurrentQuestionIdx(currentQuestionIdx - 1)}
                          className={`p-2 px-4 rounded-xl font-bold border transition-colors ${currentQuestionIdx === 0 ? 'text-slate-600 border-brand-border/40 cursor-not-allowed' : 'text-slate-300 border-brand-border hover:bg-slate-900 cursor-pointer'}`}
                        >
                          Previous
                        </button>

                        {currentQuestionIdx < (activeQuizToSolve.questions?.length || 1) - 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedAnswers[currentQuestionIdx] === undefined) {
                                alert("Please choose an answer option before moving next.");
                                return;
                              }
                              setCurrentQuestionIdx(currentQuestionIdx + 1);
                            }}
                            className="p-2 px-5 bg-primary hover:bg-primary-hover text-white font-extrabold rounded-xl transition-all shadow-md cursor-pointer border border-primary/10"
                          >
                            Next Question
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={submittingAnswers}
                            onClick={async () => {
                              if (selectedAnswers[currentQuestionIdx] === undefined) {
                                alert("Please choose an answer option before submitting.");
                                return;
                              }
                              setSubmittingAnswers(true);
                              try {
                                const answersArray = activeQuizToSolve.questions.map((_, idx) => selectedAnswers[idx] ?? 0);
                                const res = await api.post(`/tests/${activeQuizToSolve.id}/submit`, { answers: answersArray });
                                setQuizScoreResult({
                                  score: res.data.score,
                                  total: activeQuizToSolve.questions.length,
                                  remarks: res.data.remarks || 'Excellent effort in building scriptural knowledge!'
                                });
                                fetchPortalData();
                              } catch (err: any) {
                                alert(err?.response?.data?.error || "Failed to submit answers. Check network connection.");
                              } finally {
                                setSubmittingAnswers(false);
                              }
                            }}
                            className="p-2 px-5 bg-primary hover:bg-primary-hover text-white font-black rounded-xl transition-all shadow-lg shadow-primary/20 cursor-pointer border border-primary/15"
                          >
                            {submittingAnswers ? 'Submitting...' : 'Submit Answers'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        )}

      </main>
    </div>
  );
}
