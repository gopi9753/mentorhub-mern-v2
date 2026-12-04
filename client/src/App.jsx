import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LayoutGrid, Search, UserCheck, BookOpen, Calendar, Bell, ArrowRight,
  Flame, CheckCircle2, Plus, Trash2, Check, X, Shield, Users, BarChart3,
  Send, Award, Code2, LogIn
} from 'lucide-react';
import BookSessionView from './components/BookSessionView';
import CreateCourseModal from './components/CreateCourseModal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function CircularRing({ percent, color = '#7C69EF' }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      <svg className="w-12 h-12 -rotate-90">
        <circle cx="24" cy="24" r={radius} stroke="#E2E8F0" strokeWidth="4" fill="transparent" />
        <circle
          cx="24"
          cy="24"
          r={radius}
          stroke={color}
          strokeWidth="4"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-slate-800">{percent}%</span>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | courses | booking | assignments
  const [dashboard, setDashboard] = useState(null);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [createCourseOpen, setCreateCourseOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [submissionForm, setSubmissionForm] = useState({ assignmentId: '', submissionUrl: '', notes: '' });
  const [newAssignment, setNewAssignment] = useState({ courseId: '', title: '', instructions: '', dueDate: 'Dec 22, 2026 • 3:00 PM' });
  const [gradeInputs, setGradeInputs] = useState({});
  const [toast, setToast] = useState(null);

  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const api = axios.create({ baseURL: API_BASE });
  api.interceptors.request.use((config) => {
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  const loadAll = async (overrideToken = token) => {
    try {
      const headers = { Authorization: `Bearer ${overrideToken}` };
      const [dashRes, courseRes] = await Promise.all([
        axios.get(`${API_BASE}/dashboard`, { headers }),
        axios.get(`${API_BASE}/courses?search=${encodeURIComponent(search)}`, { headers })
      ]);
      setDashboard(dashRes.data);
      setCourses(courseRes.data);
      if (courseRes.data.length > 0 && !newAssignment.courseId) {
        setNewAssignment((prev) => ({ ...prev, courseId: courseRes.data[0]._id }));
      }
      if (dashRes.data.assignments?.length > 0 && !submissionForm.assignmentId) {
        setSubmissionForm((prev) => ({ ...prev, assignmentId: dashRes.data.assignments[0]._id }));
      }
    } catch {
      notify('Start Express backend on port 5000 to load live MongoDB data', 'error');
    }
  };

  const demoSwitch = async (role) => {
    try {
      const res = await axios.post(`${API_BASE}/auth/demo-login`, { role });
      setUser(res.data.user);
      setToken(res.data.token);
      notify(`Switched to ${role.toUpperCase()} Dashboard`);
      await loadAll(res.data.token);
    } catch {
      notify('Unable to connect to backend server', 'error');
    }
  };

  useEffect(() => {
    demoSwitch('student');
  }, []);

  useEffect(() => {
    if (token) loadAll(token);
  }, [search]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login';
      const res = await axios.post(`${API_BASE}${endpoint}`, authForm);
      setUser(res.data.user);
      setToken(res.data.token);
      setAuthModalOpen(false);
      notify(`Authenticated as ${res.data.user.name} (${res.data.user.role})`);
      await loadAll(res.data.token);
    } catch (err) {
      notify(err.response?.data?.message || 'Authentication failed', 'error');
    }
  };

  const handleCreateCourse = async (payload) => {
    try {
      await api.post('/courses', payload);
      notify('Course created successfully!');
      loadAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Mentor role required', 'error');
    }
  };

  const handleDeleteCourse = async (id) => {
    try {
      await api.delete(`/courses/${id}`);
      notify('Course deleted');
      loadAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Action forbidden', 'error');
    }
  };

  const handleEnroll = async (courseId) => {
    await api.post(`/courses/${courseId}/enroll`);
    notify('Enrolled in course!');
    loadAll();
  };

  const handleToggleLesson = async (courseId, lessonId) => {
    await api.post(`/courses/${courseId}/lessons/${lessonId}/toggle`);
    notify('Lesson progress updated');
    loadAll();
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/assignments', newAssignment);
      notify('Assignment published to students!');
      setNewAssignment((prev) => ({ ...prev, title: '', instructions: '' }));
      loadAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Mentor access required', 'error');
    }
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/submissions', submissionForm);
      notify('Assignment submitted for mentor review!');
      setSubmissionForm((prev) => ({ ...prev, submissionUrl: '', notes: '' }));
      loadAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Submission failed', 'error');
    }
  };

  const handleGradeSubmission = async (id) => {
    const entry = gradeInputs[id] || { score: 95, feedback: 'Great implementation!' };
    await api.patch(`/submissions/${id}/grade`, entry);
    notify('Submission graded & feedback sent!');
    loadAll();
  };

  const handleBookSession = async (payload) => {
    try {
      await api.post('/sessions', payload);
      notify('Mentorship session requested!');
      loadAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Slot unavailable', 'error');
    }
  };

  const handleSessionStatus = async (id, status) => {
    await api.patch(`/sessions/${id}/status`, { status });
    notify(`Session ${status}`);
    loadAll();
  };

  const role = user?.role || 'student';

  return (
    <div className="min-h-screen bg-[#F4F6F5] text-slate-900 flex">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold text-white ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-[#18312C]'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Left Deep-Forest Icon Rail (Matches Screenshot 1) */}
      <aside className="w-20 bg-[#18312C] text-white flex flex-col items-center py-6 justify-between shrink-0 sticky top-0 h-screen">
        <div className="space-y-6 flex flex-col items-center">
          <div className="w-10 h-10 rounded-xl bg-[#D8F279] text-[#18312C] font-black flex items-center justify-center text-sm shadow">
            FM
          </div>

          <nav className="flex flex-col gap-3 pt-2">
            {[
              { id: 'dashboard', icon: LayoutGrid, label: 'Dashboard' },
              { id: 'courses', icon: BookOpen, label: 'Courses' },
              { id: 'booking', icon: Calendar, label: 'Book Session' },
              { id: 'assignments', icon: CheckCircle2, label: 'Assignments' }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`p-3 rounded-2xl transition cursor-pointer ${
                    active
                      ? 'bg-[#D8F279] text-[#18312C] shadow-md'
                      : 'text-emerald-100/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={() => setAuthModalOpen(true)}
            title="Register / Login with JWT"
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-[#D8F279] transition cursor-pointer"
          >
            <LogIn className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6 overflow-x-hidden">
        {/* Top Bar: Title, Role Switcher (Student / Mentor / Admin), Search & Bell */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {role === 'admin'
                ? 'Admin Analytics & Platform Control'
                : role === 'mentor'
                ? 'Mentor Studio & Student Evaluation'
                : 'Dashboard'}
            </h1>
            <p className="text-xs text-slate-500">
              FindMentor MERN Platform • Role-Based JWT Access Control
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Instant Role Switcher Pills */}
            <div className="flex items-center bg-white p-1 rounded-2xl border border-slate-200/80 shadow-xs">
              {['student', 'mentor', 'admin'].map((r) => (
                <button
                  key={r}
                  onClick={() => demoSwitch(r)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition cursor-pointer ${
                    role === r
                      ? 'bg-[#18312C] text-[#D8F279] shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Search Input (Matches Screenshot 1) */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                placeholder="Search or jump to..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-2xl bg-white border border-slate-200/80 text-xs w-56 focus:outline-none focus:border-[#18312C]"
              />
            </div>

            <button
              onClick={() => setAuthModalOpen(true)}
              className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200/80 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Auth / Register
            </button>

            <div className="p-2.5 rounded-2xl bg-white border border-slate-200/80 text-slate-700">
              <Bell className="w-4 h-4" />
            </div>
          </div>
        </header>

        {/* TAB 2: BOOK A SESSION (Matches Screenshot 2) */}
        {activeTab === 'booking' && (
          <BookSessionView
            mentors={dashboard?.mentors || []}
            sessions={dashboard?.sessions || []}
            onBookSession={handleBookSession}
            userRole={role}
          />
        )}

        {/* TAB 3: COURSES & LESSONS EXPLORER */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">MERN Courses & Interactive Lessons</h2>
              {(role === 'mentor' || role === 'admin') && (
                <button
                  onClick={() => setCreateCourseOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#18312C] text-[#D8F279] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Create New Course
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map((course) => (
                <div
                  key={course._id}
                  className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#D8F279]/50 text-[#18312C]">
                        {course.category} • {course.level}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 mt-2">{course.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{course.description}</p>
                      <p className="text-[11px] font-semibold text-slate-700 mt-2">
                        Mentor: {course.mentorName} • {course.durationHours} hrs
                      </p>
                    </div>
                    {(role === 'mentor' || role === 'admin') && (
                      <button
                        onClick={() => handleDeleteCourse(course._id)}
                        className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Enrollment & Progress Bar */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    {course.enrolled ? (
                      <div className="flex-1 mr-4">
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-[#18312C]">Enrolled Progress</span>
                          <span>{course.enrollment?.progressPercent || 0}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3CD278]"
                            style={{ width: `${course.enrollment?.progressPercent || 0}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEnroll(course._id)}
                        className="px-4 py-2 rounded-xl bg-[#D8F279] text-[#18312C] text-xs font-bold hover:brightness-95 cursor-pointer"
                      >
                        Enroll in Course
                      </button>
                    )}
                  </div>

                  {/* Lessons List */}
                  <div className="space-y-2.5 pt-2">
                    <p className="text-xs font-bold text-slate-700">Course Modules & Lessons ({course.lessons?.length || 0})</p>
                    {course.lessons?.map((lesson) => {
                      const completed = course.enrollment?.completedLessonIds?.includes(lesson._id);
                      return (
                        <div key={lesson._id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => handleToggleLesson(course._id, lesson._id)}
                              className="flex items-center gap-2 text-xs font-bold text-slate-800 hover:text-[#6C47FF] cursor-pointer"
                            >
                              <CheckCircle2
                                className={`w-4 h-4 ${completed ? 'text-[#3CD278]' : 'text-slate-300'}`}
                              />
                              <span>{lesson.title}</span>
                            </button>
                            <span className="text-[11px] text-slate-400">{lesson.duration}</span>
                          </div>
                          {lesson.codeSnippet && (
                            <pre className="p-2.5 rounded-xl bg-[#18312C] text-[#D8F279] text-[11px] font-mono overflow-x-auto">
                              <code>{lesson.codeSnippet}</code>
                            </pre>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ASSIGNMENTS & SUBMISSIONS WORKSPACE */}
        {activeTab === 'assignments' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                {role === 'mentor' ? 'Create Course Assignment' : 'Submit Assignment Deliverable'}
              </h2>

              {role === 'mentor' || role === 'admin' ? (
                <form onSubmit={handleCreateAssignment} className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold block mb-1">Select Course</label>
                    <select
                      value={newAssignment.courseId}
                      onChange={(e) => setNewAssignment({ ...newAssignment, courseId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    >
                      {courses.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Assignment Title</label>
                    <input
                      required
                      placeholder="e.g., Implement JWT Role-Based Middleware"
                      value={newAssignment.title}
                      onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Task Instructions</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Describe deliverables and evaluation criteria..."
                      value={newAssignment.instructions}
                      onChange={(e) => setNewAssignment({ ...newAssignment, instructions: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#18312C] text-[#D8F279] font-bold text-sm cursor-pointer"
                  >
                    Publish Assignment
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSubmitAssignment} className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold block mb-1">Select Assignment</label>
                    <select
                      value={submissionForm.assignmentId}
                      onChange={(e) => setSubmissionForm({ ...submissionForm, assignmentId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    >
                      {dashboard?.assignments?.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">GitHub Repository / Live Demo URL</label>
                    <input
                      required
                      placeholder="https://github.com/gopi9753/mentorhub-mern"
                      value={submissionForm.submissionUrl}
                      onChange={(e) => setSubmissionForm({ ...submissionForm, submissionUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Implementation Notes</label>
                    <textarea
                      rows={3}
                      placeholder="Summarize your API endpoints and schema choices..."
                      value={submissionForm.notes}
                      onChange={(e) => setSubmissionForm({ ...submissionForm, notes: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#6C47FF] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> Submit Assignment
                  </button>
                </form>
              )}
            </div>

            {/* Submissions & Mentor Grading Feed */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Student Submissions & Mentor Feedback</h2>
              <div className="space-y-3">
                {dashboard?.submissions?.map((sub) => (
                  <div key={sub._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{sub.assignmentTitle}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          sub.status === 'Reviewed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {sub.status} {sub.score !== null ? `• ${sub.score}/100` : ''}
                      </span>
                    </div>
                    <p className="text-slate-500">
                      By <strong>{sub.studentName}</strong> •{' '}
                      <a href={sub.submissionUrl} target="_blank" rel="noreferrer" className="text-[#6C47FF] underline">
                        {sub.submissionUrl}
                      </a>
                    </p>
                    {sub.feedback && (
                      <p className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700">
                        <strong>Mentor Feedback:</strong> {sub.feedback}
                      </p>
                    )}
                    {(role === 'mentor' || role === 'admin') && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="number"
                          placeholder="Score"
                          defaultValue={sub.score || 95}
                          onChange={(e) =>
                            setGradeInputs({
                              ...gradeInputs,
                              [sub._id]: { ...(gradeInputs[sub._id] || {}), score: Number(e.target.value) }
                            })
                          }
                          className="w-20 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200"
                        />
                        <input
                          type="text"
                          placeholder="Feedback note..."
                          defaultValue={sub.feedback || 'Well-structured MERN architecture!'}
                          onChange={(e) =>
                            setGradeInputs({
                              ...gradeInputs,
                              [sub._id]: { ...(gradeInputs[sub._id] || {}), feedback: e.target.value }
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200"
                        />
                        <button
                          onClick={() => handleGradeSubmission(sub._id)}
                          className="px-3 py-1.5 rounded-lg bg-[#18312C] text-[#D8F279] font-bold cursor-pointer"
                        >
                          Grade
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: MAIN DASHBOARD (Inspired by Screenshot 1 + Role-Aware Admin/Mentor/Student Sections) */}
        {activeTab === 'dashboard' && (
          <>
            {/* Admin Platform Analytics Banner (Shown when role === 'admin') */}
            {role === 'admin' && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Mentors', val: dashboard?.stats?.totalMentors ?? 4, bg: 'bg-[#18312C] text-white' },
                  { label: 'Total Students', val: dashboard?.stats?.totalStudents ?? 12, bg: 'bg-[#3CD278] text-slate-950' },
                  { label: 'Published Courses', val: dashboard?.stats?.totalCourses ?? 4, bg: 'bg-[#D8F279] text-slate-950' },
                  { label: 'Active Lessons', val: dashboard?.stats?.totalLessons ?? 8, bg: 'bg-[#7C69EF] text-white' }
                ].map((kpi) => (
                  <div key={kpi.label} className={`${kpi.bg} rounded-3xl p-5 shadow-xs flex items-center justify-between`}>
                    <div>
                      <p className="text-xs opacity-80 font-semibold">{kpi.label}</p>
                      <p className="text-3xl font-extrabold mt-1">{kpi.val}</p>
                    </div>
                    <BarChart3 className="w-8 h-8 opacity-40" />
                  </div>
                ))}
              </div>
            )}

            {/* 12-Column Bento Grid Matching Screenshot 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* LEFT 7 COLUMNS */}
              <div className="lg:col-span-7 space-y-6">
                {/* Your Assignment Cards Row */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">Your Assignment</h2>
                    <button
                      onClick={() => setActiveTab('assignments')}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Show All
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {(dashboard?.assignments || []).slice(0, 3).map((item, idx) => {
                      const ringColors = ['#7C69EF', '#2BB673', '#8B5CF6'];
                      return (
                        <div
                          key={item._id}
                          onClick={() => setActiveTab('assignments')}
                          className="p-4 rounded-2xl bg-[#F8FAFC] hover:bg-slate-100/80 border border-slate-200/60 transition cursor-pointer flex flex-col justify-between space-y-3"
                        >
                          <CircularRing percent={item.completionRate} color={ringColors[idx % 3]} />
                          <div>
                            <h3 className="font-bold text-xs text-slate-900 line-clamp-2 leading-snug">
                              {item.title}
                            </h3>
                            <p className="text-[11px] text-slate-400 mt-1.5">{item.dueDate}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Upcoming Session List (With Accept/Reject Controls for Mentors) */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">Upcoming Session</h2>
                    <button
                      onClick={() => setActiveTab('booking')}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Show All
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(dashboard?.sessions || []).map((session) => (
                      <div
                        key={session._id}
                        className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/60 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 rounded-xl overflow-hidden text-center border border-slate-200 shrink-0">
                            <div className="bg-[#D8F279] text-[#18312C] font-extrabold text-sm py-1">
                              {session.date.split('-')[2] || '15'}
                            </div>
                            <div className="bg-[#18312C] text-white text-[10px] font-semibold py-0.5">
                              Dec 26
                            </div>
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-slate-900">{session.topic}</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Mentor: <strong>{session.mentorName}</strong> • Student: {session.studentName}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {session.date} • {session.timeSlot}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              session.status === 'Accepted'
                                ? 'bg-emerald-100 text-emerald-700'
                                : session.status === 'Rejected'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {session.status}
                          </span>

                          {(role === 'mentor' || role === 'admin') && session.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleSessionStatus(session._id, 'Accepted')}
                                title="Accept Request"
                                className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleSessionStatus(session._id, 'Rejected')}
                                title="Reject Request"
                                className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Mentor Grid (Matches Screenshot 1 Bottom-Left) */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">Recommended Mentor</h2>
                    <button
                      onClick={() => setActiveTab('booking')}
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" /> Explore More
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(dashboard?.mentors || []).map((m, idx) => (
                      <div
                        key={m._id}
                        onClick={() => setActiveTab('booking')}
                        className="p-3 rounded-2xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200/60 flex items-center gap-3 cursor-pointer transition"
                      >
                        <div
                          className={`w-10 h-10 rounded-xl ${
                            ['bg-[#18312C]', 'bg-[#6C47FF]', 'bg-emerald-700', 'bg-amber-700'][idx % 4]
                          } text-white font-bold text-xs flex items-center justify-center shrink-0`}
                        >
                          {m.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{m.name}</h4>
                          <p className="text-[11px] text-slate-500">
                            {m.specialty} – {m.experienceYears} YoE
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT 5 COLUMNS (Welcome Card, Streak Banner, 3 Stacked KPI Pills, Recent Activity Chart) */}
              <div className="lg:col-span-5 space-y-5">
                {/* Dark Forest Welcome Banner (Matches Screenshot 1 Top-Right) */}
                <div className="bg-[#18312C] text-white rounded-3xl p-6 shadow-md space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#D8F279] text-[#18312C] font-extrabold text-lg flex items-center justify-center shrink-0">
                      {user?.name
                        ?.split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2) || 'CK'}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold leading-snug">
                        Welcome to FindMentor {user?.name?.split(' ')[0] || 'Clark'}!
                      </h2>
                      <button
                        onClick={() => setActiveTab('courses')}
                        className="text-xs text-emerald-200/80 hover:text-[#D8F279] flex items-center gap-1 mt-1 cursor-pointer"
                      >
                        Explore Courses <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {role === 'mentor' || role === 'admin' ? (
                      <button
                        onClick={() => setCreateCourseOpen(true)}
                        className="px-4 py-2.5 rounded-full bg-[#D8F279] text-[#18312C] text-xs font-extrabold flex items-center gap-2 hover:brightness-95 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> Create Course
                      </button>
                    ) : (
                      <button
                        onClick={() => setActiveTab('booking')}
                        className="px-4 py-2.5 rounded-full bg-[#D8F279] text-[#18312C] text-xs font-extrabold flex items-center gap-2 hover:brightness-95 cursor-pointer"
                      >
                        <Search className="w-4 h-4" /> Find Mentor
                      </button>
                    )}

                    {/* Overlapping Mentor Avatars */}
                    <div className="flex -space-x-2">
                      {(dashboard?.mentors || []).slice(0, 5).map((m, i) => (
                        <div
                          key={m._id}
                          title={m.name}
                          className={`w-8 h-8 rounded-full border-2 border-[#18312C] ${
                            ['bg-amber-500', 'bg-purple-500', 'bg-emerald-500', 'bg-cyan-500', 'bg-rose-500'][i % 5]
                          } text-white text-[10px] font-bold flex items-center justify-center`}
                        >
                          {m.name[0]}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Periwinkle 5-Day Streak Banner (Matches Screenshot 1) */}
                <div className="bg-[#7879F1] text-white rounded-3xl p-5 shadow-xs space-y-4">
                  <p className="text-xs font-semibold leading-relaxed">
                    🎉 Congratulations on your {user?.streakDays || 5}-day learning streak! Keep it up—every day
                    brings you closer to achieving your MERN goals.
                  </p>
                  <div className="grid grid-cols-7 gap-2 text-center">
                    {['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'].map((d, idx) => {
                      const active = idx < (user?.streakDays || 5);
                      return (
                        <div key={d} className="flex flex-col items-center gap-1">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              active ? 'bg-white/20 text-amber-300' : 'bg-white/10 text-white/40'
                            }`}
                          >
                            <Flame className="w-4 h-4 fill-current" />
                          </div>
                          <span className="text-[10px] font-medium opacity-90">{d}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3 Stacked Horizontal Metric Bars (Matches Screenshot 1) */}
                <div className="space-y-2.5">
                  <div className="px-5 py-3.5 rounded-2xl bg-[#18312C] text-white flex items-center justify-between">
                    <span className="text-lg font-extrabold">{dashboard?.stats?.assignmentsLeft ?? 2}</span>
                    <span className="text-xs font-semibold text-emerald-100">Assignment Left</span>
                  </div>
                  <div className="px-5 py-3.5 rounded-2xl bg-[#3CD278] text-slate-950 flex items-center justify-between">
                    <span className="text-lg font-extrabold">{dashboard?.stats?.attendedSessions ?? 14}</span>
                    <span className="text-xs font-bold">Attended Session</span>
                  </div>
                  <div className="px-5 py-3.5 rounded-2xl bg-[#D8F279] text-slate-950 flex items-center justify-between">
                    <span className="text-lg font-extrabold">{dashboard?.stats?.completionRate ?? 80}%</span>
                    <span className="text-xs font-bold">Completion Rate</span>
                  </div>
                </div>

                {/* Recent Activity Bar Chart (Matches Screenshot 1 Bottom-Right) */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Recent Activity</h3>
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
                      This Week
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-3 items-end h-36 pt-4">
                    {(dashboard?.weeklyActivity || []).map((bar, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                        <div className="w-full max-w-[26px] h-28 bg-slate-100 rounded-lg flex items-end overflow-hidden">
                          <div
                            className="w-full bg-[#7879F1] rounded-lg transition-all"
                            style={{ height: `${Math.min(100, Math.round((bar.hours / 12) * 100))}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400">{bar.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Create Course Modal (Mentori Style) */}
      <CreateCourseModal
        isOpen={createCourseOpen}
        onClose={() => setCreateCourseOpen(false)}
        onCreateCourse={handleCreateCourse}
      />

      {/* JWT Auth Modal (/api/auth/register & /api/auth/login) */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">
                {authMode === 'register' ? 'Create Account (POST /api/auth/register)' : 'Login (POST /api/auth/login)'}
              </h3>
              <button onClick={() => setAuthModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-1.5 rounded-lg cursor-pointer ${authMode === 'login' ? 'bg-white shadow-xs' : 'text-slate-500'}`}
              >
                Login
              </button>
              <button
                onClick={() => setAuthMode('register')}
                className={`flex-1 py-1.5 rounded-lg cursor-pointer ${authMode === 'register' ? 'bg-white shadow-xs' : 'text-slate-500'}`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
              {authMode === 'register' && (
                <>
                  <input
                    required
                    placeholder="Full Name"
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                  <select
                    value={authForm.role}
                    onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  >
                    <option value="student">Student Role</option>
                    <option value="mentor">Mentor Role</option>
                    <option value="admin">Admin Role</option>
                  </select>
                </>
              )}
              <input
                type="email"
                required
                placeholder="Email (e.g., gopichand@mentorhub.dev)"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
              />
              <input
                type="password"
                required
                placeholder="Password (Demo@1234)"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#18312C] text-[#D8F279] font-bold text-sm cursor-pointer"
              >
                {authMode === 'register' ? 'Register & Issue JWT' : 'Sign In & Issue JWT'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
