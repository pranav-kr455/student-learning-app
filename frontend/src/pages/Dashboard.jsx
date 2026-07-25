import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { BookOpen, User, AlertCircle, LogOut, Search, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CreateCourseModal } from '../components/CreateCourseModal';

export function Dashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Read user role from localStorage (defaults to STUDENT)
  const userRole = localStorage.getItem('user_role') || 'STUDENT';

  const { data: courses, isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const res = await api.get('/courses/');
      return res.data;
    },
  });

  // Client-side search filtering by title, code, or description
  const filteredCourses = courses?.filter((course) => {
    const q = searchQuery.toLowerCase();
    const titleMatch = course.title?.toLowerCase().includes(q) || false;
    const codeMatch = course.code?.toLowerCase().includes(q) || false;
    const descMatch = course.description?.toLowerCase().includes(q) || false;
    return titleMatch || codeMatch || descMatch;
  });

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 font-medium">
      <div className="animate-pulse flex items-center gap-2">
        <div className="w-4 h-4 bg-blue-600 rounded-full animate-bounce"></div>
        Loading your workspace...
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-red-600 font-medium p-4">
      Failed to load courses. Please make sure your Django backend server is running.
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-xs">
        <div className="max-w-6xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-sm">
              L
            </div>
            <span className="font-bold text-lg text-slate-900 tracking-tight">Student LMS</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Show Add Course button ONLY for Faculty accounts */}
            {userRole === 'FACULTY' && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-2 rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" /> Add Course
              </button>
            )}

            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Workspace Container */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Enrolled Courses</h1>
            <p className="text-slate-500 text-sm mt-1">Select a course to access study materials, live sessions, and assignments.</p>
          </div>

          {/* Real-Time Search Filter */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-2xs"
            />
          </div>
        </div>

        {/* Course Cards Grid */}
        {filteredCourses?.length === 0 ? (
          <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl text-slate-500 text-sm">
            No courses found matching "{searchQuery}".
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses?.map((course) => (
              <div
                key={course.id}
                onClick={() => navigate(`/courses/${course.id}`)}
                className="bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-6 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-lg tracking-wide uppercase">
                      {course.code}
                    </span>
                    {course.classroom_name ? (
                      <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                        {course.classroom_name}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200/60 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-amber-600" /> Unassigned
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {course.title}
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-6 leading-relaxed">
                    {course.description}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700">
                    <User className="w-3.5 h-3.5 text-slate-400" /> {course.faculty_name || 'Unassigned'}
                  </span>
                  <span className="flex items-center gap-1 text-blue-600 font-semibold group-hover:translate-x-0.5 transition-transform">
                    <BookOpen className="w-3.5 h-3.5" /> View &rarr;
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Overlay Component */}
      <CreateCourseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}