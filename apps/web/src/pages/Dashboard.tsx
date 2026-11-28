import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Search,
  GraduationCap,
  Globe,
  ClipboardCheck,
  Users,
  ArrowRight,
  Pencil,
  Zap,
  Check,
  Sparkles,
  AlertTriangle,
  Layers,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Course } from '../types';
import { api } from '../services/api';
import { StorageGauge } from '../components/StorageGauge';
import { CourseModal } from '../components/CourseModal';
import { BulkUploadModal } from '../components/BulkUploadModal';

const DEPARTMENTS = [
  { code: 'ALL', name: 'All Departments' },
  { code: 'STA', name: 'Statistics' },
  { code: 'CS', name: 'Computer Science' },
  { code: 'AI', name: 'Artificial Intelligence' },
  { code: 'NCC', name: 'Networking & Cloud' },
  { code: 'ACC', name: 'Accountancy' },
  { code: 'BA', name: 'Business Administration' },
];

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [allCatalogCourses, setAllCatalogCourses] = useState<Course[]>([]);
  const [courseMode, setCourseMode] = useState<'ENROLLED' | 'CATALOG'>('ENROLLED');
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [error, setError] = useState<string | null>(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [courseToEdit, setCourseToEdit] = useState<Course | null>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      // If student: fetch enrolled courses AND full browsable catalog
      if (user?.role === 'STUDENT') {
        const [enrolledRes, catalogRes] = await Promise.all([
          api.get<{ courses: Course[] }>('/courses/enrolled'),
          api.get<{ courses: Course[] }>('/courses?browse=all'),
        ]);
        setCourses(enrolledRes.courses || []);
        setAllCatalogCourses(catalogRes.courses || []);
      } else {
        const res = await api.get<{ courses: Course[] }>('/courses');
        setCourses(res.courses || []);
      }
    } catch (err: any) {
      console.warn('Failed to load courses from API, checking fallback', err);
      setError('Could not load live course catalog. Offline cached modules remain available.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollCourse = async (courseId: number) => {
    setEnrollingId(courseId);
    try {
      await api.post(`/courses/${courseId}/enroll`, {});
      await fetchCourses();
    } catch (err: any) {
      alert(err.message || 'Failed to enroll in course');
    } finally {
      setEnrollingId(null);
    }
  };

  const handleDropCourse = async (courseId: number, courseCode: string) => {
    if (!window.confirm(`Drop ${courseCode} from your active semester enrollment?`)) return;
    setEnrollingId(courseId);
    try {
      await api.delete(`/courses/${courseId}/enroll`);
      await fetchCourses();
    } catch (err: any) {
      alert(err.message || 'Failed to drop course');
    } finally {
      setEnrollingId(null);
    }
  };

  useEffect(() => {
    if (!user || user.must_change_password) return;
    fetchCourses();
  }, [user]);

  const totalCreditUnits = courses.reduce((sum, c) => sum + (c.credit_units || 0), 0);
  const enrolledCourseIds = new Set(courses.map((c) => c.id));
  const sourceCourseList = user?.role === 'STUDENT' && courseMode === 'CATALOG' ? allCatalogCourses : courses;

  const filteredCourses = sourceCourseList.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      (c.lecturer_name && c.lecturer_name.toLowerCase().includes(q));

    const matchesDept =
      selectedDept === 'ALL' ||
      (c.department_code && c.department_code.toUpperCase() === selectedDept) ||
      c.code.toUpperCase().startsWith(selectedDept);

    return matchesSearch && matchesDept;
  });

  const getDeptColorClass = (code?: string) => {
    const prefix = (code || '').toUpperCase();
    if (prefix.includes('CS') || prefix.includes('COM')) return 'border-t-emerald-700 text-emerald-800 bg-emerald-50';
    if (prefix.includes('ST') || prefix.includes('STA')) return 'border-t-sky-700 text-sky-800 bg-sky-50';
    if (prefix.includes('MTH')) return 'border-t-indigo-700 text-indigo-800 bg-indigo-50';
    if (prefix.includes('SLT')) return 'border-t-purple-700 text-purple-800 bg-purple-50';
    if (prefix.includes('BA') || prefix.includes('BAM')) return 'border-t-amber-700 text-amber-800 bg-amber-50';
    if (prefix.includes('ACC')) return 'border-t-teal-800 text-teal-900 bg-teal-50';
    return 'border-t-emerald-800 text-emerald-800 bg-emerald-50';
  };

  return (
    <div className="space-y-6">
      {/* Institutional Top Academic Hero Banner */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white rounded-2xl p-6 sm:p-8 shadow-md border border-emerald-800/60 relative overflow-hidden">
        {/* Subtle geometric mesh accent */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.6) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute -right-10 -bottom-10 opacity-[0.06] pointer-events-none text-[140px] font-black select-none tracking-tighter">
          FSS
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-emerald-100 text-[11px] font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>Academic Session 2025/2026 · First Semester</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome back, {user?.full_name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100 font-medium pt-1">
              {user?.matric_no && (
                <div className="flex items-center gap-1.5 bg-black/25 px-2.5 py-1 rounded-lg border border-white/10">
                  <span className="text-emerald-300 text-[10px] font-bold uppercase tracking-wider">Matric</span>
                  <span className="font-mono text-white font-semibold">{user.matric_no}</span>
                </div>
              )}
              {user?.department_code && (
                <div className="flex items-center gap-1.5 bg-black/25 px-2.5 py-1 rounded-lg border border-white/10">
                  <span className="text-emerald-300 text-[10px] font-bold uppercase tracking-wider">Dept</span>
                  <span className="text-white font-semibold">{user.department_code}</span>
                </div>
              )}
              {user?.programme && (
                <div className="flex items-center gap-1.5 bg-black/25 px-2.5 py-1 rounded-lg border border-white/10">
                  <span className="text-emerald-300 text-[10px] font-bold uppercase tracking-wider">Level</span>
                  <span className="text-white font-semibold">
                    {user.programme} {user.level ? `Year ${user.level}` : ''}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Student Registered Units Pill */}
          {user?.role === 'STUDENT' && (
            <div className="bg-white/10 border border-white/15 rounded-2xl p-4 sm:p-5 text-center min-w-[200px] shrink-0 backdrop-blur-md shadow-lg">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                Registered Load
              </div>
              <div className="font-display text-3xl font-extrabold text-white mt-1 tabular-nums">
                {totalCreditUnits} <span className="text-xs font-semibold text-emerald-300 font-sans">CU</span>
              </div>
              <div className="text-xs text-emerald-100/90 mt-1 tabular-nums font-medium">
                {courses.length} Enrolled Modules
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Content Grid: Course Decks & Side Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Course Deck (8 of 12 cols on desktop) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Section Header & Search */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  {courseMode === 'CATALOG' && user?.role === 'STUDENT' ? (
                    <Plus className="w-5 h-5 text-emerald-700" />
                  ) : (
                    <Layers className="w-5 h-5 text-emerald-700" />
                  )}
                  <span>
                    {user?.role === 'STUDENT'
                      ? courseMode === 'CATALOG'
                        ? 'Course Catalog & Self-Enrollment'
                        : 'My Enrolled Modules'
                      : 'Departmental Course Catalog'}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {user?.role === 'STUDENT' && courseMode === 'CATALOG'
                    ? 'Browse courses across all institutional departments and enroll in new modules for this semester.'
                    : 'Interactive lecture notes, laboratory code, case studies, and physical book shelf locations.'}
                </p>
              </div>

              {/* Course Search & Add Course Controls */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative min-w-[210px]">
                  <input
                    type="text"
                    placeholder="Search code or title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/80 focus:bg-white transition-all"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                </div>

                {['REGISTRAR', 'LIBRARIAN', 'HOD'].includes(user?.role || '') && (
                  <>
                    <button
                      onClick={() => setShowBulkModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
                      title="Bulk upload learning materials across courses"
                    >
                      <Zap className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Bulk Ingest</span>
                    </button>
                    <button
                      onClick={() => {
                        setCourseToEdit(null);
                        setShowCourseModal(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer whitespace-nowrap min-h-[38px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Course</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Student Mode Switcher: My Enrolled Courses vs Enroll in New Courses */}
            {user?.role === 'STUDENT' && (
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <button
                  onClick={() => {
                    setCourseMode('ENROLLED');
                    setSelectedDept('ALL');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    courseMode === 'ENROLLED'
                      ? 'bg-emerald-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>My Enrolled Courses</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${courseMode === 'ENROLLED' ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {courses.length}
                  </span>
                </button>
                <button
                  onClick={() => setCourseMode('CATALOG')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    courseMode === 'CATALOG'
                      ? 'bg-emerald-900 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Enroll in New Courses</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${courseMode === 'CATALOG' ? 'bg-emerald-700 text-white' : 'bg-emerald-200 text-emerald-900'}`}>
                    {allCatalogCourses.length}
                  </span>
                </button>
              </div>
            )}

            {/* Department Quick Filter Chips (Staff/Admins OR Student browsing Course Catalog) */}
            {(user?.role !== 'STUDENT' || courseMode === 'CATALOG') ? (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                {DEPARTMENTS.map((dept) => (
                  <button
                    key={dept.code}
                    onClick={() => setSelectedDept(dept.code)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      selectedDept === dept.code
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {dept.code === 'ALL' ? 'All Departments' : dept.code}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-slate-600 font-medium bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-lg w-fit">
                <span className="font-semibold text-emerald-900">Departmental Scope:</span>
                <span className="font-semibold text-slate-900">{user.department_code || user.department_name || 'Enrolled Curriculum'}</span>
                {user.programme && (
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md text-[11px] font-bold">
                    {user.programme} {user.level || 1}
                  </span>
                )}
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Loading Shimmer Skeleton States */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="h-5 w-20 skeleton-shimmer rounded" />
                    <div className="h-5 w-12 skeleton-shimmer rounded" />
                  </div>
                  <div className="h-6 w-3/4 skeleton-shimmer rounded" />
                  <div className="h-10 w-full skeleton-shimmer rounded" />
                  <div className="h-4 w-1/2 skeleton-shimmer rounded" />
                  <div className="h-9 w-full skeleton-shimmer rounded-xl pt-2" />
                </div>
              ))}
            </div>
          ) : filteredCourses.length === 0 ? (
            /* Empty State */
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center space-y-3">
              <div className="text-4xl">📚</div>
              <h3 className="text-base font-bold text-slate-900">No Course Modules Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchQuery || selectedDept !== 'ALL'
                  ? 'No course modules match your selected search or department filter.'
                  : 'You are not enrolled in any modules yet for this session. Browse the Course Catalog to enroll.'}
              </p>
              {user?.role === 'STUDENT' && courseMode === 'ENROLLED' && (
                <button
                  onClick={() => setCourseMode('CATALOG')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>➕ Browse & Enroll in Courses</span>
                </button>
              )}
              {(searchQuery || selectedDept !== 'ALL') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDept('ALL');
                  }}
                  className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline pt-1"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            /* Course Cards Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredCourses.map((course) => {
                const colorTheme = getDeptColorClass(course.code);
                const isEnrolled = enrolledCourseIds.has(course.id);
                return (
                  <div
                    key={course.id}
                    className={`academic-card academic-card-interactive border-t-4 ${colorTheme} p-5 flex flex-col justify-between`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        {/* Course Code in JetBrains Mono */}
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 tracking-wider text-slate-800">
                            {course.code}
                          </span>
                          {user?.role === 'STUDENT' && isEnrolled && courseMode === 'CATALOG' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <Check className="w-2.5 h-2.5" />
                              <span>Enrolled</span>
                            </span>
                          )}
                        </div>

                        <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md tabular-nums">
                          {course.credit_units} CU
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 leading-snug line-clamp-2">
                          {course.title}
                        </h3>
                        {course.description && (
                          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                            {course.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 flex items-center justify-between text-xs text-slate-600 border-t border-slate-100">
                        <span className="truncate flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-medium truncate">{course.lecturer_name || 'Department Faculty'}</span>
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                          Sem {course.semester}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 mt-2 flex items-center gap-2">
                      {user?.role === 'STUDENT' && !isEnrolled ? (
                        <button
                          onClick={() => handleEnrollCourse(course.id)}
                          disabled={enrollingId === course.id}
                          className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{enrollingId === course.id ? 'Enrolling...' : 'Enroll in Course'}</span>
                        </button>
                      ) : (
                        <>
                          <Link
                            to={`/course/${course.id}`}
                            className="flex-1 min-h-[40px] flex items-center justify-center gap-2 bg-emerald-900 hover:bg-emerald-950 text-white rounded-xl text-xs font-bold transition-all shadow-xs active:scale-[0.99]"
                          >
                            <span>Open Module & Materials</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>

                          {user?.role === 'STUDENT' && isEnrolled && (
                            <button
                              onClick={() => handleDropCourse(course.id, course.code)}
                              disabled={enrollingId === course.id}
                              className="px-3 min-h-[40px] border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-600 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                              title="Drop course from semester enrollment"
                            >
                              Drop
                            </button>
                          )}
                        </>
                      )}

                      {['REGISTRAR', 'LIBRARIAN', 'HOD'].includes(user?.role || '') && (
                        <button
                          onClick={() => {
                            setCourseToEdit(course);
                            setShowCourseModal(true);
                          }}
                          className="px-3 min-h-[40px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                          title="Edit Course Details"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Storage Gauge & Institutional Portals (4 of 12 cols on desktop) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Storage Gauge */}
          <StorageGauge />

          {/* Administration Quick Hub for Staff/Admins */}
          {['REGISTRAR', 'LIBRARIAN', 'HOD', 'LEVEL_COORDINATOR'].includes(user?.role || '') && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                <span>Academic Administration</span>
                <span className="font-mono text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">STAFF</span>
              </h3>

              <div className="space-y-2">
                <Link
                  to="/admin/students"
                  className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50/60 hover:bg-emerald-100/70 border border-emerald-200/80 text-slate-800 transition-all group no-underline"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-900 text-white flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 group-hover:text-emerald-950">
                      Manage Students
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Directory, profile edits, passwords & enrollments
                    </div>
                  </div>
                </Link>

                <Link
                  to="/admin/approvals"
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-800 transition-all group no-underline"
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <ClipboardCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900">
                      Registration Approvals
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Review pending student signups
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          )}

          {/* Quick Institutional Hubs */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Library & Research Hub
            </h3>

            <div className="space-y-2">
              <Link
                to="/library"
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-200 text-slate-800 transition-all group no-underline"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:bg-emerald-200 transition-colors shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 group-hover:text-emerald-950">
                    Physical Library OPAC
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Search shelf locations & availability
                  </div>
                </div>
              </Link>

              <Link
                to="/open-resources"
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-200 text-slate-800 transition-all group no-underline"
              >
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center group-hover:bg-sky-200 transition-colors shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 group-hover:text-emerald-950">
                    Live Research & Free Books
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Google Books, arXiv preprints, Gutenberg & live news
                  </div>
                </div>
              </Link>

              <Link
                to="/repository"
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-200 text-slate-800 transition-all group no-underline"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center group-hover:bg-purple-200 transition-colors shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 group-hover:text-emerald-950">
                    Theses & Research Repository
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Undergraduate & HND projects, code & supervisor reviews
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Academic Policy / Data-Saver Notice */}
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-950 text-xs space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-emerald-900">
              <Zap className="w-3.5 h-3.5 text-emerald-700" />
              <span>Low-Data & Offline Guidelines</span>
            </div>
            <p className="text-emerald-800 leading-relaxed text-[11px]">
              When studying on mobile data, turn on <strong>Data-Saver</strong> to suppress video previews. Learning materials you download or save offline are available without internet.
            </p>
          </div>
        </div>
      </div>

      {/* Course Modal */}
      <CourseModal
        isOpen={showCourseModal}
        onClose={() => {
          setShowCourseModal(false);
          setCourseToEdit(null);
        }}
        onSuccess={fetchCourses}
        courseToEdit={courseToEdit}
      />

      {/* Bulk Upload Modal */}
      <BulkUploadModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onSuccess={() => {}}
      />
    </div>
  );
};
