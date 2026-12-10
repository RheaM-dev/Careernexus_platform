import React, { useState, useEffect, useMemo } from 'react';
import {
  Briefcase, Calendar, FileText, LayoutDashboard, LogOut, Plus,
  Search, Shield, Sparkles, CheckCircle2, Clock, AlertCircle,
  Trash2, Upload, Github, Mail
} from 'lucide-react';

const INITIAL_OPPORTUNITIES = [
  {
    id: 'opp-1',
    title: 'Full-Stack Developer Intern',
    company: 'NxtGenSec Private Limited',
    location: 'Hyderabad / Hybrid',
    type: 'Internship',
    stipend: '₹25,000/mo',
    deadline: '2026-12-20',
    skills: ['React', 'Node.js', 'SQL', 'REST API', 'Git'],
    description: 'Build scalable web applications and AI-assisted developer workflows.'
  },
  {
    id: 'opp-2',
    title: 'AI & NLP Engineering Intern',
    company: 'Veritas Labs',
    location: 'Remote',
    type: 'Internship',
    stipend: '₹30,000/mo',
    deadline: '2026-12-15',
    skills: ['Python', 'NLP', 'PyTorch', 'Transformers', 'API'],
    description: 'Develop document summarization and semantic search pipelines.'
  },
  {
    id: 'opp-3',
    title: 'Frontend UI/UX Engineer',
    company: 'FinPulse Technologies',
    location: 'Bengaluru',
    type: 'Full-Time',
    stipend: '₹12 LPA',
    deadline: '2026-12-28',
    skills: ['React', 'Tailwind', 'TypeScript', 'Figma', 'JavaScript'],
    description: 'Craft high-performance financial dashboards and design systems.'
  },
  {
    id: 'opp-4',
    title: 'Backend & Cloud Security Intern',
    company: 'CyberShield Systems',
    location: 'Remote',
    type: 'Internship',
    stipend: '₹22,000/mo',
    deadline: '2026-12-12',
    skills: ['Python', 'PostgreSQL', 'OAuth', 'Docker', 'Security'],
    description: 'Implement RBAC authentication flows and automated audit logging.'
  }
];

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('cn_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [authError, setAuthError] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');

  const [opportunities, setOpportunities] = useState(() => {
    const saved = localStorage.getItem('cn_opps');
    return saved ? JSON.parse(saved) : INITIAL_OPPORTUNITIES;
  });

  const [applications, setApplications] = useState(() => {
    const saved = localStorage.getItem('cn_apps');
    return saved ? JSON.parse(saved) : [];
  });

  const [documents, setDocuments] = useState(() => {
    const saved = localStorage.getItem('cn_docs');
    return saved ? JSON.parse(saved) : [
      { id: 'doc-1', userEmail: 'demo@student.com', name: 'SDE_Resume_2026.pdf', type: 'Resume', date: '2026-12-01', size: '420 KB' }
    ];
  });

  const [newOpp, setNewOpp] = useState({
    title: '', company: '', location: '', type: 'Internship', stipend: '', deadline: '', skills: '', description: ''
  });

  const [resumeText, setResumeText] = useState(
    'Computer Science undergraduate skilled in React, JavaScript, Python, SQL, REST APIs, Git, and Tailwind CSS. Built full-stack web applications and NLP prototypes.'
  );
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => { localStorage.setItem('cn_opps', JSON.stringify(opportunities)); }, [opportunities]);
  useEffect(() => { localStorage.setItem('cn_apps', JSON.stringify(applications)); }, [applications]);
  useEffect(() => { localStorage.setItem('cn_docs', JSON.stringify(documents)); }, [documents]);
  useEffect(() => {
    if (user) localStorage.setItem('cn_user', JSON.stringify(user));
    else localStorage.removeItem('cn_user');
  }, [user]);

  const userApps = useMemo(() => {
    if (!user) return [];
    return user.role === 'admin' ? applications : applications.filter(a => a.userEmail === user.email);
  }, [applications, user]);

  const userDocs = useMemo(() => {
    if (!user) return [];
    return documents.filter(d => d.userEmail === user.email);
  }, [documents, user]);

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthMsg('');

    if (!authForm.email.includes('@')) {
      return setAuthError('Please enter a valid email address.');
    }
    if (authMode === 'reset') {
      return setAuthMsg(`Password recovery link sent to ${authForm.email}`);
    }
    if (authForm.password.length < 4) {
      return setAuthError('Password must be at least 4 characters.');
    }

    setUser({
      name: authForm.name || authForm.email.split('@')[0],
      email: authForm.email,
      role: authForm.role
    });
  };

  const handleOAuthLogin = (provider, role = 'student') => {
    setUser({
      name: `${provider} User`,
      email: `user@${provider.toLowerCase()}.com`,
      role
    });
  };

  const handleApply = (opp) => {
    if (userApps.some(a => a.oppId === opp.id)) return;
    const newApp = {
      id: `app-${Date.now()}`,
      oppId: opp.id,
      oppTitle: opp.title,
      company: opp.company,
      deadline: opp.deadline,
      userEmail: user.email,
      userName: user.name,
      status: 'Applied',
      interviewDate: '',
      appliedAt: new Date().toISOString().split('T')[0]
    };
    setApplications([newApp, ...applications]);
  };

  const updateAppStatus = (appId, status) => {
    setApplications(applications.map(a => a.id === appId ? { ...a, status } : a));
  };

  const updateInterviewDate = (appId, interviewDate) => {
    setApplications(applications.map(a => a.id === appId ? { ...a, interviewDate, status: 'Interview' } : a));
  };

  const handleCreateOpp = (e) => {
    e.preventDefault();
    if (!newOpp.title || !newOpp.company || !newOpp.deadline) return;
    const created = {
      ...newOpp,
      id: `opp-${Date.now()}`,
      skills: newOpp.skills.split(',').map(s => s.trim()).filter(Boolean)
    };
    setOpportunities([created, ...opportunities]);
    setNewOpp({ title: '', company: '', location: '', type: 'Internship', stipend: '', deadline: '', skills: '', description: '' });
    setActiveTab('opportunities');
  };

  const handleDocUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const newDoc = {
      id: `doc-${Date.now()}`,
      userEmail: user.email,
      name: file.name,
      type: file.name.toLowerCase().includes('cover') ? 'Cover Letter' : 'Resume / Certificate',
      date: new Date().toISOString().split('T')[0],
      size: `${Math.max(12, Math.round(file.size / 1024))} KB`
    };
    setDocuments([newDoc, ...documents]);
  };

  const runAiAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const lowerText = resumeText.toLowerCase();
      const allSkills = ['React', 'JavaScript', 'TypeScript', 'Python', 'Node.js', 'SQL', 'PostgreSQL', 'NLP', 'PyTorch', 'Tailwind', 'OAuth', 'Docker', 'Git', 'REST API'];
      const detectedSkills = allSkills.filter(skill => lowerText.includes(skill.toLowerCase()));

      const scoredOpps = opportunities.map(opp => {
        const matched = opp.skills.filter(s => lowerText.includes(s.toLowerCase()));
        const score = Math.min(98, Math.max(35, Math.round((matched.length / Math.max(1, opp.skills.length)) * 100)));
        return { ...opp, score, matched };
      }).sort((a, b) => b.score - a.score);

      setAiAnalysis({
        detectedSkills,
        atsScore: Math.min(95, 55 + detectedSkills.length * 5),
        recommendations: scoredOpps,
        feedback: detectedSkills.length >= 4
          ? 'Strong technical keyword density. Highlight quantified project outcomes to boost interview conversion.'
          : 'Add more core stack keywords (e.g., REST API, SQL, Git, React/Python) to improve ATS filtering.'
      });
      setIsAnalyzing(false);
    }, 500);
  };

  const filteredOpportunities = opportunities.filter(opp => {
    const matchesSearch =
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'All' || opp.type === filterType;
    return matchesSearch && matchesType;
  });

  const urgentDeadlines = opportunities.filter(opp => {
    const diffDays = (new Date(opp.deadline) - new Date()) / (1000 * 60 * 60 * 24);
    return diffDays >= -1 && diffDays <= 7;
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-2xl mb-2">
            <Briefcase className="w-7 h-7" />
            <span>CareerNexus</span>
          </div>
          <p className="text-slate-500 text-sm mb-6">Unified Internship & Career Management Platform</p>

          {authError && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2"><AlertCircle className="w-4 h-4" />{authError}</div>}
          {authMsg && <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{authMsg}</div>}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Rhea Madhikar"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={authForm.name}
                  onChange={e => setAuthForm({ ...authForm, name: e.target.value })}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="student@university.edu"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                value={authForm.email}
                onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
              />
            </div>

            {authMode !== 'reset' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={authForm.password}
                    onChange={e => setAuthForm({ ...authForm, password: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Access Role (RBAC Demo)</label>
                  <select
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
                    value={authForm.role}
                    onChange={e => setAuthForm({ ...authForm, role: e.target.value })}
                  >
                    <option value="student">Student / Candidate</option>
                    <option value="admin">Placement Admin / Recruiter</option>
                  </select>
                </div>
              </>
            )}

            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition">
              {authMode === 'login' ? 'Sign In' : authMode === 'register' ? 'Create Account' : 'Send Reset Link'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px bg-slate-200 flex-1" />
            <span className="text-xs text-slate-400 uppercase">Or continue with OAuth</span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => handleOAuthLogin('Google')} className="flex items-center justify-center gap-2 border border-slate-300 py-2 rounded-lg text-sm font-medium hover:bg-slate-50">
              <Mail className="w-4 h-4 text-rose-500" /> Google
            </button>
            <button onClick={() => handleOAuthLogin('GitHub')} className="flex items-center justify-center gap-2 border border-slate-300 py-2 rounded-lg text-sm font-medium hover:bg-slate-50">
              <Github className="w-4 h-4" /> GitHub
            </button>
          </div>

          <div className="mt-6 flex justify-between text-xs text-indigo-600 font-medium">
            <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              {authMode === 'login' ? 'Need an account? Register' : 'Already have an account? Login'}
            </button>
            <button onClick={() => setAuthMode('reset')}>Forgot password?</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-2.5 text-indigo-400 font-bold text-xl mb-8">
            <Briefcase className="w-6 h-6" />
            <span>CareerNexus</span>
          </div>

          <nav className="space-y-1.5">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'opportunities', label: 'Opportunities', icon: Search },
              { id: 'tracker', label: 'Application Tracker', icon: CheckCircle2 },
              { id: 'calendar', label: 'Deadlines & Interviews', icon: Calendar },
              { id: 'documents', label: 'Document Vault', icon: FileText },
              { id: 'ai-advisor', label: 'AI Resume Match', icon: Sparkles },
              ...(user.role === 'admin' ? [{ id: 'admin', label: 'Admin Portal', icon: Shield }] : [])
            ].map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    activeTab === item.id ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800 mt-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-sm uppercase">
              {user.name[0]}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-indigo-300">
                {user.role}
              </span>
            </div>
          </div>
          <button
            onClick={() => setUser(null)}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white py-2 rounded-lg text-xs font-semibold transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {urgentDeadlines.length > 0 && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-sm text-amber-900">
                <span className="font-bold">Automated Reminder:</span> {urgentDeadlines.length} opportunity deadline(s) approaching soon —{' '}
                <span className="font-semibold">{urgentDeadlines[0].title}</span> closes on {urgentDeadlines[0].deadline}.
              </p>
            </div>
            <button onClick={() => setActiveTab('opportunities')} className="text-xs font-bold text-amber-800 underline shrink-0">
              View Now
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user.name}</h1>
              <p className="text-slate-500 text-sm">Real-time overview of your career pipeline and upcoming milestones.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Available Roles', value: opportunities.length, color: 'text-indigo-600' },
                { label: 'Applications Sent', value: userApps.length, color: 'text-blue-600' },
                { label: 'Interviews Scheduled', value: userApps.filter(a => a.status === 'Interview').length, color: 'text-amber-600' },
                { label: 'Offers Received', value: userApps.filter(a => a.status === 'Offer').length, color: 'text-emerald-600' }
              ].map((stat, i) => (
                <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">{stat.label}</p>
                  <p className={`text-3xl font-bold mt-2 ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="font-bold text-slate-800 mb-4">Recent Applications</h2>
                {userApps.length === 0 ? (
                  <p className="text-sm text-slate-500">No applications yet. Explore open roles to apply!</p>
                ) : (
                  <div className="space-y-3">
                    {userApps.slice(0, 4).map(app => (
                      <div key={app.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div>
                          <p className="font-semibold text-sm">{app.oppTitle}</p>
                          <p className="text-xs text-slate-500">{app.company} • Applied {app.appliedAt}</p>
                        </div>
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
                          {app.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="font-bold text-slate-800 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setActiveTab('opportunities')} className="p-4 border border-slate-200 rounded-xl text-left hover:border-indigo-500 transition">
                    <Search className="w-5 h-5 text-indigo-600 mb-2" />
                    <p className="font-semibold text-sm">Browse Roles</p>
                    <p className="text-xs text-slate-500">Filter by skill & stipend</p>
                  </button>
                  <button onClick={() => setActiveTab('ai-advisor')} className="p-4 border border-slate-200 rounded-xl text-left hover:border-indigo-500 transition">
                    <Sparkles className="w-5 h-5 text-purple-600 mb-2" />
                    <p className="font-semibold text-sm">AI Resume Match</p>
                    <p className="text-xs text-slate-500">Get personalized scores</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'opportunities' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">Career Opportunities</h1>
                <p className="text-sm text-slate-500">Discover curated internships and full-time roles.</p>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search title, company, skill..."
                    className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  value={filterType}
                  onChange={e => setFilterType(e.target.value)}
                >
                  <option value="All">All Types</option>
                  <option value="Internship">Internship</option>
                  <option value="Full-Time">Full-Time</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredOpportunities.map(opp => {
                const isApplied = userApps.some(a => a.oppId === opp.id);
                return (
                  <div key={opp.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                            {opp.type}
                          </span>
                          <h3 className="text-lg font-bold mt-2">{opp.title}</h3>
                          <p className="text-sm text-slate-600 font-medium">{opp.company} • {opp.location}</p>
                        </div>
                        <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">
                          {opp.stipend}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-3">{opp.description}</p>
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {opp.skills.map(skill => (
                          <span key={skill} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">Deadline: <strong>{opp.deadline}</strong></span>
                      <button
                        disabled={isApplied}
                        onClick={() => handleApply(opp)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                          isApplied
                            ? 'bg-emerald-100 text-emerald-700 cursor-default'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                      >
                        {isApplied ? 'Applied ✓' : 'Quick Apply'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'tracker' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">Application Tracker</h1>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="p-4">Role & Company</th>
                    {user.role === 'admin' && <th className="p-4">Candidate</th>}
                    <th className="p-4">Applied On</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Schedule Interview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {userApps.length === 0 ? (
                    <tr><td colSpan="5" className="p-6 text-center text-slate-500">No applications tracked yet.</td></tr>
                  ) : userApps.map(app => (
                    <tr key={app.id}>
                      <td className="p-4">
                        <p className="font-bold">{app.oppTitle}</p>
                        <p className="text-xs text-slate-500">{app.company}</p>
                      </td>
                      {user.role === 'admin' && <td className="p-4 text-xs">{app.userName} ({app.userEmail})</td>}
                      <td className="p-4 text-slate-600">{app.appliedAt}</td>
                      <td className="p-4">
                        <select
                          value={app.status}
                          onChange={e => updateAppStatus(app.id, e.target.value)}
                          className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-white"
                        >
                          <option value="Applied">Applied</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Interview">Interview</option>
                          <option value="Offer">Offer</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <input
                          type="date"
                          value={app.interviewDate}
                          onChange={e => updateInterviewDate(app.id, e.target.value)}
                          className="border border-slate-300 rounded-lg px-2.5 py-1 text-xs"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">Deadlines & Interview Schedule</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200">
                <h2 className="font-bold mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-indigo-600" /> Scheduled Interviews</h2>
                {userApps.filter(a => a.interviewDate).length === 0 ? (
                  <p className="text-sm text-slate-500">Set an interview date in the Application Tracker to view it here.</p>
                ) : (
                  <div className="space-y-3">
                    {userApps.filter(a => a.interviewDate).map(a => (
                      <div key={a.id} className="p-3.5 bg-indigo-50 border border-indigo-100 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="font-bold text-sm">{a.oppTitle}</p>
                          <p className="text-xs text-slate-600">{a.company}</p>
                        </div>
                        <span className="text-xs font-bold bg-indigo-600 text-white px-3 py-1 rounded-full">{a.interviewDate}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200">
                <h2 className="font-bold mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-rose-600" /> Application Deadlines</h2>
                <div className="space-y-3">
                  {opportunities.map(o => (
                    <div key={o.id} className="p-3.5 bg-slate-50 rounded-lg flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-sm">{o.title}</p>
                        <p className="text-xs text-slate-500">{o.company}</p>
                      </div>
                      <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded">{o.deadline}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">Document Vault</h1>
                <p className="text-sm text-slate-500">Manage resumes, cover letters, and certificates with user-level isolation.</p>
              </div>
              <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2">
                <Upload className="w-4 h-4" /> Upload Document
                <input type="file" className="hidden" onChange={handleDocUpload} />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {userDocs.map(doc => (
                <div key={doc.id} className="bg-white p-5 rounded-xl border border-slate-200 flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <FileText className="w-8 h-8 text-indigo-600 shrink-0" />
                    <div>
                      <p className="font-bold text-sm break-all">{doc.name}</p>
                      <p className="text-xs text-slate-500 mt-1">{doc.type} • {doc.size}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Uploaded {doc.date}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDocuments(documents.filter(d => d.id !== doc.id))}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'ai-advisor' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-indigo-600" /> AI Resume Analyzer & Career Recommender
              </h1>
              <p className="text-sm text-slate-500">Paste your resume summary or skills to compute ATS readiness and role match scores.</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <textarea
                rows="4"
                className="w-full p-3.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                value={resumeText}
                onChange={e => setResumeText(e.target.value)}
                placeholder="Paste resume content here..."
              />
              <button
                onClick={runAiAnalysis}
                disabled={isAnalyzing}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> {isAnalyzing ? 'Analyzing Profile...' : 'Analyze & Recommend Roles'}
              </button>
            </div>

            {aiAnalysis && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-xl shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-indigo-200 font-semibold">AI ATS Readiness Score</p>
                      <p className="text-4xl font-extrabold mt-1">{aiAnalysis.atsScore}%</p>
                      <p className="text-sm text-indigo-100 mt-2">{aiAnalysis.feedback}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase text-indigo-200 font-semibold mb-2">Extracted Skills</p>
                      <div className="flex flex-wrap gap-1.5 max-w-md">
                        {aiAnalysis.detectedSkills.map(s => (
                          <span key={s} className="bg-white/20 px-2.5 py-1 rounded text-xs font-semibold">{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aiAnalysis.recommendations.map(rec => (
                    <div key={rec.id} className="bg-white p-5 rounded-xl border border-slate-200 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-base">{rec.title}</p>
                        <p className="text-xs text-slate-500">{rec.company} • Matched: {rec.matched.join(', ') || 'General Fit'}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-extrabold text-indigo-600">{rec.score}%</span>
                        <p className="text-[11px] text-slate-400">Match</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin' && user.role === 'admin' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl font-bold">Admin Portal — Post New Opportunity</h1>
              <p className="text-sm text-slate-500">Restricted to Placement Admin / Recruiter roles.</p>
            </div>

            <form onSubmit={handleCreateOpp} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="Role Title (e.g. SDE Intern)" className="p-2.5 border rounded-lg text-sm" value={newOpp.title} onChange={e => setNewOpp({ ...newOpp, title: e.target.value })} />
                <input required placeholder="Company Name" className="p-2.5 border rounded-lg text-sm" value={newOpp.company} onChange={e => setNewOpp({ ...newOpp, company: e.target.value })} />
                <input required placeholder="Location (e.g. Remote)" className="p-2.5 border rounded-lg text-sm" value={newOpp.location} onChange={e => setNewOpp({ ...newOpp, location: e.target.value })} />
                <select className="p-2.5 border rounded-lg text-sm bg-white" value={newOpp.type} onChange={e => setNewOpp({ ...newOpp, type: e.target.value })}>
                  <option value="Internship">Internship</option>
                  <option value="Full-Time">Full-Time</option>
                </select>
                <input required placeholder="Stipend / CTC (e.g. ₹25,000/mo)" className="p-2.5 border rounded-lg text-sm" value={newOpp.stipend} onChange={e => setNewOpp({ ...newOpp, stipend: e.target.value })} />
                <input required type="date" className="p-2.5 border rounded-lg text-sm" value={newOpp.deadline} onChange={e => setNewOpp({ ...newOpp, deadline: e.target.value })} />
              </div>
              <input required placeholder="Required Skills (comma-separated: React, Python, SQL)" className="w-full p-2.5 border rounded-lg text-sm" value={newOpp.skills} onChange={e => setNewOpp({ ...newOpp, skills: e.target.value })} />
              <textarea required rows="3" placeholder="Role description..." className="w-full p-2.5 border rounded-lg text-sm" value={newOpp.description} onChange={e => setNewOpp({ ...newOpp, description: e.target.value })} />
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2">
                <Plus className="w-4 h-4" /> Publish Opportunity
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}