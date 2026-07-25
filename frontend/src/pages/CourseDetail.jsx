import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCourseDetail, useToggleMaterial } from '../hooks/useCourse';
import { ArrowLeft, AlertTriangle, CheckSquare, Square, Calendar, BookOpen, Clock, CheckCircle2 } from 'lucide-react';

export function CourseDetailPage() {
  const { id } = useParams();
  const courseId = Number(id);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('materials');

  const { data: course, isLoading, error } = useCourseDetail(courseId);
  const toggleMutation = useToggleMaterial(courseId);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 font-medium">
      Loading course workspace...
    </div>
  );

  if (error || !course) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-red-600 font-medium p-4">
      Course not found or access denied.
    </div>
  );

  const allMaterials = course.modules ? course.modules.flatMap((m) => m.materials) : [];
  const completedCount = allMaterials.filter((m) => m.is_completed).length;
  const progressPercent = allMaterials.length > 0 ? Math.round((completedCount / allMaterials.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Top Header Navigation */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <span className="text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100 uppercase tracking-wider">
            {course.code}
          </span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 mt-6">
        {/* Course Banner Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xs mb-8">
          <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{course.title}</h1>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">{course.description}</p>
            </div>
            <div className="md:text-right shrink-0">
              <span className="text-xs text-slate-400 font-medium block">Instructor</span>
              <span className="text-sm font-bold text-slate-800 mt-0.5 block">{course.faculty?.name}</span>
            </div>
          </div>

          {!course.classroom && (
            <div className="mt-5 p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl flex items-center gap-2.5 text-xs text-amber-900 font-medium">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>You are enrolled in this course, but your section/classroom assignment is pending.</span>
            </div>
          )}

          {/* Progress Bar Section */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-slate-700">Course Progress</span>
              <span className="font-bold text-blue-600">{progressPercent}% Completed ({completedCount}/{allMaterials.length})</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex border-b border-slate-200 mb-6 gap-2">
          {[
            { id: 'materials', label: 'Study Materials' },
            { id: 'sessions', label: 'Live Classes' },
            { id: 'assignments', label: 'Assignments' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2.5 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Materials */}
        {activeTab === 'materials' && (
          <div className="space-y-6">
            {course.modules?.length === 0 ? (
              <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl text-slate-500 text-sm">
                No study materials available yet.
              </div>
            ) : (
              course.modules?.map((module) => (
                <div key={module.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                  <h3 className="font-bold text-slate-800 text-base mb-4 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-600" /> {module.title}
                  </h3>
                  <div className="space-y-2.5">
                    {module.materials.map((mat) => (
                      <div
                        key={mat.id}
                        className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                          mat.is_completed
                            ? 'bg-slate-50/60 border-slate-200/80'
                            : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <button
                            onClick={() => toggleMutation.mutate(mat.id)}
                            className="text-blue-600 focus:outline-hidden cursor-pointer hover:scale-110 transition-transform"
                          >
                            {mat.is_completed ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-50" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-300 hover:text-slate-400" />
                            )}
                          </button>
                          <span
                            className={`text-sm font-medium ${
                              mat.is_completed ? 'line-through text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {mat.title}
                          </span>
                        </div>
                        <a
                          href={mat.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          View {mat.file_type}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Live Classes */}
        {activeTab === 'sessions' && (
          <div className="space-y-4">
            {course.live_sessions?.length === 0 ? (
              <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl text-slate-500 text-sm">
                No live sessions scheduled.
              </div>
            ) : (
              course.live_sessions?.map((session) => (
                <div key={session.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-xs">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{session.title}</h4>
                    <span className="text-xs text-slate-500 flex items-center gap-1.5 mt-1.5 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> {new Date(session.scheduled_at).toLocaleString()}
                    </span>
                  </div>
                  <a
                    href={session.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                  >
                    Join Session
                  </a>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Assignments */}
        {activeTab === 'assignments' && (
          <div className="space-y-4">
            {course.assignments?.length === 0 ? (
              <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl text-slate-500 text-sm">
                No assignments assigned.
              </div>
            ) : (
              course.assignments?.map((assignment) => (
                <div key={assignment.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-xs">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{assignment.title}</h4>
                    <span className="text-xs text-slate-500 flex items-center gap-1 mt-1 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> Due: {new Date(assignment.due_date).toLocaleDateString()}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-lg tracking-wide ${
                      assignment.status === 'SUBMITTED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                        : 'bg-amber-50 text-amber-700 border border-amber-200/60'
                    }`}
                  >
                    {assignment.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}