import { useState } from 'react';
import { BookOpen, Edit3, Plus, Trash2 } from 'lucide-react';
import Layout from '../components/Layout';
import { useAsyncData } from '../hooks/useAsyncData';
import { courseService } from '../services/coursewiseService';

const EMPTY_COURSE = {
  title: '',
  description: '',
  instructor: '',
  platform: 'CourseWise Academy',
  categoryId: 1,
  difficulty: 'Beginner',
  durationHours: 20,
  price: 0,
  language: 'English',
  skillsText: 'Python',
  tagsText: '',
};

export default function CourseManagementPage() {
  const { data: courses, reload: reloadCourses } = useAsyncData(() => courseService.search({ sort: 'newest' }), []);
  const { data: categories, reload: reloadCategories } = useAsyncData(() => courseService.getCategories(), []);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [notice, setNotice] = useState('');

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      instructor: form.instructor,
      platform: form.platform,
      categoryId: Number(form.categoryId),
      difficulty: form.difficulty,
      durationHours: Number(form.durationHours),
      price: Number(form.price),
      language: form.language,
      skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      tags: form.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
      thumbnailUrl: '/thumbnails/data-science.svg',
    };
    if (editingId) {
      await courseService.update(editingId, payload);
      setNotice('Course updated successfully.');
    } else {
      await courseService.create(payload);
      setNotice('Course created successfully.');
    }
    setEditingId(null);
    setForm(EMPTY_COURSE);
    reloadCourses();
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setForm({
      title: c.title,
      description: c.description,
      instructor: c.instructor,
      platform: c.platform,
      categoryId: c.categoryId,
      difficulty: c.difficulty,
      durationHours: c.durationHours,
      price: c.price,
      language: c.language,
      skillsText: (c.skills || []).join(', '),
      tagsText: (c.tags || []).join(', '),
    });
  };

  const deleteCourse = async (id) => {
    await courseService.remove(id);
    setNotice('Course deleted.');
    reloadCourses();
  };

  const addCategory = async (e) => {
    e.preventDefault();
    await courseService.createCategory({ name: catName, description: catDesc });
    setCatName('');
    setCatDesc('');
    setNotice('Category added.');
    reloadCategories();
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="card p-6">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <BookOpen className="h-6 w-6 text-indigo-600" />
            Course & Category Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">Add, edit, or remove catalog courses and manage domains.</p>
        </div>

        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            {notice}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleSaveCourse} className="card space-y-3 p-6 lg:col-span-2">
            <h2 className="text-lg font-bold">{editingId ? 'Edit Course' : 'Add New Course'}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="text" required placeholder="Course Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
              <input type="text" required placeholder="Instructor" value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} className="input-field" />
              <input type="text" required placeholder="Platform" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className="input-field" />
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="input-field">
                {(categories || []).map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="input-field">
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <input type="number" min="1" required placeholder="Duration Hours" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: e.target.value })} className="input-field" />
              <input type="number" min="0" step="0.01" required placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
              <input type="text" required placeholder="Language" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="input-field" />
              <input type="text" placeholder="Skills (comma-separated)" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} className="input-field" />
              <input type="text" placeholder="Tags (comma-separated)" value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} className="input-field" />
            </div>
            <textarea required rows={3} placeholder="Course Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
            <div className="flex gap-3">
              <button type="submit" className="btn-primary">
                <Plus className="h-4 w-4" />
                {editingId ? 'Update Course' : 'Add Course'}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_COURSE); }} className="btn-secondary">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <form onSubmit={addCategory} className="card space-y-3 p-6">
            <h2 className="text-lg font-bold">Categories ({categories?.length || 0})</h2>
            <input type="text" required placeholder="New Category Name" value={catName} onChange={(e) => setCatName(e.target.value)} className="input-field" />
            <input type="text" placeholder="Description" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} className="input-field" />
            <button type="submit" className="btn-secondary w-full">Add Category</button>
            <div className="max-h-56 space-y-2 overflow-y-auto pt-2">
              {(categories || []).map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs dark:border-slate-800">
                  <span className="font-semibold">{c.name} ({c.courseCount})</span>
                  {c.courseCount === 0 && (
                    <button type="button" onClick={() => courseService.deleteCategory(c.id).then(reloadCategories)} className="text-rose-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </form>
        </div>

        <div className="card overflow-x-auto p-6">
          <h2 className="mb-4 text-lg font-bold">All Courses ({courses?.length || 0})</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="py-2.5">Title</th>
                <th className="py-2.5">Category</th>
                <th className="py-2.5">Difficulty</th>
                <th className="py-2.5">Duration</th>
                <th className="py-2.5">Rating</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(courses || []).map((c) => (
                <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800/70">
                  <td className="py-3 font-bold">{c.title}</td>
                  <td className="py-3">{c.category}</td>
                  <td className="py-3">{c.difficulty}</td>
                  <td className="py-3">{c.durationHours}h</td>
                  <td className="py-3">★ {Number(c.rating).toFixed(1)}</td>
                  <td className="py-3 text-right">
                    <button type="button" onClick={() => startEdit(c)} className="mr-2 rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50">
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => deleteCourse(c.id)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
