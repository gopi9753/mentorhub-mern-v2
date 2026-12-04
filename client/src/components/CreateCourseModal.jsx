import React, { useState } from 'react';
import { X, BookOpen, PlusCircle } from 'lucide-react';

export default function CreateCourseModal({ isOpen, onClose, onCreateCourse }) {
  const [form, setForm] = useState({
    title: '',
    category: 'Full-Stack',
    level: 'Intermediate',
    description: '',
    durationHours: 10,
    lessonTitle: '',
    lessonDuration: '18 mins',
    codeSnippet: '',
    keyTakeaway: ''
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onCreateCourse({
      title: form.title,
      category: form.category,
      level: form.level,
      description: form.description,
      durationHours: Number(form.durationHours),
      initialLesson: form.lessonTitle
        ? {
            title: form.lessonTitle,
            duration: form.lessonDuration,
            codeSnippet: form.codeSnippet,
            keyTakeaway: form.keyTakeaway
          }
        : null
    });
    setForm({
      title: '',
      category: 'Full-Stack',
      level: 'Intermediate',
      description: '',
      durationHours: 10,
      lessonTitle: '',
      lessonDuration: '18 mins',
      codeSnippet: '',
      keyTakeaway: ''
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#18312C] text-[#D8F279]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Create New Course (Mentori Studio)</h3>
              <p className="text-xs text-slate-500">Publish a structured MERN course & starter lesson</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Course Title</label>
            <input
              required
              placeholder="e.g., Production Express.js & MongoDB Aggregation"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#18312C]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option>Full-Stack</option>
                <option>Frontend</option>
                <option>Backend</option>
                <option>Database</option>
                <option>Interview Skills</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Difficulty Level</label>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Duration (Hrs)</label>
              <input
                type="number"
                value={form.durationHours}
                onChange={(e) => setForm({ ...form, durationHours: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Course Description</label>
            <textarea
              required
              rows={2}
              placeholder="What practical skills will students build in this course?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-[#18312C]" /> Module 1 Lesson (Optional)
            </p>
            <input
              placeholder="Lesson Title (e.g., JWT Authentication Middleware)"
              value={form.lessonTitle}
              onChange={(e) => setForm({ ...form, lessonTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200"
            />
            <textarea
              rows={2}
              placeholder="// Paste sample code snippet..."
              value={form.codeSnippet}
              onChange={(e) => setForm({ ...form, codeSnippet: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 text-[#D8F279] font-mono"
            />
            <input
              placeholder="Key Mentor Takeaway"
              value={form.keyTakeaway}
              onChange={(e) => setForm({ ...form, keyTakeaway: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#18312C] hover:bg-[#112420] text-[#D8F279] font-bold text-sm transition cursor-pointer"
          >
            Publish Course to MongoDB
          </button>
        </form>
      </div>
    </div>
  );
}
