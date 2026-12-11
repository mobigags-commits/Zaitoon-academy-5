import React, { useState } from 'react';
import { PageId } from '../types';
import { Download, FileText, CheckCircle2, Search, BookOpen, ShieldCheck } from 'lucide-react';

interface DownloadsPageProps {
  onNavigate: (page: PageId) => void;
}

export const DownloadsPage: React.FC<DownloadsPageProps> = ({ onNavigate }) => {
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const docs = [
    { id: '1', title: 'ZRA Official Undergraduate Prospectus 2026-27 (Complete A-Z Degrees)', size: '18.4 MB', type: 'PDF Document', category: 'Prospectus' },
    { id: '2', title: 'A-Z Professional Diplomas & Technical Certifications Catalog', size: '12.1 MB', type: 'PDF Document', category: 'Prospectus' },
    { id: '3', title: 'HEC Credit Transfer & Equivalence Policy Guidelines', size: '2.4 MB', type: 'PDF Document', category: 'Rules' },
    { id: '4', title: 'Semester Fee Schedule & 3-Installment Challan Form', size: '1.2 MB', type: 'PDF Form', category: 'Finance' },
    { id: '5', title: 'Student Hostel Admission & Resident Code of Conduct', size: '3.1 MB', type: 'PDF Document', category: 'Campus Life' },
    { id: '6', title: 'Scholarship Application & Financial Need Assessment Dossier', size: '1.8 MB', type: 'Editable Form', category: 'Finance' },
    { id: '7', title: 'Convocation & Degree Clearance Clearance Form', size: '950 KB', type: 'PDF Form', category: 'Graduation' },
    { id: '8', title: 'Research Ethical Committee (REC) Approval Application Template', size: '1.5 MB', type: 'DOCX Template', category: 'Research' }
  ];

  const handleDownload = (doc: typeof docs[number]) => {
    const safeName = doc.title.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    const htmlContent = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${doc.title}</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:40px auto;padding:24px;color:#0f172a;line-height:1.6}h1{color:#8B0000;border-bottom:2px solid #8B0000;padding-bottom:8px}.meta{background:#f8fafc;border:1px solid #cbd5e1;padding:12px 16px;border-radius:8px;margin:16px 0;font-size:14px}.footer{margin-top:32px;font-size:12px;color:#475569;border-top:1px solid #e2e8f0;padding-top:12px}</style>
</head>
<body>
  <h1>ZAITOON ROOTS ACADEMY — OFFICIAL DOCUMENT</h1>
  <h2>${doc.title}</h2>
  <div class="meta">
    <strong>Category:</strong> ${doc.category} &nbsp;|&nbsp;
    <strong>Document Format:</strong> ${doc.type} &nbsp;|&nbsp;
    <strong>Session:</strong> 2026-2027 &nbsp;|&nbsp;
    <strong>Issued:</strong> ${new Date().toLocaleDateString()}
  </div>
  <p>This official academic resource packet is issued by the Office of the Registrar, Zaitoon Roots Academy (Islamabad, Lahore, Karachi & Global Online Campus).</p>
  <h3>Key Official Guidelines & Verification</h3>
  <ul>
    <li>All undergraduate, graduate, doctorate, and diploma admissions require verified academic transcripts and CNIC/B-Form copies.</li>
    <li>Fee payments and installment vouchers are settled exclusively via official ZRA Treasury channels (JazzCash / EasyPaisa / Raast: 0344-7956085, or 1Bill / HBL / Meezan Bank).</li>
    <li>Online verification of degrees, diplomas, and official documents is available 24/7 at the ZRA Verification Desk.</li>
  </ul>
  <div class="footer">Zaitoon Roots Academy • Helpline / WhatsApp: +92-344-7956085 • Email: mobigags@gmail.com</div>
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ZRA_${safeName}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setDownloadedId(doc.id);
    setTimeout(() => setDownloadedId(null), 3000);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 mb-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wider">
                Page 17: Official Document Downloads & Resource Bank
              </span>
              <span className="text-xs font-bold text-slate-400">|</span>
              <span className="text-xs font-semibold text-blue-600">Updated Session 2026-27</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Official Prospectus, Forms & Policy Downloads
            </h1>
            <p className="text-slate-600 text-sm max-w-3xl">
              سرکاری دستاویزات و پراسپیکٹس: Download official undergraduate prospectuses, diploma guides, scholarship dossiers, hostel forms, and statutory academic rulebooks.
            </p>
          </div>
        </div>

        {/* Featured Official Mobile & Desktop App Card */}
        <div className="bg-gradient-to-r from-[#8B0000] via-[#A00000] to-[#550000] rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-xl border border-amber-500/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-10 -mt-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-1.5 shadow-2xl flex-shrink-0 border-2 border-amber-400">
                <img src="/pwa-192x192.png" alt="ZRA App Icon" className="w-full h-full object-contain rounded-xl" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs">
                    OFFICIAL APP 2026
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white font-bold text-[11px]">
                    Download Fee: Rs. 100
                  </span>
                  <span className="text-xs text-rose-200">Android • iPhone • Windows • Mac</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  Zaitoon Roots Academy Official Mobile & Desktop App
                </h2>
                <p className="text-xs sm:text-sm text-rose-100 max-w-2xl">
                  ہماری آفیشل موبائل ایپ ڈاؤنلوڈ اور انسٹال کریں (نامینل فیس صرف 100 روپے برائے اونر اکاؤنٹ)۔ بجلی جیسی تیز رفتار، آف لائن موڈ، داخلہ الرٹس اور فوری سرٹیفکیٹ تصدیق۔
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                onClick={() => {
                  const event = new CustomEvent('open-pwa-install');
                  window.dispatchEvent(event);
                }}
                className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition transform hover:scale-105 cursor-pointer"
              >
                <Download className="w-4 h-4 text-slate-950 animate-bounce" />
                <span>Install App (ایپ انسٹال کریں)</span>
              </button>

              <button
                onClick={() => {
                  const urlContent = `[InternetShortcut]\nURL=${window.location.origin}\nIconIndex=0\nIconFile=${window.location.origin}/favicon.ico\n`;
                  const blob = new Blob([urlContent], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = 'ZRA-Zaitoon-Roots-Academy.url';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                }}
                className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>Download Shortcut</span>
              </button>
            </div>
          </div>
        </div>

        {/* Download Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {doc.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold">{doc.size}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm leading-snug">{doc.title}</h3>
                </div>
              </div>

              <button
                onClick={() => handleDownload(doc)}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{downloadedId === doc.id ? 'Downloaded!' : 'Download Document'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
