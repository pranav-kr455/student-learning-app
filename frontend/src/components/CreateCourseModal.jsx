import React, { useState } from 'react';
import { useCreateCourse } from '../hooks/useCourse';
import { PlusCircle, X } from 'lucide-react';

export function CreateCourseModal({ isOpen, onClose }) {
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const createCourseMutation = useCreateCourse();

  if (!isOpen) return null;

  const handleClose = () => {
    setErrorMessage('');
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    createCourseMutation.mutate(
      { title, code, description },
      {
        onSuccess: () => {
          setTitle('');
          setCode('');
          setDescription('');
          setErrorMessage('');
          onClose(); // Close modal on successful creation
        },
        onError: (error) => {
          // Extract specific DRF error messages if available
          const errorData = error.response?.data;
          let message = 'Failed to create course. Faculty/Admin credentials required.';

          if (typeof errorData === 'string') {
            message = errorData;
          } else if (errorData?.detail) {
            message = errorData.detail;
          } else if (errorData && typeof errorData === 'object') {
            // Flatten DRF field errors (e.g. { code: ["This field must be unique."] })
            message = Object.entries(errorData)
              .map(([key, val]) => `${key.toUpperCase()}: ${Array.isArray(val) ? val.join(' ') : val}`)
              .join(' | ');
          }

          setErrorMessage(message);
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <PlusCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-slate-900">Create New Course</h2>
        </div>
        <p className="text-xs text-slate-500 mb-5">Add a new course curriculum to the LMS portal.</p>

        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Course Code</label>
            <input
              type="text"
              required
              placeholder="e.g. CS501"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Advanced System Architecture"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              required
              rows={3}
              placeholder="Brief summary of syllabus and learning goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createCourseMutation.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {createCourseMutation.isPending ? 'Creating...' : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}