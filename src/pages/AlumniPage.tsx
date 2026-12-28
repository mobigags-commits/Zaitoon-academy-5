import React, { useState, useEffect } from 'react';
import { PageId } from '../types';
import { ALUMNI_STORIES } from '../data/academyData';
import { Building, CheckCircle2, UserCheck, X, AlertCircle } from 'lucide-react';
import { apiClient } from '../utils/apiClient';

interface AlumniPageProps {
  onNavigate: (page: PageId) => void;
}

export const AlumniPage: React.FC<AlumniPageProps> = ({ onNavigate }) => {
  const [showForm, setShowForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [alumniStories, setAlumniStories] = useState<any[]>(ALUMNI_STORIES);
  const [form, setForm] = useState({
    name: '',
    degree: '',
    batch: '2025',
    currentRole: '',
    company: '',
    country: 'Pakistan',
    testimonial: ''
  });

  useEffect(() => {
    apiClient.getAlumniStories()
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) setAlumniStories(rows);
      })
      .catch(() => {});
  }, []);

  const handleSubmitAlumnus = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveMessage(null);
    if (!form.name.trim() || !form.degree.trim()) {
      setSaveError('Please enter your full name and conferred degree or program.');
      return;
    }
    setIsSaving(true);
    try {
      const res = await apiClient.createAlumni({
        name: form.name.trim(),
        degree: form.degree.trim(),
        batch: form.batch.trim() || '2025',
        currentRole: form.currentRole.trim() || 'Alumni Scholar',
        company: form.company.trim() || 'Global Partner',
        country: form.country.trim() || 'Pakistan',
        testimonial: form.testimonial.trim() || 'Proud graduate of Zaitoon Roots Academy.'
      });
      if (res?.data) {
        setAlumniStories((prev) => [res.data, ...prev]);
      }
      setSaveMessage('Your profile has been permanently saved to the ZRA Global Alumni Directory!');
      setForm({ name: '', degree: '', batch: '2025', currentRole: '', company: '', country: 'Pakistan', testimonial: '' });
      setShowForm(false);
    } catch (err: any) {
      setSaveError(err?.message || 'Unable to save alumni registration right now.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider">
                  Page 14: Global Alumni Network & Hall of Fame
                </span>
                <span className="text-xs font-bold text-slate-400">|</span>
                <span className="text-xs font-semibold text-slate-600">{alumniStories.length} Featured Alumni • 35,000+ Worldwide</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                ZRA Global Alumni Network & Hall of Fame
              </h1>
              <p className="text-slate-600 text-sm max-w-3xl">
                عالمی ایلومنائی نیٹ ورک و کامیابی کی کہانیاں: Our graduates lead Silicon Valley unicorns, NHS hospital departments, supreme court law chambers, and aerospace defense labs worldwide.
              </p>
            </div>

            <button
              type="button"
              onClick={() => { setShowForm((v) => !v); setSaveError(null); }}
              className="px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-2 shadow-md cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>{showForm ? 'Close Form' : 'Register as ZRA Alumnus'}</span>
            </button>
          </div>

          {saveMessage && (
            <div className="mt-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{saveMessage}</span>
            </div>
          )}

          {showForm && (
            <form onSubmit={handleSubmitAlumnus} className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="md:col-span-2 lg:col-span-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Register Your Graduate Profile (Saved to Backend DB)</h2>
                <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {saveError && (
                <div className="md:col-span-2 lg:col-span-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
              />
              <input
                type="text"
                required
                placeholder="Degree / Program (e.g. BS CS, MBA) *"
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
              />
              <input
                type="text"
                placeholder="Graduation Batch (e.g. 2024)"
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
              />
              <input
                type="text"
                placeholder="Current Role / Title"
                value={form.currentRole}
                onChange={(e) => setForm({ ...form, currentRole: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
              />
              <input
                type="text"
                placeholder="Company / Organization"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
              />
              <input
                type="text"
                placeholder="Country"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
              />
              <textarea
                rows={2}
                placeholder="Short testimonial or success story"
                value={form.testimonial}
                onChange={(e) => setForm({ ...form, testimonial: e.target.value })}
                className="md:col-span-2 lg:col-span-3 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
              />
              <div className="md:col-span-2 lg:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-amber-600 hover:text-slate-950 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {isSaving ? 'Saving...' : 'Submit & Save Profile'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Hall of Fame Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {alumniStories.map((alumnus) => (
            <div
              key={alumnus.id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="relative">
                  <img
                    src={alumnus.image}
                    alt={`${alumnus.name} - Zaitoon Roots Academy Alumnus (${alumnus.currentRole} at ${alumnus.company})`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-48 rounded-2xl object-cover border border-slate-100 shadow-sm"
                  />
                  <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-black/70 backdrop-blur-md text-amber-300 text-[11px] font-bold">
                    Batch: {alumnus.batch}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-base">{alumnus.name}</h3>
                  <p className="text-xs font-bold text-amber-700">{alumnus.currentRole}</p>
                  <p className="text-xs text-slate-500 font-semibold flex items-center gap-1 mt-0.5">
                    <Building className="w-3.5 h-3.5" />
                    <span>{alumnus.company} ({alumnus.country})</span>
                  </p>
                </div>

                <p className="text-xs text-slate-600 italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                  &ldquo;{alumnus.testimonial}&rdquo;
                </p>

                <div className="text-[11px] text-slate-500">
                  <span className="font-bold text-slate-700 block">Degree Conferred:</span>
                  <span>{alumnus.degree}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">ZRA Mentorship Mentor</span>
                <span className="text-amber-800 font-bold">Connected</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
