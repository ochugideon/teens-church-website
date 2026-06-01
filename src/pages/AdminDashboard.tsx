import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users, CheckSquare, Calendar, Award, Bell, Plus, Trash2, Edit2, Search,
  LogOut, Check, X, Download, RefreshCw, Layers, BookOpen,
  Upload, Sparkles, TrendingUp, BarChart3, ClipboardList, BrainCircuit,
  Sun, Moon
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { TeenProfile, AttendanceRecord, TestResult, Announcement, Event, QuizTest } from '../types';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Active workspace tab
  const [activeTab, setActiveTab] = useState<'home' | 'teens' | 'attendance' | 'scores' | 'announcements' | 'events' | 'tests'>('home');

  // Core collections State
  const [teens, setTeens] = useState<TeenProfile[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [results, setResults] = useState<TestResult[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [tests, setTests] = useState<QuizTest[]>([]);

  // Statistics summaries
  const [stats, setStats] = useState({
    totalTeens: 0,
    attendanceRate: 0,
    upcomingEvents: 0,
    averageScore: 0
  });

  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Search & Filters Control
  const [teenSearch, setTeenSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [groupFilter, setGroupFilter] = useState('All');

  // Attendance Dates & Roll selection
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [markGrid, setMarkGrid] = useState<Record<string, 'Present' | 'Absent'>>({});

  // Teens Modals state
  const [showTeenModal, setShowTeenModal] = useState(false);
  const [editingTeen, setEditingTeen] = useState<TeenProfile | null>(null);
  const [teenForm, setTeenForm] = useState({
    fullName: '', username: '', age: '', gender: 'Male' as 'Male' | 'Female', phoneNumber: '',
    department: 'None', groupName: "Daniel's Band", profileImage: '', email: '', isActive: true
  });

  // Score Modal Spreadsheet & OCR analytics state
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [scoreForm, setScoreForm] = useState({
    subject: 'Bible Study',
    date: new Date().toISOString().split('T')[0]
  });
  const [spreadsheetRows, setSpreadsheetRows] = useState<Array<{ teenId: string; teenName: string; score: string; remarks: string }>>([]);
  const [scoresSubTab, setScoresSubTab] = useState<'list' | 'bulk' | 'analysis'>('list');
  const [ocrPreviewUrl, setOcrPreviewUrl] = useState<string>('');
  const [ocrLoading, setOcrLoading] = useState<boolean>(false);
  const [ocrResults, setOcrResults] = useState<Array<{ detectedName: string; matchedTeenId: string; score: number; remarks: string }>>([]);
  const [bulkSubject, setBulkSubject] = useState<string>('Bible Study');
  const [bulkDate, setBulkDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiAnalysisReport, setAiAnalysisReport] = useState<string>('');

  // Announcement Modal states
  const [showAnnModal, setShowAnnModal] = useState(false);
  const [annForm, setAnnForm] = useState({ title: '', content: '', category: 'General' as any });

  // Event Modal states
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '', description: '', date: new Date().toISOString().split('T')[0],
    time: '10:00', location: '', registrationOpen: true, imageUrl: ''
  });

  // Weekly Quiz Test Modals
  const [showTestModal, setShowTestModal] = useState(false);
  const [testForm, setTestForm] = useState({
    title: '',
    description: '',
    subject: 'Bible Study' as any,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    questions: [{ questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 }]
  });

  // Load database values
  const refreshData = async () => {
    setReloading(true);
    try {
      const [resTeens, resAttendance, resResults, resAnnouncements, resEvents, resTests, resStats] = await Promise.all([
        api.get('/teens'),
        api.get('/attendance'),
        api.get('/results'),
        api.get('/announcements'),
        api.get('/events'),
        api.get('/tests').catch(() => ({ data: [] })),
        api.get('/stats').catch(() => ({ data: { totalTeens: 0, attendanceRate: 85, upcomingEvents: 2, averageScore: 78 } }))
      ]);

      setTeens(resTeens.data);
      setAttendance(resAttendance.data);
      setResults(resResults.data);
      setAnnouncements(resAnnouncements.data);
      setEvents(resEvents.data);
      setTests(resTests.data || []);

      setStats({
        totalTeens: resTeens.data.length,
        attendanceRate: resStats.data.attendanceRate || 85,
        upcomingEvents: resEvents.data.filter((e: any) => new Date(e.date) >= new Date()).length,
        averageScore: resResults.data.length > 0
          ? Math.round(resResults.data.reduce((acc: number, r: any) => acc + r.score, 0) / resResults.data.length)
          : 0
      });

      // Synchronize attendance rolls
      const markings: Record<string, 'Present' | 'Absent'> = {};
      const statsForSelectedDate = resAttendance.data.filter((a: any) => a.date === selectedDate);
      resTeens.data.forEach((t: any) => {
        const item = statsForSelectedDate.find((a: any) => a.teenId === t.id);
        markings[t.id] = item ? item.status : 'Present';
      });
      setMarkGrid(markings);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg('Server connection idle.');
    } finally {
      setLoading(false);
      setReloading(false);
    }
  };

  useEffect(() => {
    if (user && user.role !== 'admin') navigate('/portal');
    refreshData();
  }, [user, selectedDate]);

  // Load teen students to spreadsheet automatically when modal opens
  useEffect(() => {
    if (showScoreModal && teens.length > 0) {
      setSpreadsheetRows(
        teens.map(t => ({
          teenId: t.id,
          teenName: t.fullName,
          score: '',
          remarks: ''
        }))
      );
    }
  }, [showScoreModal, teens]);

  // Core actions
  const submitTeen = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTeen) {
        await api.put(`/teens/${editingTeen.id}`, teenForm);
        setShowTeenModal(false);
        setEditingTeen(null);
        refreshData();
      } else {
        const response = await api.post('/teens', teenForm);
        const { teen, defaultPassword } = response.data;
        setShowTeenModal(false);
        setEditingTeen(null);
        await refreshData();
        
        // Show high-clarity instructions
        alert(
          `🎉 Enrolled Successfully!\n\n` +
          `Please share these login credentials with ${teen.fullName}:\n` +
          `• Membership ID: ${teen.membershipId || teen.membership_id}\n` +
          `• Username: ${teen.username}\n` +
          `• Temporary Password: ${defaultPassword || 'ChangeMe123!'}\n\n` +
          `On their first login, they will be immediately prompted to set their custom private password of choice.`
        );
      }
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Failed to submit profile.');
    }
  };

  const deleteTeenKey = async (id: string, name: string) => {
    if (window.confirm(`⚠️ Removing ${name} will clear their registered academic marks, quiz logs, and logins. Continue?`)) {
      try {
        await api.delete(`/teens/${id}`);
        refreshData();
      } catch (err) {
        alert('Failed to delete teenager profile.');
      }
    }
  };

  const openEditTeen = (t: TeenProfile) => {
    setEditingTeen(t);
    setTeenForm({
      fullName: t.fullName,
      username: t.username || '',
      age: t.age.toString(),
      gender: t.gender,
      phoneNumber: t.phoneNumber || '',
      department: t.department || 'None',
      groupName: t.groupName || "Daniel's Band",
      profileImage: t.profileImage || '',
      email: t.email || '',
      isActive: t.isActive !== false && t.is_active !== false
    });
    setShowTeenModal(true);
  };

  const submitAttendanceGrid = async () => {
    try {
      const records = Object.entries(markGrid).map(([teenId, status]) => ({ teenId, status }));
      await api.post('/attendance', { date: selectedDate, records });
      alert(`🎉 Attendance saved for date: ${selectedDate}`);
      refreshData();
    } catch (err) {
      alert('Failed to save attendance grid.');
    }
  };

  const submitSpreadsheetScores = async (e: React.FormEvent) => {
    e.preventDefault();
    const records = spreadsheetRows
      .filter(row => row.score.trim() !== '')
      .map(row => ({
        teenId: row.teenId,
        subject: scoreForm.subject,
        score: parseInt(row.score) || 0,
        date: scoreForm.date,
        remarks: row.remarks || 'Spreadsheet Entry Ledger'
      }));

    if (records.length === 0) {
      alert('Key in score grades for at least one teenager before saving!');
      return;
    }

    if (records.some(r => r.score < 0 || r.score > 100)) {
      alert('Grades must be between 0 and 100!');
      return;
    }

    try {
      await api.post('/results/bulk', { records });
      alert(`🎉 Bulk saved ${records.length} scores successfully!`);
      setShowScoreModal(false);
      setSpreadsheetRows([]);
      refreshData();
    } catch (err) {
      alert('Failed to record spreadsheet marks.');
    }
  };

  const handleOcrFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setOcrPreviewUrl(base64);
      setOcrLoading(true);
      try {
        const res = await api.post('/results/parse-ocr', { imageBase64: base64 });
        setOcrResults(res.data.records || []);
      } catch (err) {
        alert('Failed to analyze written document with AI.');
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const submitBulkOcrScores = async () => {
    const list = ocrResults
      .filter(r => r.matchedTeenId && r.score !== undefined)
      .map(r => ({
        teenId: r.matchedTeenId,
        subject: bulkSubject,
        score: r.score,
        date: bulkDate,
        remarks: r.remarks || 'AI Vision Scan Entry'
      }));

    if (list.length === 0) {
      alert('Match names and fill score fields before submitting!');
      return;
    }

    try {
      await api.post('/results/bulk', { records: list });
      alert(`🎉 Compiled and saved ${list.length} quiz scores!`);
      setOcrResults([]);
      setOcrPreviewUrl('');
      setScoresSubTab('list');
      refreshData();
    } catch (err) {
      alert('Failed to save bulk transcribed scanner data.');
    }
  };

  const runAiPerformanceAnalysis = async () => {
    setAiAnalysisReport('');
    setIsAnalyzing(true);
    try {
      const res = await api.post('/results/ai-analysis');
      setAiAnalysisReport(res.data.analysis || 'Analysis payload empty.');
    } catch (err) {
      alert('Pastor feedback consulting engine error.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteResult = async (id: string) => {
    if (window.confirm('Delete score card permanently?')) {
      try {
        await api.delete(`/results/${id}`);
        refreshData();
      } catch (err) {
        alert('Failed to remove score card.');
      }
    }
  };

  const submitAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/announcements', annForm);
      setShowAnnModal(false);
      setAnnForm({ title: '', content: '', category: 'General' });
      refreshData();
    } catch (err) {
      alert('Failed to publish updates.');
    }
  };

  const deleteAnnouncement = async (id: string) => {
    if (window.confirm('Delete this broadcast update?')) {
      try {
        await api.delete(`/announcements/${id}`);
        refreshData();
      } catch (err) {
        alert('Failed to remove notice bulletin.');
      }
    }
  };

  const submitEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/events', eventForm);
      setShowEventModal(false);
      setEventForm({
        title: '', description: '', date: new Date().toISOString().split('T')[0],
        time: '10:00', location: '', registrationOpen: true, imageUrl: ''
      });
      refreshData();
    } catch (err) {
      alert('Event scheduled failed.');
    }
  };

  const deleteEvent = async (id: string) => {
    if (window.confirm('Delete calendar regional event scheduled files?')) {
      try {
        await api.delete(`/events/${id}`);
        refreshData();
      } catch (err) {
        alert('Failed to delete.');
      }
    }
  };

  const handleCreateQuizTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testForm.title.trim()) {
      alert('Quiz title is required.');
      return;
    }
    const hasInvalid = testForm.questions.some(q => !q.questionText.trim() || q.options.some(o => !o.trim()));
    if (hasInvalid) {
      alert('Ensure all questions have text content and Exactly 4 options filled out.');
      return;
    }
    try {
      await api.post('/tests', testForm);
      setShowTestModal(false);
      setTestForm({
        title: '', description: '', subject: 'Bible Study',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1050).toISOString().split('T')[0],
        questions: [{ questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 }]
      });
      refreshData();
    } catch (err) {
      alert('Failed to upload weekly quiz questionnaire.');
    }
  };

  const handleDeleteQuizTest = async (id: string) => {
    if (window.confirm('Remove interactive test folder? This pauses submissions.')) {
      try {
        await api.delete(`/tests/${id}`);
        refreshData();
      } catch (err) {
        alert('Failed to delete weekly test.');
      }
    }
  };

  const toggleQuizStatus = async (item: QuizTest) => {
    try {
      await api.put(`/tests/${item.id}`, { active: !item.active });
      refreshData();
    } catch (err) {
      alert('Failed to prioritize test states.');
    }
  };

  const exportCSVReport = (type: 'attendance' | 'results') => {
    let headers = '';
    let rows: string[] = [];
    if (type === 'attendance') {
      headers = 'ID,Teen Name,Date,Status,Marked By\n';
      rows = attendance.map(a => `"${a.id}","${a.teenName}","${a.date}","${a.status}","${a.markedBy}"`);
    } else {
      headers = 'ID,Teen Name,Subject,Score,Date,Remarks\n';
      rows = results.map(r => `"${r.id}","${r.teenName}","${r.subject}","${r.score}","${r.date}","${r.remarks || ''}"`);
    }
    const blob = new Blob([headers + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${type}_marks_export_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredTeens = teens.filter(t => {
    const searchLow = teenSearch.toLowerCase();
    const tMid = t.membershipId || t.membership_id || '';
    const matchStr = t.fullName.toLowerCase().includes(searchLow) ||
                     (t.phoneNumber && t.phoneNumber.includes(teenSearch)) ||
                     t.username.toLowerCase().includes(searchLow) ||
                     tMid.toLowerCase().includes(searchLow);
    const matchDept = deptFilter === 'All' || t.department === deptFilter;
    const matchGroup = groupFilter === 'All' || t.groupName === groupFilter;
    return matchStr && matchDept && matchGroup;
  });

  return (
    <div className="bg-brand-bg min-h-screen text-brand-text font-sans flex flex-col md:flex-row">
      
      {/* SIDEBAR NAVIGATION CONTROL */}
      <aside className="w-full md:w-64 bg-slate-950 border-r border-brand-border/60 flex flex-col shrink-0">
        <div className="p-6 border-b border-brand-border/40 flex items-center space-x-2.5">
          <div className="p-1.5 bg-primary rounded-lg text-white font-black animate-pulse">
            <Users className="w-5 h-5 fill-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-white text-xs leading-none">Console Area</h1>
            <p className="text-[9px] text-accent font-mono uppercase tracking-widest font-bold mt-1">Instructor Desks</p>
          </div>
        </div>

        <div className="p-4 border-b border-brand-border/30 bg-slate-900/40 text-center space-y-2">
          <div className="w-11 h-11 rounded-full bg-primary/25 border-2 border-primary text-white font-black text-xs flex items-center justify-center mx-auto shadow-md shadow-primary/10">
            {user?.fullName?.charAt(0) || 'I'}
          </div>
          <div>
            <h4 className="font-bold text-white text-xs leading-none truncate">{user?.fullName}</h4>
            <p className="text-[9px] text-zinc-500 font-mono mt-1 uppercase">SABBATH INSTRUCTOR</p>
          </div>
        </div>

        <nav className="p-4 space-y-1.5 flex-1 text-xs font-bold font-sans">
          {[
            { id: 'home', label: 'Overview Metrics', icon: Layers },
            { id: 'teens', label: 'Young Students (Roster)', icon: Users },
            { id: 'attendance', label: 'Mark Attendance Register', icon: CheckSquare },
            { id: 'scores', label: 'Dynamic Score Sheets', icon: Award },
            { id: 'tests', label: 'Publish Quiz Trivia', icon: BookOpen },
            { id: 'announcements', label: 'Broadcaster Center', icon: Bell },
            { id: 'events', label: 'Events Coordinator', icon: Calendar }
          ].map(menu => {
            const Icon = menu.icon;
            return (
              <button
                key={menu.id}
                onClick={() => setActiveTab(menu.id as any)}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl border transition-all ${
                  activeTab === menu.id
                    ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20'
                    : 'text-brand-muted border-transparent hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{menu.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-brand-border/45 bg-slate-950 space-y-2">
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
            onClick={() => { logout(); navigate('/'); }}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-brand-muted hover:text-white rounded-xl border border-brand-border/40 font-bold flex justify-center items-center space-x-2 text-xs transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Desk</span>
          </button>
        </div>
      </aside>

      {/* CORE FRAME CONTENT WORKSPACE */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
        
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 bg-brand-bg-card/25 border border-brand-border/55 rounded-3xl gap-4">
          <div className="space-y-1">
            <span className="text-[10px] text-accent font-mono tracking-widest font-extrabold uppercase block">Sabbath Class Instructors Portal 2026</span>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {activeTab === 'home' && 'Statistical Health Indices'}
              {activeTab === 'teens' && 'Youth & Registered Teens Profiles'}
              {activeTab === 'attendance' && 'Mark Sabbath Class Rolls'}
              {activeTab === 'scores' && 'Bible Study Academic Performance'}
              {activeTab === 'announcements' && 'Publish shephards notice bulletins'}
              {activeTab === 'events' && 'Calendar Event Coordinators'}
              {activeTab === 'tests' && 'Set Multi-Choice Quizzes'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={refreshData}
              disabled={reloading}
              className="p-2.5 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-white rounded-xl border border-brand-border/40 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${reloading ? 'animate-spin text-primary' : ''}`} />
            </button>

            {activeTab === 'teens' && (
              <button
                onClick={() => { setEditingTeen(null); setTeenForm({ fullName: '', username: '', age: '', gender: 'Male', phoneNumber: '', department: 'None', groupName: "Daniel's Band", profileImage: '', email: '', isActive: true }); setShowTeenModal(true); }}
                className="px-4.5 py-2.5 bg-primary hover:bg-primary-hover text-white font-extrabold rounded-xl text-xs flex items-center space-x-1 shadow-md shadow-primary/15 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Enroll Highschool Teen</span>
              </button>
            )}

            {activeTab === 'scores' && (
              <>
                <button
                  type="button"
                  onClick={() => exportCSVReport('results')}
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-900 border border-brand-border/60 text-brand-text font-bold text-xs rounded-xl flex items-center space-x-1 transition-all cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Spreadsheet (CSV)</span>
                </button>
                <button
                  onClick={() => setShowScoreModal(true)}
                  className="px-4.5 py-2.5 bg-primary hover:bg-primary-hover text-white font-black rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-primary/15 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Spreadsheet Roll Grid</span>
                </button>
              </>
            )}

            {activeTab === 'announcements' && (
              <button
                onClick={() => setShowAnnModal(true)}
                className="px-4.5 py-2.5 bg-primary hover:bg-primary-hover text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Broadcaster Bulletin Notice</span>
              </button>
            )}

            {activeTab === 'events' && (
              <button
                onClick={() => setShowEventModal(true)}
                className="px-4.5 py-2.5 bg-primary hover:bg-primary-hover text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Coordinators Event scheduler</span>
              </button>
            )}
          </div>
        </header>

        {loading ? (
          <div className="py-20 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto" />
            <p className="text-xs text-brand-muted font-mono animate-pulse">Consulting virtual database desks...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* OVERVIEW DASHBOARD INDEX */}
            {activeTab === 'home' && (
              <motion.div key="ov" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                
                {/* METRICS ROW CARDS */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl shadow-lg space-y-1">
                    <span className="text-[10px] font-mono text-brand-muted font-black uppercase">Teens Directory Roster</span>
                    <p className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none pt-1">
                      {stats.totalTeens} <span className="text-xs text-brand-muted font-normal font-sans">profiles</span>
                    </p>
                    <p className="text-[9px] text-brand-muted font-mono pt-2">Active records synced</p>
                  </div>

                  <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl shadow-lg space-y-1">
                    <span className="text-[10px] font-mono text-brand-muted font-black uppercase">Marked Roll Rating</span>
                    <p className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none pt-1">
                      {stats.attendanceRate}%
                    </p>
                    <p className="text-[9px] text-emerald-400 pt-2 font-mono">⭐️ Consistent weekly ratings</p>
                  </div>

                  <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl shadow-lg space-y-1">
                    <span className="text-[10px] font-mono text-brand-muted font-black uppercase">Upcoming Activities</span>
                    <p className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none pt-1">
                      {stats.upcomingEvents} Event(s)
                    </p>
                    <p className="text-[9px] text-accent pt-2 font-mono">🔔 Registrations active</p>
                  </div>

                  <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl shadow-lg space-y-1">
                    <span className="text-[10px] font-mono text-brand-muted font-black uppercase">Average Quiz Grades</span>
                    <p className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none pt-1">
                      {stats.averageScore} / 100
                    </p>
                    <p className="text-[9px] text-amber-450 pt-2 font-mono">📈 Highschool class metrics</p>
                  </div>
                </div>

                {/* GRAPHICS HISTORIC TREND COLUMN CHART */}
                <div className="bg-brand-bg-card/20 border border-brand-border/60 p-6 rounded-3xl shadow-lg space-y-5">
                  <div>
                    <h3 className="font-extrabold text-white text-sm font-sans tracking-tight">Class Study Bands Performance Chart</h3>
                    <p className="text-xs text-brand-muted">Correlating weekly roll ratings with Bible jeopardy quiz margins across age classes.</p>
                  </div>

                  <div className="h-64 w-full flex items-end justify-between px-6 pt-5 bg-slate-950 border border-brand-border/45 rounded-2xl relative">
                    <div className="absolute inset-x-0 top-1/4 border-t border-brand-border/30 text-[9px] text-slate-600 font-mono pl-3">75 marks grade</div>
                    <div className="absolute inset-x-0 top-2/4 border-t border-brand-border/30 text-[9px] text-slate-600 font-mono pl-3">50 marks grade</div>
                    <div className="absolute inset-x-0 top-3/4 border-t border-brand-border/30 text-[9px] text-slate-600 font-mono pl-3">25 marks grade</div>

                    {[
                      { band: "Daniel's Band (14-15)", attendance: '82%', avgScore: '89', color: 'bg-primary' },
                      { band: "Grace Class (16-19)", attendance: '94%', avgScore: '92', color: 'bg-secondary' },
                      { band: "Zion Group (11-13)", attendance: '78%', avgScore: '75', color: 'bg-accent' }
                    ].map((item, idx) => (
                      <div key={idx} className="flex flex-col items-center space-y-3 relative z-10 w-1/4">
                        <div className="flex space-x-2.5 items-end h-32">
                          <div style={{ height: `${parseInt(item.attendance)}%` }} className="w-5 bg-slate-800 rounded-t-xs" />
                          <div style={{ height: `${parseInt(item.avgScore)}%` }} className={`w-5 ${item.color} rounded-t-xs`} />
                        </div>
                        <div className="text-center font-mono">
                          <p className="text-[10px] font-bold text-white truncate max-w-[125px]">{item.band}</p>
                          <p className="text-[9px] text-brand-muted mt-0.5">Roll: {item.attendance} | Avg: {item.avgScore}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* DOUBLE PANEL ACTION TICKERS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-brand-bg-card/25 border border-brand-border/60 p-6 rounded-3xl shadow-lg space-y-3.5">
                    <h4 className="font-extrabold text-white font-sans text-xs uppercase tracking-wider">Recent Graded submissions</h4>
                    <div className="divide-y divide-brand-border/40 text-xs">
                      {results.slice(0, 4).map(r => (
                        <div key={r.id} className="py-3 flex justify-between items-center">
                          <div>
                            <p className="font-bold text-white">{r.teenName}</p>
                            <p className="text-[9px] text-brand-muted font-mono mt-0.5">{r.subject} &bull; {r.date}</p>
                          </div>
                          <span className={`px-2 py-0.5 font-mono text-[11px] font-bold rounded-lg ${r.score >= 80 ? 'text-emerald-450 bg-emerald-950/25 border border-emerald-900/30' : 'text-primary bg-primary/25 border border-primary/20'}`}>
                            {r.score} marks
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-950 border border-brand-border/60 p-6 rounded-3xl space-y-4">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider font-mono text-accent">Latest regional Broadcast Bulletins</h4>
                    <div className="space-y-3 text-xs">
                      {announcements.slice(0, 2).map(ann => (
                        <div key={ann.id} className="p-3 bg-slate-905 border border-brand-border/30 rounded-xl space-y-1">
                          <h5 className="font-semibold text-white truncate text-xs">{ann.title}</h5>
                          <p className="text-[11px] text-brand-muted leading-relaxed line-clamp-2">{ann.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

            {/* TEENS DIRECTORY ROSTER */}
            {activeTab === 'teens' && (
              <motion.div key="teens" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                
                {/* SEARCH AND COMBINED SELECTORS BAR */}
                <div className="bg-brand-bg-card/20 border border-brand-border/55 p-5 rounded-2xl flex flex-col sm:flex-row gap-4 items-center shadow-lg">
                  <div className="relative w-full sm:flex-1">
                    <Search className="absolute top-3 left-4 text-brand-muted w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search youngster profiles by name, phone contact, or logins..."
                      value={teenSearch}
                      onChange={(e) => setTeenSearch(e.target.value)}
                      className="w-full pl-11 pr-4 py-2 rounded-xl border border-brand-border/60 outline-none focus:border-primary text-xs text-white bg-slate-950 font-sans"
                    />
                  </div>

                  <div className="flex space-x-3 w-full sm:w-auto">
                    <select
                      value={deptFilter}
                      onChange={(e) => setDeptFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-brand-border/60 outline-none text-xs bg-slate-950 text-brand-text font-mono cursor-pointer font-bold"
                    >
                      <option value="All">All Service Depts</option>
                      <option value="Choir">Choir</option>
                      <option value="Drama">Drama</option>
                      <option value="Media">Media</option>
                      <option value="Ushering">Ushering</option>
                      <option value="None">None</option>
                    </select>

                    <select
                      value={groupFilter}
                      onChange={(e) => setGroupFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-brand-border/60 outline-none text-xs bg-slate-950 text-brand-text font-mono cursor-pointer font-bold"
                    >
                      <option value="All">All Study Bands</option>
                      <option value="Daniel's Band">Daniel's Band</option>
                      <option value="Grace Class">Grace Class</option>
                      <option value="Zion Group">Zion Group</option>
                    </select>
                  </div>
                </div>

                {/* PROFILES GALLERY GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTeens.length > 0 ? (
                    filteredTeens.map(teen => (
                      <div key={teen.id} className="bg-slate-950 border border-brand-border/60 rounded-3xl overflow-hidden hover:border-primary/50 transition-all shadow-md flex flex-col justify-between">
                        <div className="p-6 space-y-4">
                          <div className="flex items-center space-x-4">
                            <img
                              src={teen.profileImage}
                              alt={teen.fullName}
                              className="w-14 h-14 rounded-full object-cover ring-2 ring-primary mx-auto shadow-sm"
                              referrerPolicy="no-referrer"
                            />
                            <div className="truncate">
                              <h4 className="font-extrabold text-white text-xs sm:text-sm truncate leading-tight">{teen.fullName}</h4>
                              <p className="text-[9px] text-accent font-mono uppercase tracking-widest font-black mt-1 leading-none">🆔 ID: <span className="font-bold text-slate-200">{teen.membershipId || teen.membership_id}</span></p>
                              <p className="text-[10px] text-brand-muted font-mono mt-1 leading-none">🔑 U: <span className="font-bold text-slate-200">{teen.username}</span></p>
                              <div className="mt-1 flex items-center space-x-1">
                                <span className={`w-1.5 h-1.5 rounded-full ${(teen.isActive !== false && teen.is_active !== false) ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                <span className={`text-[8.5px] uppercase font-bold tracking-wider font-mono ${(teen.isActive !== false && teen.is_active !== false) ? 'text-emerald-400' : 'text-red-400'}`}>
                                  {(teen.isActive !== false && teen.is_active !== false) ? 'Active' : 'Deactivated'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-brand-border/40 pt-3 text-brand-muted leading-normal">
                            <div>
                              <p>Age Bracket: <b className="text-white">{teen.age} years</b></p>
                              <p>Gender: <b className="text-white">{teen.gender}</b></p>
                              <p>Study Band: <b className="text-slate-350">{teen.groupName}</b></p>
                            </div>
                            <div>
                              <p>Department: <b className="text-white">{teen.department}</b></p>
                              <p>Email Desk: <b className="text-slate-350 truncate block max-w-[100px]" title={teen.email}>{teen.email || 'None'}</b></p>
                              <p>Enrolled: <b className="text-white">{teen.joinedDate}</b></p>
                            </div>
                          </div>
                        </div>

                        <div className="px-6 py-4 bg-slate-900/40 border-t border-brand-border/40 flex justify-between items-center mt-3">
                          <span className="text-[10px] text-brand-muted truncate max-w-[130px] font-mono font-medium">📞 {teen.phoneNumber || 'None listed'}</span>
                          <div className="flex space-x-2 shrink-0">
                            <button
                              onClick={() => openEditTeen(teen)}
                              className="p-1.5 text-zinc-400 hover:text-white bg-slate-950 border border-brand-border/50 hover:border-primary rounded-lg transition-all cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteTeenKey(teen.id, teen.fullName)}
                              className="p-1.5 text-zinc-400 hover:text-white bg-slate-950 border border-brand-border/50 hover:border-primary rounded-lg transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-3 text-center py-20 bg-slate-950 border border-brand-border/60 rounded-3xl text-sm text-brand-muted italic shadow-inner">
                      No youngster profiles found in folder matching those filter metrics!
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ATTENDANCE MARKING GRID */}
            {activeTab === 'attendance' && (
              <motion.div key="att" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                
                {/* DATE SELECT INPUT BAR */}
                <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 shadow-lg">
                  <div className="flex items-center space-x-3.5 w-full sm:w-auto">
                    <span className="text-xs font-mono font-bold text-brand-muted uppercase">Selected Sabbath Date:</span>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="px-4 py-1.5 border border-brand-border/55 rounded-xl text-xs outline-none bg-slate-950 text-white font-mono cursor-pointer"
                    />
                  </div>

                  <div className="flex space-x-3 w-full sm:w-auto self-end sm:self-center justify-end">
                    <button
                      type="button"
                      onClick={() => exportCSVReport('attendance')}
                      className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-brand-border/60 text-brand-text font-bold text-xs rounded-xl flex items-center space-x-1 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Logs CSV</span>
                    </button>
                    <button
                      onClick={submitAttendanceGrid}
                      className="px-5 py-2 bg-primary hover:bg-primary-hover text-white font-black rounded-xl text-xs shadow-md shadow-primary/10 transition-colors cursor-pointer"
                    >
                      Save Roll Roll
                    </button>
                  </div>
                </div>

                {/* THE GRID ATTENDANCE SHEET */}
                <div className="bg-slate-950 border border-brand-border/60 rounded-3xl overflow-hidden shadow-xl">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900 border-b border-brand-border/40 text-[10px] font-mono font-bold text-brand-muted uppercase">
                      <tr>
                        <th className="p-4">Teen Student</th>
                        <th className="p-4">Study Band Class</th>
                        <th className="p-4">Manual Roll Status</th>
                        <th className="p-4 text-center">Toggles Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border/30">
                      {teens.map(teen => {
                        const status = markGrid[teen.id] || 'Present';
                        return (
                          <tr key={teen.id} className="hover:bg-slate-900/30">
                            <td className="p-4 font-bold text-white">{teen.fullName}</td>
                            <td className="p-4 text-brand-muted font-mono">{teen.groupName}</td>
                            <td className="p-4">
                              <span className={`px-2.5 py-1 rounded-lg font-mono font-bold text-[10px] uppercase tracking-wider border leading-none inline-block ${status === 'Present' ? 'bg-emerald-950/25 text-emerald-400 border-emerald-900/35' : 'bg-red-950/25 text-red-400 border-red-900/30'}`}>
                                {status === 'Present' ? '● PRESENT' : '○ ABSENT'}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <div className="inline-flex rounded-lg overflow-hidden border border-brand-border/40">
                                <button
                                  type="button"
                                  onClick={() => setMarkGrid(prev => ({ ...prev, [teen.id]: 'Present' }))}
                                  className={`px-3 py-1.5 text-[10px] font-extrabold font-mono cursor-pointer transition-all ${status === 'Present' ? 'bg-primary text-white' : 'bg-slate-950 text-brand-muted hover:text-white'}`}
                                >
                                  Present
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMarkGrid(prev => ({ ...prev, [teen.id]: 'Absent' }))}
                                  className={`px-3 py-1.5 text-[10px] font-extrabold font-mono cursor-pointer transition-all ${status === 'Absent' ? 'bg-primary text-white' : 'bg-slate-950 text-brand-muted hover:text-white'}`}
                                >
                                  Absent
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

              </motion.div>
            )}

            {/* ACADEMIC QUIZZES REGISTER & OCR */}
            {activeTab === 'scores' && (
              <motion.div key="scores" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                
                {/* TRIPLE SUB TAB SELECT ACTIONS */}
                <div className="flex flex-wrap gap-2 p-1.5 bg-slate-950 border border-brand-border/40 rounded-2xl max-w-lg">
                  {[
                    { id: 'list', label: 'Recorded Database', icon: Award },
                    { id: 'bulk', label: 'Monthly OCR Scanner', icon: Upload },
                    { id: 'analysis', label: 'Intelligence Analysis', icon: Sparkles }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setScoresSubTab(tab.id as any)}
                      className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-center flex items-center justify-center space-x-1.5 ${scoresSubTab === tab.id ? 'bg-primary text-white shadow-md shadow-primary/10' : 'text-brand-muted hover:text-white'}`}
                    >
                      <tab.icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* DB DATABASE LISTING TABLE */}
                {scoresSubTab === 'list' && (
                  <div className="bg-slate-950 border border-brand-border/60 rounded-3xl overflow-hidden shadow-xl animate-fade-in">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 border-b border-brand-border/40 text-[10px] font-mono font-bold text-brand-muted uppercase">
                        <tr>
                          <th className="p-4 text-white">Youth Student Name</th>
                          <th className="p-4 text-white">Quiz Subject</th>
                          <th className="p-4 text-white">Marks Score</th>
                          <th className="p-4 text-white">Teacher Remarks Feedback</th>
                          <th className="p-4 text-center text-white">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-border/30">
                        {results.length > 0 ? (
                          results.map(r => (
                            <tr key={r.id} className="hover:bg-slate-900/30">
                              <td className="p-4 font-bold text-white">{r.teenName}</td>
                              <td className="p-4">
                                <span className="px-2 py-0.5 bg-primary/20 text-accent border border-primary/20 rounded font-mono text-[9px]">
                                  {r.subject}
                                </span>
                              </td>
                              <td className="p-4 font-mono">
                                <span className={`font-mono font-black ${r.score >= 80 ? 'text-emerald-400' : 'text-primary'}`}>
                                  {r.score} marks
                                </span>
                              </td>
                              <td className="p-4 italic text-brand-muted truncate max-w-xs">{r.remarks || 'No shephards feedback logged'}</td>
                              <td className="p-4 text-center">
                                <button
                                  onClick={() => deleteResult(r.id)}
                                  className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-slate-900 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="p-12 text-center text-brand-muted italic">No performance reports cataloged in system.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* BULK MONTHLY OCR PARSING SCANNER */}
                {scoresSubTab === 'bulk' && (
                  <div className="space-y-6">
                    <div className="bg-slate-950 p-5 rounded-2xl border border-brand-border/55 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                      <div className="space-y-1">
                        <h4 className="font-bold text-white text-sm">Automated Vision OCR Script Transcriber</h4>
                        <p className="text-brand-muted text-[11px] leading-relaxed">Assign category, pick date, then drag-and-drop file images of handwritten classroom quiz scores. AI will parse values instantly.</p>
                      </div>

                      <div className="flex flex-wrap gap-2.5 w-full sm:w-auto shrink-0 font-mono text-[10px]">
                        <div className="space-y-1">
                          <span className="text-[9px] text-brand-muted block uppercase">Quiz Category</span>
                          <select
                            value={bulkSubject}
                            onChange={(e) => setBulkSubject(e.target.value)}
                            className="bg-slate-900 border border-brand-border/40 rounded-lg text-xs py-1.5 px-3 outline-none text-white font-bold"
                          >
                            <option value="Bible Study">Bible Study</option>
                            <option value="Memory Verse">Memory Verse</option>
                            <option value="Leadership Training">Leadership Training</option>
                            <option value="Weekly Quiz">Weekly Quiz</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] text-brand-muted block uppercase">Quiz Date</span>
                          <input
                            type="date"
                            value={bulkDate}
                            onChange={(e) => setBulkDate(e.target.value)}
                            className="bg-slate-900 border border-brand-border/40 rounded-lg text-xs py-1 px-2.5 outline-none text-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                      
                      {/* Drag Card */}
                      <div className="col-span-1 lg:col-span-2 space-y-4">
                        <div className="bg-brand-bg-card/20 border border-brand-border/60 rounded-3xl p-6 flex flex-col space-y-4">
                          <h4 className="text-accent font-extrabold text-[10px] tracking-wider uppercase font-mono">Paper Scans Uploader</h4>
                          
                          <label className="border-2 border-dashed border-brand-border/60 hover:border-primary rounded-2xl p-8 hover:bg-primary/5 cursor-pointer text-center flex flex-col items-center justify-center space-y-3.5 transition-all outline-none">
                            <input type="file" accept="image/*" onChange={handleOcrFileChange} className="hidden" disabled={ocrLoading} />
                            <Upload className="w-8 h-8 text-primary stroke-1" />
                            <div className="space-y-1">
                              <span className="text-xs font-bold text-white block">Pick Classroom Score Scanning</span>
                              <span className="text-[9px] text-brand-muted font-mono">JPG, PNG up to 10MB formats</span>
                            </div>
                          </label>

                          {ocrPreviewUrl && (
                            <div className="space-y-2">
                              <span className="text-[9px] font-mono text-brand-muted uppercase">Scanning Document Preview:</span>
                              <div className="h-44 bg-slate-950 rounded-xl overflow-hidden border border-brand-border/40 flex items-center justify-center relative shadow-inner">
                                <img src={ocrPreviewUrl} alt="scan preview" className="h-full w-full object-contain filter brightness-90" referrerPolicy="no-referrer" />
                                {ocrLoading && (
                                  <div className="absolute inset-0 bg-slate-900/80 flex flex-col justify-center items-center text-white space-y-2">
                                    <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                                    <span className="text-[11px] font-bold font-mono tracking-widest uppercase">Consulting AI Transcriber...</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Spreadsheet OCR rows */}
                      <div className="col-span-1 lg:col-span-3 bg-brand-bg-card/25 border border-brand-border/60 rounded-3xl p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center pb-2.5 border-b border-brand-border/40">
                            <h4 className="text-white font-extrabold text-xs sm:text-sm">Review Detected Transcriptions Row entries</h4>
                            <button
                              type="button"
                              onClick={() => setOcrResults([...ocrResults, { detectedName: 'Blank row entry', matchedTeenId: '', score: 80, remarks: 'Scanner override values' }])}
                              className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-900 border border-brand-border/40 text-brand-text text-[9px] font-bold rounded-lg flex items-center space-x-1 cursor-pointer"
                            >
                              <Plus className="w-3 h-3 text-accent" />
                              <span>Add Row Log</span>
                            </button>
                          </div>

                          {ocrResults.length > 0 ? (
                            <div className="overflow-x-auto max-h-[350px]">
                              <table className="w-full text-left text-xs text-slate-305">
                                <thead className="bg-slate-900 font-mono text-[9px] font-bold text-brand-muted uppercase">
                                  <tr>
                                    <th className="p-3">Paper Handwritten Name</th>
                                    <th className="p-3">Matched Student Record</th>
                                    <th className="p-3 w-20">Score</th>
                                    <th className="p-3 text-center">Delete</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-brand-border/40">
                                  {ocrResults.map((rec, idx) => (
                                    <tr key={idx} className="hover:bg-slate-900/20">
                                      <td className="p-3 font-mono text-[11px] text-white italic">{rec.detectedName}</td>
                                      <td className="p-3">
                                        <select
                                          value={rec.matchedTeenId}
                                          onChange={(e) => {
                                            const updated = [...ocrResults];
                                            updated[idx].matchedTeenId = e.target.value;
                                            setOcrResults(updated);
                                          }}
                                          className="w-full px-2 py-1.5 rounded-lg border border-brand-border/55 outline-none text-xs bg-slate-950 text-white font-semibold cursor-pointer"
                                        >
                                          <option value="">-- Choose matching student profile --</option>
                                          {teens.map(t => <option key={t.id} value={t.id}>{t.fullName}</option>)}
                                        </select>
                                      </td>
                                      <td className="p-3">
                                        <input
                                          type="number"
                                          min={0}
                                          max={100}
                                          value={rec.score}
                                          onChange={(e) => {
                                            const val = Math.min(Math.max(parseInt(e.target.value) || 0, 0), 100);
                                            const updated = [...ocrResults];
                                            updated[idx].score = val;
                                            setOcrResults(updated);
                                          }}
                                          className="w-full px-2 py-1 rounded bg-slate-950 border border-brand-border/50 text-white font-mono text-center text-xs font-bold"
                                        />
                                      </td>
                                      <td className="p-3 text-center">
                                        <button type="button" onClick={() => setOcrResults(ocrResults.filter((_, i) => i !== idx))} className="p-1 text-zinc-400 hover:text-white rounded hover:bg-slate-900 cursor-pointer">
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="py-14 text-center text-brand-muted space-y-2 md:py-20 bg-slate-950 rounded-2xl border border-dashed border-brand-border/45">
                              <ClipboardList className="w-8 h-8 mx-auto text-brand-muted stroke-1 animate-bounce" />
                              <p className="text-xs font-bold text-slate-300">No scanner lines transcribed yet.</p>
                              <p className="text-[10px] text-brand-muted leading-relaxed max-w-sm mx-auto">Upload scanned written cards on the left, or click "Add Row Log" to start keying grades inside list fields.</p>
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-brand-border/40 flex flex-col sm:flex-row gap-3 justify-between items-center text-[10px] font-mono leading-none">
                          <span className="text-brand-muted">Verified matches: <b className="text-white">{ocrResults.filter(r => r.matchedTeenId).length} / {ocrResults.length} records mapped</b></span>
                          <button
                            type="button"
                            onClick={submitBulkOcrScores}
                            disabled={ocrResults.length === 0 || ocrLoading}
                            className="px-5 py-2 bg-primary hover:bg-primary-hover text-white font-black rounded-lg text-xs cursor-pointer shadow-md disabled:opacity-50"
                          >
                            Save Bulk Scores ({ocrResults.length})
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* DB INTELLIGENCE PASTORS memo */}
                {scoresSubTab === 'analysis' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl">
                        <span className="text-[10px] font-mono text-brand-muted font-bold block uppercase">Cumulative Average</span>
                        <p className="text-2xl font-black text-primary pt-1">
                          {results.length > 0 ? (results.reduce((acc, r) => acc + r.score, 0) / results.length).toFixed(1) : '0.0'}
                        </p>
                        <p className="text-[10px] text-brand-muted mt-1 font-sans">Across check-ins</p>
                      </div>

                      <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl">
                        <span className="text-[10px] font-mono text-brand-muted font-bold block uppercase">Passing Safety ratio</span>
                        <p className="text-2xl font-black text-emerald-400 pt-1">
                          {results.length > 0 ? ((results.filter(r => r.score >= 60).length / results.length) * 100).toFixed(0) : '0'}%
                        </p>
                        <p className="text-[10px] text-brand-muted mt-1 font-sans">Scores above 60 threshold</p>
                      </div>

                      <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl">
                        <span className="text-[10px] font-mono text-brand-muted font-bold block uppercase">Exemplary Grade (A)</span>
                        <p className="text-2xl font-black text-amber-400 pt-1">
                          {results.filter(r => r.score >= 90).length} teenagers
                        </p>
                        <p className="text-[10px] text-brand-muted mt-1 font-sans">Scored Grade A (&ge;90)</p>
                      </div>

                      <div className="bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-2xl">
                        <span className="text-[10px] font-mono text-brand-muted font-bold block uppercase">Pastoral counseling desks</span>
                        <p className="text-2xl font-black text-red-400 pt-1">
                          {results.filter(r => r.score < 60).length} scholars
                        </p>
                        <p className="text-[10px] text-brand-muted mt-1 font-sans">Under 60 grade threshold</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                      <div className="col-span-1 lg:col-span-2 bg-brand-bg-card/20 border border-brand-border/60 p-6 rounded-3xl space-y-4">
                        <h4 className="font-extrabold text-white text-xs uppercase font-mono tracking-wider">Honor Grade scale indices</h4>
                        <div className="space-y-3.5 text-xs text-brand-muted">
                          {(() => {
                            const total = results.length || 1;
                            const f = (min: number, max: number) => results.filter(r => r.score >= min && r.score <= max).length;
                            return (
                              <div className="space-y-3.5">
                                {[
                                  { label: 'Grade A (90 - 100)', count: f(90, 100), pct: ((f(90, 100)/total)*100).toFixed(0), color: 'bg-emerald-500' },
                                  { label: 'Grade B (80 - 89)', count: f(80, 89), pct: ((f(80, 89)/total)*100).toFixed(0), color: 'bg-teal-500' },
                                  { label: 'Grade C (70 - 79)', count: f(70, 79), pct: ((f(70, 79)/total)*100).toFixed(0), color: 'bg-amber-500' },
                                  { label: 'Grade F (< 60)', count: results.filter(r => r.score < 60).length, pct: ((results.filter(r => r.score < 60).length/total)*100).toFixed(0), color: 'bg-red-500' }
                                ].map(row => (
                                  <div key={row.label} className="space-y-1">
                                    <div className="flex justify-between items-center text-[10.5px]">
                                      <span className="font-bold text-slate-350">{row.label}</span>
                                      <span className="font-mono text-white font-extrabold">{row.count} ({row.pct}%)</span>
                                    </div>
                                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                                      <div className={`h-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="col-span-1 lg:col-span-3 bg-slate-950 border border-brand-border/60 p-6 rounded-3xl space-y-4">
                        <h4 className="font-extrabold text-white text-xs font-mono text-accent">Cumulative Rank Standing</h4>
                        <div className="overflow-y-auto max-h-56 pr-1 font-sans">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-900 text-[9px] font-mono text-brand-muted font-bold uppercase border-b border-brand-border/40">
                              <tr>
                                <th className="p-2">Rank Name</th>
                                <th className="p-2 text-center">Quizzes</th>
                                <th className="p-2">Avg Grade</th>
                              </tr>
                            </thead>
                            <tbody>
                              {teens.map(teen => {
                                const tr = results.filter(r => r.teenId === teen.id);
                                const avg = tr.length > 0 ? tr.reduce((acc, current) => acc + current.score, 0) / tr.length : 0;
                                return { name: teen.fullName, quizCount: tr.length, avg };
                              }).sort((a,b)=>b.avg - a.avg).map((std, ridx) => (
                                <tr key={ridx} className="border-b border-brand-border/20 text-brand-text">
                                  <td className="p-2 font-bold text-white flex items-center space-x-1">
                                    <span className="text-[10px] text-zinc-500 font-mono">#{ridx+1}</span>
                                    <span>{std.name}</span>
                                  </td>
                                  <td className="p-2 text-center font-mono font-bold text-brand-muted">{std.quizCount}</td>
                                  <td className="p-2 font-mono font-black text-accent">{std.avg > 0 ? `${std.avg.toFixed(1)}%` : 'No logs'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    {/* AI SEPHARDS MEMO GENERATOR */}
                    <div className="bg-brand-bg-card/20 border border-brand-border/60 p-6 rounded-3xl space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-brand-border/40 pb-4">
                        <div>
                          <h4 className="font-black text-white text-sm sm:text-base flex items-center space-x-1.5">
                            <Sparkles className="w-4.5 h-4.5 text-amber-400 animate-pulse fill-amber-400" />
                            <span>AI Shephards Monthly Pastoral memo</span>
                          </h4>
                          <p className="text-xs text-brand-muted">Process AI-consulted recommendations based on bible study grades and attendance metrics.</p>
                        </div>

                        <button
                          type="button"
                          onClick={runAiPerformanceAnalysis}
                          disabled={isAnalyzing}
                          className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-brand-border/60 text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer"
                        >
                          {isAnalyzing ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Synthesizing Advice...</span>
                            </>
                          ) : (
                            <>
                              <BrainCircuit className="w-4 h-4 text-primary animate-pulse" />
                              <span>Process Pastoral Audit Report</span>
                            </>
                          )}
                        </button>
                      </div>

                      {aiAnalysisReport && (
                        <div className="p-5 bg-primary/10 border border-primary/25 rounded-2xl text-xs text-brand-text leading-relaxed font-sans whitespace-pre-wrap">
                          {aiAnalysisReport}
                        </div>
                      )}
                    </div>

                  </div>
                )}

              </motion.div>
            )}

            {/* BROADCAST CENTER notices */}
            {activeTab === 'announcements' && (
              <motion.div key="ann" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {announcements.length > 0 ? (
                  announcements.map(ann => (
                    <div key={ann.id} className="bg-slate-950 border border-brand-border/60 p-6 rounded-3xl shadow-lg flex flex-col justify-between hover:border-primary/50 transition-all">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start text-[10px] font-mono">
                          <span className="px-2 py-0.5 bg-primary/20 text-accent border border-primary/30 rounded font-bold uppercase uppercase">📁 {ann.category}</span>
                          <span className="text-brand-muted">{ann.createdDate}</span>
                        </div>
                        <h4 className="font-extrabold text-white text-xs sm:text-sm tracking-tight leading-tight pt-1">{ann.title}</h4>
                        <p className="text-xs text-brand-muted leading-relaxed">{ann.content}</p>
                      </div>
                      <div className="pt-4 border-t border-brand-border/40 flex justify-between items-center text-[10px] font-mono text-brand-muted mt-4">
                        <span>Published: <strong className="text-slate-305">{ann.author}</strong></span>
                        <button onClick={() => deleteAnnouncement(ann.id)} className="text-red-400 hover:text-red-300 flex items-center space-x-1 py-1 px-2.5 hover:bg-red-950/20 border border-transparent rounded-lg cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Notice</span>
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-center py-20 bg-slate-950 border border-brand-border/60 rounded-3xl italic text-brand-muted text-xs">No notice announcements broadcasted yet!</div>
                )}
              </motion.div>
            )}

            {/* UPCOMING regional EVENT planners */}
            {activeTab === 'events' && (
              <motion.div key="evt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.length > 0 ? (
                  events.map(evt => (
                    <div key={evt.id} className="bg-slate-950 border border-brand-border/60 rounded-3xl p-6 shadow-lg flex flex-col justify-between hover:border-primary/50 transition-all">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start text-[9px] font-mono text-brand-muted">
                          <span>⏱️ {evt.date} &bull; {evt.time}</span>
                          <span className={`px-2 py-0.5 rounded font-bold ${evt.registrationOpen ? 'bg-emerald-950/25 text-emerald-450 border border-emerald-990/40' : 'bg-red-950/20 text-red-400'}`}>{evt.registrationOpen ? 'RSVP Active' : 'Closed'}</span>
                        </div>
                        <h4 className="font-bold text-white text-xs sm:text-sm tracking-tight leading-tight">{evt.title}</h4>
                        <p className="text-xs text-brand-muted line-clamp-3 leading-relaxed">{evt.description}</p>
                        <div className="p-2.5 bg-slate-900 border border-brand-border/40 rounded-xl leading-normal text-[10.5px] font-mono text-brand-muted">
                          📍 Auditorium: {evt.location}
                        </div>
                      </div>
                      <div className="pt-4 border-t border-brand-border/40 mt-4 flex justify-between items-center text-[10px] font-mono">
                        <span className="text-brand-muted">🎟️ {evt.registeredTeens.length} RSVP seats booked</span>
                        <button onClick={() => deleteEvent(evt.id)} className="text-zinc-400 hover:text-white flex items-center space-x-1 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-3 text-center py-20 bg-slate-950 border border-brand-border/60 rounded-3xl italic text-brand-muted text-xs">No upcoming events roster scheduled yet!</div>
                )}
              </motion.div>
            )}

            {/* QUIZ TESTS QUESTIONNAIRES CONFIGS */}
            {activeTab === 'tests' && (
              <motion.div key="tests" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-brand-bg-card/20 border border-brand-border/60 p-5 rounded-3xl shadow-lg">
                  <div>
                    <h3 className="font-extrabold text-white text-xs sm:text-sm tracking-tight leading-none">Weekly Multiple-Choice Quizzes</h3>
                    <p className="text-brand-muted text-[11px] leading-relaxed mt-1">Configure active quiz test cards currently published for teens in their dashboard workspace.</p>
                  </div>
                  <button onClick={() => setShowTestModal(true)} className="px-4 py-2 bg-primary hover:bg-primary-hover text-white font-extrabold rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer shadow-md transition-all">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Set Quiz Test</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {tests.length > 0 ? (
                    tests.map(t => (
                      <div key={t.id} className="bg-slate-950 border border-brand-border/60 rounded-3xl p-6 shadow-lg flex flex-col justify-between hover:border-primary/50 transition-all">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-mono text-brand-muted font-bold">DUE: {t.dueDate}</span>
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${t.active ? 'bg-emerald-950/20 text-emerald-450 border-emerald-990/40' : 'bg-red-950/20 text-red-405 border-red-900/30'}`}>{t.active ? 'Running' : 'Paused'}</span>
                              <span className="px-2 py-0.5 rounded text-[9px] bg-primary/20 text-accent border border-primary/20 font-mono font-bold uppercase">{t.subject}</span>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-extrabold text-white text-sm sm:text-base leading-snug tracking-tight mb-1">{t.title}</h4>
                            <p className="text-xs text-brand-muted leading-relaxed line-clamp-2">{t.description}</p>
                          </div>

                          <div className="space-y-2 pt-2">
                            <h5 className="text-[9px] font-mono font-bold uppercase text-accent tracking-wider">Loaded Questions ({t.questions?.length || 0}):</h5>
                            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                              {t.questions?.map((q, qidx) => (
                                <div key={q.id} className="p-3 bg-slate-900 border border-brand-border/40 rounded-xl space-y-1.5">
                                  <p className="text-xs font-bold text-white flex items-start space-x-1.5">
                                    <span className="text-primary font-mono">{qidx + 1}.</span>
                                    <span>{q.questionText}</span>
                                  </p>
                                  <div className="grid grid-cols-2 gap-1.5 pl-3.5">
                                    {q.options.map((opt, oidx) => (
                                      <div key={oidx} className={`text-[10px] truncate p-1.5 rounded-lg border leading-tight ${oidx === q.correctAnswerIndex ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/40 font-bold' : 'bg-slate-950 text-slate-400 border-brand-border/30'}`}>
                                        <span className="font-mono text-[9px] mr-1">[{String.fromCharCode(65 + oidx)}]</span>
                                        {opt}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-brand-border/40 mt-6 flex justify-between items-center text-xs font-bold leading-none">
                          <button
                            type="button"
                            onClick={() => toggleQuizStatus(t)}
                            className={`p-1.5 px-3 rounded-lg border transition-all cursor-pointer text-[10px] uppercase font-mono ${t.active ? 'bg-amber-950/25 border-amber-900/30 text-amber-400' : 'bg-emerald-950/25 border-emerald-900/30 text-emerald-400'}`}
                          >
                            <span>{t.active ? '⏸ Pause Quiz' : '▶ Publish Quiz'}</span>
                          </button>
                          <button onClick={() => handleDeleteQuizTest(t.id)} className="text-zinc-500 hover:text-white flex items-center space-x-1 cursor-pointer font-mono text-[10px] uppercase">
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-20 bg-slate-950 border border-brand-border/60 rounded-3xl italic text-brand-muted text-xs shadow-inner">No quiz cards configured in system catalogs yet!</div>
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        )}

      </main>

      {/* ==========================================
          MODALS DESK: SPREADSHEET GRADE LEDGER
          ========================================== */}
      {showScoreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs font-sans">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl space-y-4 relative flex flex-col border border-brand-border/60">
            <button onClick={() => setShowScoreModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-mono font-black uppercase text-accent tracking-widest leading-none block">Sabbath Grading Desk</span>
              <h3 className="font-extrabold text-white text-base sm:text-lg tracking-tight pt-1">Automated Spreadsheet score value register</h3>
              <p className="text-[11px] text-brand-muted leading-relaxed">The roster names of all the students are listed below. Key in score values corresponding to each student. Blank columns will be excluded.</p>
            </div>

            <form onSubmit={submitSpreadsheetScores} className="space-y-4 flex flex-col flex-grow overflow-hidden text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-2xl border border-brand-border/50">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-black text-brand-muted">Subject / quiz Category</label>
                  <select
                    required
                    value={scoreForm.subject}
                    onChange={(e) => setScoreForm({ ...scoreForm, subject: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-brand-border/60 outline-none text-xs bg-slate-900 text-white font-bold cursor-pointer"
                  >
                    <option value="Bible Study">Bible Study</option>
                    <option value="Memory Verse">Memory Verse</option>
                    <option value="Leadership Training">Leadership Training</option>
                    <option value="Weekly Quiz">Weekly Quiz</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-black text-brand-muted">Marks record Date</label>
                  <input
                    type="date"
                    required
                    value={scoreForm.date}
                    onChange={(e) => setScoreForm({ ...scoreForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-brand-border/55 rounded-xl text-xs outline-none bg-slate-900 text-white font-mono"
                  />
                </div>
              </div>

              {/* SPREADSHEET MAIN TABLE ROLL */}
              <div className="flex-grow overflow-y-auto max-h-[45vh] border border-brand-border/50 rounded-2xl shadow-inner scrollbar-thin">
                <table className="w-full border-collapse text-slate-350">
                  <thead className="bg-slate-950 border-b border-brand-border/40 sticky top-0 z-10">
                    <tr className="font-mono text-[9px] uppercase font-bold text-brand-muted">
                      <th className="py-2.5 px-3 border-r border-brand-border/40 text-center w-12 text-white">S/N</th>
                      <th className="py-2.5 px-4 border-r border-brand-border/40 text-left text-white">Roster Student Name</th>
                      <th className="py-2.5 px-4 border-r border-brand-border/40 text-center w-36 text-white">Score (0-100)</th>
                      <th className="py-2.5 px-4 text-left text-white">Pastoral Remarks Feedback</th>
                    </tr>
                  </thead>
                  <tbody>
                    {spreadsheetRows.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-brand-muted italic">No registered youth students roster found in folder directory.</td>
                      </tr>
                    ) : (
                      spreadsheetRows.map((row, idx) => (
                        <tr key={row.teenId} className="border-b border-brand-border/20 hover:bg-slate-950/25 transition-colors">
                          <td className="py-2 px-3 border-r border-brand-border/30 text-center text-brand-muted font-mono">{idx + 1}</td>
                          <td className="py-2 px-4 border-r border-brand-border/30 font-bold text-slate-100 text-[11.5px]">{row.teenName}</td>
                          <td className="py-1 px-3 border-r border-brand-border/30">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={row.score}
                              onChange={(e) => {
                                const list = [...spreadsheetRows];
                                list[idx].score = e.target.value;
                                setSpreadsheetRows(list);
                              }}
                              placeholder="--"
                              className="w-full text-center px-1.5 py-1.5 rounded-lg border border-brand-border/60 bg-slate-950 focus:border-primary text-white font-mono font-bold"
                            />
                          </td>
                          <td className="py-1 px-3">
                            <input
                              type="text"
                              value={row.remarks}
                              onChange={(e) => {
                                const list = [...spreadsheetRows];
                                list[idx].remarks = e.target.value;
                                setSpreadsheetRows(list);
                              }}
                              placeholder="Splendid weekly recital, keep it up..."
                              className="w-full px-3 py-1.5 rounded-lg border border-brand-border/50 bg-transparent focus:bg-slate-950 text-white"
                            />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* SHEET ACTIONS */}
              <div className="flex flex-wrap justify-between items-center gap-2 pt-2.5 border-t border-brand-border/40">
                <div className="flex space-x-2 font-mono text-[9px] uppercase font-bold">
                  <button type="button" onClick={() => setSpreadsheetRows(spreadsheetRows.map(r=>({...r, score:'', remarks:''}))) } className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-900 rounded-lg text-brand-muted hover:text-white border border-brand-border/40 cursor-pointer">Clear slate</button>
                  <button
                    type="button"
                    onClick={() => {
                      const scoreVal = prompt('Default score grade to populate (0-100):', '100');
                      if (scoreVal !== null) {
                        const parsed = parseInt(scoreVal);
                        if (!isNaN(parsed) && parsed >= 0 && parsed <= 100) setSpreadsheetRows(spreadsheetRows.map(r => ({ ...r, score: String(parsed) })));
                      }
                    }}
                    className="px-2.5 py-1.5 bg-primary/20 text-accent hover:bg-primary/35 rounded-lg border border-primary/30 cursor-pointer"
                  >
                    Bulk Pop
                  </button>
                </div>

                <div className="flex space-x-2.5">
                  <button type="button" onClick={() => setShowScoreModal(false)} className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-xl font-bold cursor-pointer">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-primary hover:bg-primary-hover text-white font-black rounded-xl shadow-md cursor-pointer flex items-center space-x-1.5 border border-primary/20">
                    <span>Save Spreadsheet Scores</span>
                    <span className="bg-primary-hover px-1.5 py-0.5 rounded-full text-[9px] font-mono">{spreadsheetRows.filter(r => r.score.trim() !== '').length} filled</span>
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          MODALS DESK: TEEN ADD / EDIT DOCK
          ========================================== */}
      {showTeenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-brand-border/65 space-y-4 relative">
            <button onClick={() => setShowTeenModal(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-extrabold text-white text-[15px] sm:text-base">{editingTeen ? 'Edit Student Profile' : 'Enroll Highschool Youngster'}</h3>
            <p className="text-[10px] text-brand-muted font-mono leading-relaxed p-2 border border-brand-border/40 bg-slate-950 rounded-xl">ℹ ENROLLING AUTOMATICALLY CREATES A TEEN LOGIN ACCOUNT. THE TEMPORARY PASSWORD TO PROVIDE THEM IS: <strong className="text-primary font-bold">ChangeMe123!</strong></p>

            <form onSubmit={submitTeen} className="space-y-3.5 text-xs text-brand-text">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Full Name</label>
                <input
                  type="text" required value={teenForm.fullName} onChange={(e) => setTeenForm({ ...teenForm, fullName: e.target.value })}
                  placeholder="e.g. Samuel Adebisi" className="w-full px-3 py-2 rounded-xl outline-none focus:border-primary border border-brand-border/60 bg-slate-950 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Username (Unique login)</label>
                <input
                  type="text" required disabled={!!editingTeen} value={teenForm.username} onChange={(e) => setTeenForm({ ...teenForm, username: e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, '') })}
                  placeholder="e.g. sam_adebisi" className="w-full px-3 py-2 rounded-xl outline-none focus:border-primary border border-brand-border/60 bg-slate-950 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Email address (Optional)</label>
                <input
                  type="email" value={teenForm.email} onChange={(e) => setTeenForm({ ...teenForm, email: e.target.value })}
                  placeholder="e.g. family@example.com" className="w-full px-3 py-2 rounded-xl border border-brand-border/60 bg-slate-950 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Age Bracket</label>
                  <input
                    type="number" required value={teenForm.age} onChange={(e) => setTeenForm({ ...teenForm, age: e.target.value })}
                    placeholder="15" className="w-full px-3 py-2 rounded-xl border border-brand-border/60 bg-slate-950 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Gender</label>
                  <select value={teenForm.gender} onChange={(e) => setTeenForm({ ...teenForm, gender: e.target.value as any })} className="w-full px-3 py-2 rounded-xl border border-brand-border/60 bg-slate-950 text-white cursor-pointer">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Phone Contact (Parent/Self)</label>
                <input
                  type="text" value={teenForm.phoneNumber} onChange={(e) => setTeenForm({ ...teenForm, phoneNumber: e.target.value })}
                  placeholder="+234 812 3456 789" className="w-full px-3 py-2 rounded-xl border border-brand-border/60 bg-slate-950 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Department Desk</label>
                  <select value={teenForm.department} onChange={(e) => setTeenForm({ ...teenForm, department: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-brand-border/60 bg-slate-950 text-white cursor-pointer">
                    <option value="None">None</option>
                    <option value="Choir">Choir</option>
                    <option value="Drama">Drama</option>
                    <option value="Media">Media</option>
                    <option value="Ushering">Ushering</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Study Band Class</label>
                  <select value={teenForm.groupName} onChange={(e) => setTeenForm({ ...teenForm, groupName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-brand-border/60 bg-slate-950 text-white cursor-pointer">
                    <option value="Daniel's Band">Daniel's Band</option>
                    <option value="Grace Class">Grace Class</option>
                    <option value="Zion Group">Zion Group</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Avatar URL Image</label>
                <input
                  type="text" value={teenForm.profileImage} onChange={(e) => setTeenForm({ ...teenForm, profileImage: e.target.value })}
                  placeholder="e.g. paste portrait address" className="w-full px-3 py-2 rounded-xl border border-brand-border/60 bg-slate-950 text-white"
                />
              </div>

              {editingTeen && (
                <div className="flex items-center justify-between p-2.5 bg-slate-950/40 rounded-xl border border-brand-border/40">
                  <span className="text-[10px] font-mono uppercase font-bold text-brand-muted">Account Active Status</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={teenForm.isActive}
                      onChange={(e) => setTeenForm({ ...teenForm, isActive: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              )}

              <button type="submit" className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white font-black rounded-xl cursor-pointer">Save Profile</button>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          MODALS DESK: PUBLISH UPDATES ANNOUNCEMENT
          ========================================== */}
      {showAnnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-brand-border/65 space-y-4">
            <button onClick={() => setShowAnnModal(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
            <h3 className="font-extrabold text-white text-base">Broadcast shephards Notice</h3>
            <form onSubmit={submitAnnouncement} className="space-y-3.5 text-xs text-brand-text">
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-muted font-bold block uppercase">Bulletin Title</label>
                <input type="text" required value={annForm.title} onChange={(e)=>setAnnForm({...annForm, title: e.target.value})} placeholder="Jeopardy Study Guide Out Now!" className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-muted font-bold block uppercase">Category</label>
                <select value={annForm.category} onChange={(e)=>setAnnForm({...annForm, category: e.target.value as any})} className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white cursor-pointer">
                  <option value="General">General Notice</option>
                  <option value="Event">Event Announcement</option>
                  <option value="Prayer">Prayer Circle</option>
                  <option value="Notice">Notice Roll</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-muted font-bold block uppercase">Content text</label>
                <textarea required value={annForm.content} onChange={(e)=>setAnnForm({...annForm, content: e.target.value})} placeholder="Type shephards announcement notice..." className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white" rows={4} />
              </div>
              <button type="submit" className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white font-black rounded-xl">Broadcast Bulletin Now</button>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          MODALS DESK: SCHEDULERS EVENT REGIONAL
          ========================================== */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-sm w-full border border-brand-border/65 space-y-4">
            <button onClick={() => setShowEventModal(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
            <h3 className="font-extrabold text-white text-base">Schedule Regional Activity</h3>
            <form onSubmit={submitEvent} className="space-y-3.5 text-xs text-brand-text">
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-muted block uppercase font-bold">Event Title</label>
                <input type="text" required value={eventForm.title} onChange={(e)=>setEventForm({...eventForm, title: e.target.value})} placeholder="Camping Bonfire" className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-muted block uppercase font-bold">Description content</label>
                <textarea required value={eventForm.description} onChange={(e)=>setEventForm({...eventForm, description: e.target.value})} placeholder="Introduce event details..." className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-brand-muted block uppercase font-bold">Date</label>
                  <input type="date" required value={eventForm.date} onChange={(e)=>setEventForm({...eventForm, date: e.target.value})} className="w-full px-3 py-1.5 rounded-xl border border-brand-border/50 bg-slate-950 text-white" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-brand-muted block uppercase font-bold">Time</label>
                  <input type="text" required value={eventForm.time} onChange={(e)=>setEventForm({...eventForm, time: e.target.value})} placeholder="12:00 PM" className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-muted block uppercase font-bold">Location Auditorium</label>
                <input type="text" required value={eventForm.location} onChange={(e)=>setEventForm({...eventForm, location: e.target.value})} placeholder="Chapel Fields Annex" className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white font-black rounded-xl">Schedule Event Now</button>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          MODALS DESK: QUIZ MAKER TEST DESIGNER
          ========================================== */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4 relative border border-brand-border/60">
            <button onClick={() => setShowTestModal(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
            
            <div className="space-y-1">
              <span className="text-[9px] font-mono text-accent font-black uppercase tracking-widest block">Trivia Editor Desk</span>
              <h3 className="font-extrabold text-white text-base sm:text-lg">Publish Interactive Bible Study Quiz</h3>
            </div>

            <form onSubmit={handleCreateQuizTest} className="space-y-4 text-xs text-brand-text">
              <div className="space-y-1.5">
                <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Quiz Title Topic</label>
                <input type="text" required value={testForm.title} onChange={(e)=>setTestForm({...testForm, title: e.target.value})} placeholder="Genesis Ch 1-15 Mastery Jeopardy" className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Quiz Description</label>
                <textarea value={testForm.description} onChange={(e)=>setTestForm({...testForm, description: e.target.value})} placeholder="Brief guide or trivia instructions..." className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white" rows={2} />
              </div>

              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-brand-border/30">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Select Subject Category</label>
                  <select value={testForm.subject} onChange={(e)=>setTestForm({...testForm, subject: e.target.value as any})} className="w-full px-3 py-2 rounded-xl border border-brand-border/50 bg-slate-950 text-white cursor-pointer">
                    <option value="Bible Study">Bible Study</option>
                    <option value="Memory Verse">Memory Verse</option>
                    <option value="Leadership Training">Leadership Training</option>
                    <option value="Weekly Quiz">Weekly Quiz</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-brand-muted">Due Testing Date</label>
                  <input type="date" required value={testForm.dueDate} onChange={(e)=>setTestForm({...testForm, dueDate: e.target.value})} className="w-full px-3 py-1.5 rounded-xl border border-brand-border/50 bg-slate-950 text-white" />
                </div>
              </div>

              {/* QUESTIONS LOADERS LIST */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-black text-xs text-white uppercase font-mono tracking-wider">Configure Questionnaire Questions:</h4>
                  <button
                    type="button"
                    onClick={() => setTestForm({
                      ...testForm,
                      questions: [...testForm.questions, { questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 }]
                    })}
                    className="px-2.5 py-1 bg-slate-950 hover:bg-slate-900 border border-brand-border/60 text-white rounded-lg text-[9px] font-bold cursor-pointer"
                  >
                    + Add Question Line
                  </button>
                </div>

                {testForm.questions.map((q, qIndex) => (
                  <div key={qIndex} className="p-4 bg-slate-950 border border-brand-border/45 rounded-2xl relative space-y-3">
                    <button
                      type="button"
                      disabled={testForm.questions.length <= 1}
                      onClick={() => {
                        const list = [...testForm.questions];
                        list.splice(qIndex, 1);
                        setTestForm({ ...testForm, questions: list });
                      }}
                      className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-300 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <p className="text-[9.5px] font-mono font-bold text-accent">QUESTION CARD NUMBER CH-{qIndex + 1}</p>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-brand-muted">Question Wording Content</label>
                      <input
                        type="text" required value={q.questionText}
                        onChange={(e) => {
                          const list = [...testForm.questions];
                          list[qIndex].questionText = e.target.value;
                          setTestForm({ ...testForm, questions: list });
                        }}
                        placeholder="e.g. Who was Abraham's first born son as scribed?"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-brand-border/50 bg-slate-900 text-white text-xs"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-mono text-brand-muted block">Correct Answer Options & Bullet Index</label>
                      <div className="grid grid-cols-2 gap-2">
                        {q.options.map((opt, oIndex) => (
                          <div key={oIndex} className="flex items-center space-x-1.5">
                            <span className="font-mono text-[9px] font-bold text-zinc-500">[{String.fromCharCode(65 + oIndex)}]</span>
                            <input
                              type="text" required value={opt}
                              onChange={(e) => {
                                const list = [...testForm.questions];
                                const opts = [...list[qIndex].options];
                                opts[oIndex] = e.target.value;
                                list[qIndex].options = opts;
                                setTestForm({ ...testForm, questions: list });
                              }}
                              placeholder={`Option text ${String.fromCharCode(65 + oIndex)}`}
                              className="flex-1 px-2 py-1 bg-slate-900 border border-brand-border/40 text-white rounded text-[11px]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 pt-1.5 border-t border-brand-border/30">
                      <label className="text-[9px] font-mono text-emerald-400 font-bold block">Correct Match option Badge Index</label>
                      <select
                        value={q.correctAnswerIndex}
                        onChange={(e) => {
                          const list = [...testForm.questions];
                          list[qIndex].correctAnswerIndex = parseInt(e.target.value);
                          setTestForm({ ...testForm, questions: list });
                        }}
                        className="w-full px-2 py-1 rounded bg-slate-900 text-emerald-450 font-mono text-[10.5px] font-bold border border-emerald-900/30 cursor-pointer text-white"
                      >
                        <option value={0}>Option [A]</option>
                        <option value={1}>Option [B]</option>
                        <option value={2}>Option [C]</option>
                        <option value={3}>Option [D]</option>
                      </select>
                    </div>

                  </div>
                ))}
              </div>

              <button type="submit" className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white font-black rounded-xl cursor-pointer">Upload Weekly Jeopardy Quiz</button>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
