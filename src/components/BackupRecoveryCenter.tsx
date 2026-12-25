import React, { useState, useEffect, useCallback } from 'react';
import {
  Database,
  Download,
  Upload,
  ShieldCheck,
  RefreshCw,
  Trash2,
  Eye,
  Clock,
  CheckCircle2,
  AlertTriangle,
  HardDrive,
  Sliders,
  Layers,
  X,
  FileJson,
  FileSpreadsheet,
  Search
} from 'lucide-react';
import {
  apiClient,
  BackupRecord,
  BackupConfig,
  BackupCollectionMeta,
  BackupInspectReport
} from '../utils/apiClient';
import {
  captureBrowserFeatureState,
  restoreBrowserFeatureState,
  getBrowserFeatureSummary
} from '../utils/browserBackup';

interface BackupRecoveryCenterProps {
  onNotify: (msg: string) => void;
  onDataRestored: () => Promise<void> | void;
}

const formatBytes = (bytes: number) => {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const BackupRecoveryCenter: React.FC<BackupRecoveryCenterProps> = ({
  onNotify,
  onDataRestored
}) => {
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [collectionsMeta, setCollectionsMeta] = useState<BackupCollectionMeta[]>([]);
  const [totalSizeBytes, setTotalSizeBytes] = useState(0);
  const [config, setConfig] = useState<BackupConfig>({
    autoBackupEnabled: true,
    intervalHours: 24,
    maxRetentionCount: 20,
    includeBrowserState: true,
    lastAutoBackupAt: null
  });
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [includeBrowserFeatures, setIncludeBrowserFeatures] = useState(true);
  const [backupLabel, setBackupLabel] = useState('full-master');
  const [archiveSearch, setArchiveSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isSyncingVault, setIsSyncingVault] = useState(false);
  const [verifyStatuses, setVerifyStatuses] = useState<Record<string, 'valid' | 'invalid' | 'checking'>>({});
  const [inspectReport, setInspectReport] = useState<BackupInspectReport | null>(null);
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<string | null>(null);

  // Restore modal state (handles both server archive and uploaded JSON)
  const [restoreTarget, setRestoreTarget] = useState<{
    source: 'server' | 'upload';
    filename: string;
    snapshot?: any;
    availableCollections: string[];
    hasBrowserState: boolean;
  } | null>(null);
  const [restoreMode, setRestoreMode] = useState<'replace' | 'merge'>('replace');
  const [restoreCols, setRestoreCols] = useState<string[]>([]);
  const [restoreBrowser, setRestoreBrowser] = useState(true);
  const [isRestoring, setIsRestoring] = useState(false);

  const browserSummary = getBrowserFeatureSummary();
  const savedBrowserKeysCount = browserSummary.filter((b) => b.isSaved).length;

  const loadBackups = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.getBackups();
      setBackups(res.data || []);
      setTotalSizeBytes(res.totalSizeBytes || 0);
      setConfig(res.config);
      setIncludeBrowserFeatures(res.config.includeBrowserState);
      if (res.collectionsMeta?.length > 0) {
        setCollectionsMeta(res.collectionsMeta);
        setSelectedCollections((prev) =>
          prev.length === 0 ? res.collectionsMeta.map((c) => c.key) : prev
        );
      }
    } catch (err: any) {
      onNotify(`Could not load backups: ${err?.message || 'Server error'}`);
    } finally {
      setIsLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadBackups();
  }, [loadBackups]);

  const totalServerRecords = collectionsMeta.reduce((sum, c) => sum + c.count, 0);

  const toggleCollection = (key: string) => {
    setSelectedCollections((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleCreateBackup = async (forceFull: boolean) => {
    setIsCreating(true);
    try {
      const browserState =
        forceFull || includeBrowserFeatures ? captureBrowserFeatureState() : undefined;
      const chosenCols = forceFull
        ? undefined
        : selectedCollections.length > 0 && selectedCollections.length < collectionsMeta.length
          ? selectedCollections
          : undefined;
      const label = forceFull
        ? backupLabel.trim() || 'full-master'
        : chosenCols
          ? `selective-${chosenCols.length}cols`
          : backupLabel.trim() || 'manual-admin';

      const created = await apiClient.createBackup(label, {
        selectedCollections: chosenCols,
        browserState
      });
      onNotify(
        `Backup saved: ${created.filename} (${created.totalRecords} records, ${created.totalCollections} modules${
          created.browserStateKeyCount ? `, ${created.browserStateKeyCount} browser settings` : ''
        }).`
      );
      await loadBackups();
    } catch (err: any) {
      onNotify(`Backup failed: ${err?.message || 'Server error'}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSyncBrowserVault = async () => {
    setIsSyncingVault(true);
    try {
      const state = captureBrowserFeatureState();
      if (state.keyCount === 0) {
        onNotify('No saved browser settings/drafts found yet to sync.');
      } else {
        await apiClient.syncFeatureVault(state, 'admin-vault-sync');
        onNotify(`Synced ${state.keyCount} website settings & drafts to server Feature Vault.`);
        await loadBackups();
      }
    } catch (err: any) {
      onNotify(`Feature vault sync failed: ${err?.message || 'Server error'}`);
    } finally {
      setIsSyncingVault(false);
    }
  };

  const handleSaveConfig = async () => {
    setIsSavingConfig(true);
    try {
      const saved = await apiClient.updateBackupConfig(config);
      setConfig(saved);
      onNotify(
        `Auto-backup schedule updated (${saved.autoBackupEnabled ? `ON every ${saved.intervalHours}h` : 'OFF'}, keep last ${saved.maxRetentionCount}).`
      );
    } catch (err: any) {
      onNotify(`Failed to save backup schedule: ${err?.message || 'Server error'}`);
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleRunCleanup = async () => {
    setIsCleaning(true);
    try {
      const res = await apiClient.runBackupCleanup(config.maxRetentionCount);
      onNotify(
        res.deletedCount > 0
          ? `Cleaned up ${res.deletedCount} old backup(s). Kept latest ${res.keptCount}.`
          : `All ${res.keptCount} backup(s) are already within your retention limit (${res.limit}).`
      );
      await loadBackups();
    } catch (err: any) {
      onNotify(`Cleanup failed: ${err?.message || 'Server error'}`);
    } finally {
      setIsCleaning(false);
    }
  };

  const handleVerifyArchive = async (filename: string) => {
    setVerifyStatuses((prev) => ({ ...prev, [filename]: 'checking' }));
    try {
      const result = await apiClient.verifyBackup({ filename });
      setVerifyStatuses((prev) => ({ ...prev, [filename]: result.valid ? 'valid' : 'invalid' }));
      onNotify(
        result.valid
          ? `Integrity OK: ${filename} passed SHA-256 verification (${result.collectionsChecked} collections).`
          : `Integrity Warning: ${filename} checksum mismatch detected!`
      );
    } catch (err: any) {
      setVerifyStatuses((prev) => ({ ...prev, [filename]: 'invalid' }));
      onNotify(`Verification failed: ${err?.message || 'Error'}`);
    }
  };

  const handleInspectArchive = async (filename: string) => {
    try {
      const report = await apiClient.inspectBackup(filename);
      setInspectReport(report);
      setVerifyStatuses((prev) => ({
        ...prev,
        [filename]: report.integrity.valid ? 'valid' : 'invalid'
      }));
    } catch (err: any) {
      onNotify(`Inspect failed: ${err?.message || 'Server error'}`);
    }
  };

  const openServerRestore = async (filename: string) => {
    try {
      const report = await apiClient.inspectBackup(filename);
      const cols = report.collections.map((c) => c.key);
      setRestoreTarget({
        source: 'server',
        filename,
        availableCollections: cols,
        hasBrowserState: report.hasBrowserState
      });
      setRestoreCols(cols);
      setRestoreMode('replace');
      setRestoreBrowser(report.hasBrowserState);
    } catch (err: any) {
      onNotify(`Unable to open restore preview: ${err?.message || 'Server error'}`);
    }
  };

  const handleUploadFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const colObj = parsed?.collections || parsed;
      const available =
        colObj && typeof colObj === 'object'
          ? Object.keys(colObj).filter((k) => Array.isArray(colObj[k]))
          : [];
      const hasBrowser = Boolean(
        parsed?.browserState?.values && Object.keys(parsed.browserState.values).length > 0
      );
      if (available.length === 0 && !hasBrowser) {
        onNotify('Uploaded JSON does not contain valid ZRA backup collections.');
        return;
      }
      setRestoreTarget({
        source: 'upload',
        filename: file.name,
        snapshot: parsed,
        availableCollections: available,
        hasBrowserState: hasBrowser
      });
      setRestoreCols(available);
      setRestoreMode('merge');
      setRestoreBrowser(hasBrowser);
    } catch {
      onNotify('Invalid JSON backup file selected.');
    } finally {
      e.target.value = '';
    }
  };

  const executeRestore = async () => {
    if (!restoreTarget) return;
    setIsRestoring(true);
    try {
      const payload =
        restoreTarget.source === 'server'
          ? {
              filename: restoreTarget.filename,
              selectedCollections: restoreCols,
              mode: restoreMode,
              restoreBrowserState: restoreBrowser
            }
          : {
              snapshot: restoreTarget.snapshot,
              selectedCollections: restoreCols,
              mode: restoreMode,
              restoreBrowserState: restoreBrowser
            };
      const res = await apiClient.restoreBackup(payload);
      let browserMsg = '';
      if (restoreBrowser && res.browserState) {
        const br = restoreBrowserFeatureState(res.browserState);
        if (br.restoredKeys.length > 0) {
          browserMsg = ` + ${br.restoredKeys.length} browser settings restored`;
        }
      }
      onNotify(`${res.message}${browserMsg}. Safety backup saved: ${res.safetyBackup}`);
      setRestoreTarget(null);
      await loadBackups();
      await onDataRestored();
    } catch (err: any) {
      onNotify(`Restore failed: ${err?.message || 'Server error'}`);
    } finally {
      setIsRestoring(false);
    }
  };

  const handleDeleteArchive = async (filename: string) => {
    try {
      await apiClient.deleteBackup(filename);
      setConfirmDeleteFile(null);
      onNotify(`Deleted backup archive: ${filename}`);
      await loadBackups();
    } catch (err: any) {
      onNotify(`Delete failed: ${err?.message || 'Server error'}`);
    }
  };

  const filteredBackups = backups.filter(
    (b) =>
      b.filename.toLowerCase().includes(archiveSearch.toLowerCase()) ||
      b.reason.toLowerCase().includes(archiveSearch.toLowerCase()) ||
      (b.backupType || '').toLowerCase().includes(archiveSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                Full System Vault v3.0
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                SHA-256 Verified • Auto-Safety Pre-Restore
              </span>
            </div>
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" />
              <span>Complete Website Backup & Recovery Center</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Tamam 15 server collections (Degrees, College Life, Arts & Sciences, Diplomas, School PG–10th, Subjects, Custom Plans, Admissions, Treasury, Faculty, Contacts, Verifications, Audit Logs, Site Settings & Feature Vault) aur tamam 12 browser options/drafts ka mukammal backup & restore system.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isCreating}
              onClick={() => handleCreateBackup(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>{isCreating ? 'Creating Master Backup...' : 'Create Full Master Backup'}</span>
            </button>
            <a
              href={apiClient.getFullSnapshotUrl()}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Full JSON</span>
            </a>
            <label className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Upload & Restore</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleUploadFileSelect}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <p className="text-[10px] text-slate-400 uppercase font-bold">Saved Archives</p>
            <p className="text-xl font-black text-white mt-0.5">{backups.length}</p>
            <p className="text-[10px] text-emerald-400">Retention max {config.maxRetentionCount}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <p className="text-[10px] text-slate-400 uppercase font-bold">Server Records</p>
            <p className="text-xl font-black text-amber-400 mt-0.5">{totalServerRecords}</p>
            <p className="text-[10px] text-slate-400">{collectionsMeta.length} collections</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <p className="text-[10px] text-slate-400 uppercase font-bold">Browser Options</p>
            <p className="text-xl font-black text-sky-400 mt-0.5">
              {savedBrowserKeysCount} / {browserSummary.length}
            </p>
            <p className="text-[10px] text-slate-400">Theme, Ads, Wallet, Draft</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <p className="text-[10px] text-slate-400 uppercase font-bold">Archive Disk Size</p>
            <p className="text-xl font-black text-white mt-0.5">{formatBytes(totalSizeBytes)}</p>
            <p className="text-[10px] text-slate-400">Atomic JSON snapshots</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <p className="text-[10px] text-slate-400 uppercase font-bold">Auto-Backup</p>
            <p className={`text-xl font-black mt-0.5 ${config.autoBackupEnabled ? 'text-emerald-400' : 'text-rose-400'}`}>
              {config.autoBackupEnabled ? `Every ${config.intervalHours}h` : 'Paused'}
            </p>
            <p className="text-[10px] text-slate-400 truncate">
              {config.lastAutoBackupAt ? `Last: ${new Date(config.lastAutoBackupAt).toLocaleDateString()}` : 'Ready'}
            </p>
          </div>
        </div>
      </div>

      {/* Two-Column Controls: Auto Schedule + Selective Module Backup */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Auto-Backup Schedule & Browser Feature Vault */}
        <div className="xl:col-span-5 space-y-5">
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Automatic Backup Schedule & Retention</span>
              </h4>
            </div>

            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <div>
                  <p className="font-bold text-white">Enable Scheduled Auto-Backups</p>
                  <p className="text-[11px] text-slate-400">Server automatically snapshots all features on interval</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.autoBackupEnabled}
                  onChange={(e) => setConfig((prev) => ({ ...prev, autoBackupEnabled: e.target.checked }))}
                  className="w-4 h-4 accent-emerald-500"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Interval</label>
                  <select
                    value={config.intervalHours}
                    onChange={(e) => setConfig((prev) => ({ ...prev, intervalHours: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value={1}>Every 1 Hour</option>
                    <option value={6}>Every 6 Hours</option>
                    <option value={12}>Every 12 Hours</option>
                    <option value={24}>Every 24 Hours (Daily)</option>
                    <option value={72}>Every 3 Days</option>
                    <option value={168}>Weekly (7 Days)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Keep Latest Archives</label>
                  <select
                    value={config.maxRetentionCount}
                    onChange={(e) => setConfig((prev) => ({ ...prev, maxRetentionCount: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value={5}>Last 5</option>
                    <option value={10}>Last 10</option>
                    <option value={20}>Last 20</option>
                    <option value={50}>Last 50</option>
                    <option value={100}>Last 100</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <span className="text-slate-300 font-semibold">Include Browser Feature Vault in Backups</span>
                <input
                  type="checkbox"
                  checked={config.includeBrowserState}
                  onChange={(e) => {
                    setConfig((prev) => ({ ...prev, includeBrowserState: e.target.checked }));
                    setIncludeBrowserFeatures(e.target.checked);
                  }}
                  className="w-4 h-4 accent-sky-500"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isSavingConfig}
                  onClick={handleSaveConfig}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{isSavingConfig ? 'Saving...' : 'Save Schedule'}</span>
                </button>
                <button
                  type="button"
                  disabled={isCleaning}
                  onClick={handleRunCleanup}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-slate-200 font-semibold cursor-pointer flex items-center gap-1.5"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>{isCleaning ? 'Cleaning...' : 'Run Cleanup'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Browser / Client-Side Feature Vault Status */}
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400" />
                <span>Client Feature Vault ({savedBrowserKeysCount}/{browserSummary.length})</span>
              </h4>
              <button
                type="button"
                disabled={isSyncingVault}
                onClick={handleSyncBrowserVault}
                className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 font-bold cursor-pointer"
              >
                {isSyncingVault ? 'Syncing...' : 'Sync to Server Vault'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {browserSummary.map((item) => (
                <div
                  key={item.key}
                  className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-200 truncate">{item.label}</p>
                    <p className="text-[10px] text-slate-500">{item.category}</p>
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.isSaved
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {item.isSaved ? `${item.sizeBytes}B` : 'Empty'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Selective Module Backup & Export Grid */}
        <div className="xl:col-span-7 p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>All 15 Website Modules — Selective Backup & Per-Module Export</span>
              </h4>
              <p className="text-[11px] text-slate-400">
                Choose any specific modules to save or download as JSON / CSV
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedCollections(collectionsMeta.map((c) => c.key))}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedCollections([])}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 font-semibold cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {collectionsMeta.map((col) => {
              const checked = selectedCollections.includes(col.key);
              return (
                <div
                  key={col.key}
                  className={`p-3 rounded-2xl border transition-all flex flex-col justify-between gap-2 ${
                    checked
                      ? 'bg-emerald-950/25 border-emerald-500/40'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCollection(col.key)}
                      className="mt-0.5 accent-emerald-500"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white leading-tight truncate">{col.label}</p>
                      <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {col.count} records • {col.key}
                      </p>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5 pt-1 border-t border-slate-800/80">
                    <a
                      href={apiClient.getCollectionJsonExportUrl(col.key)}
                      className="flex-1 py-1 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 font-semibold flex items-center justify-center gap-1 text-[10px]"
                    >
                      <FileJson className="w-3 h-3" /> JSON
                    </a>
                    <a
                      href={apiClient.getExportUrl(col.key as any)}
                      className="flex-1 py-1 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-300 font-semibold flex items-center justify-center gap-1 text-[10px]"
                    >
                      <FileSpreadsheet className="w-3 h-3" /> CSV
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selective Action Bar */}
          <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={backupLabel}
              onChange={(e) => setBackupLabel(e.target.value)}
              placeholder="Backup label (e.g. before-admissions-update)"
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs"
            />
            <button
              type="button"
              disabled={isCreating || selectedCollections.length === 0}
              onClick={() => handleCreateBackup(false)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold cursor-pointer shrink-0"
            >
              Save Selected ({selectedCollections.length})
            </button>
            <a
              href={apiClient.getFullSnapshotUrl(selectedCollections)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-center shrink-0"
            >
              Download Selected JSON
            </a>
          </div>
        </div>
      </div>

      {/* Saved Server Archives Table */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-white">Saved Server Backup Archives ({filteredBackups.length})</h4>
            <p className="text-[11px] text-slate-400">
              Inspect contents, verify SHA-256 integrity, download, selectively restore, or remove older archives
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={archiveSearch}
                onChange={(e) => setArchiveSearch(e.target.value)}
                placeholder="Search archive..."
                className="pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs w-48"
              />
            </div>
            <button
              type="button"
              onClick={loadBackups}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {filteredBackups.length === 0 ? (
          <p className="text-slate-400 py-8 text-center">No backup archives match your filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-500">
                  <th className="py-2 pr-3">Archive</th>
                  <th className="py-2 pr-3">Type / Reason</th>
                  <th className="py-2 pr-3">Coverage</th>
                  <th className="py-2 pr-3">Integrity</th>
                  <th className="py-2 pr-3">Size</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredBackups.map((b) => {
                  const vStatus = verifyStatuses[b.filename];
                  return (
                    <tr key={b.filename} className="hover:bg-slate-950/60">
                      <td className="py-2.5 pr-3">
                        <p className="font-mono text-[11px] text-amber-300">{b.filename}</p>
                        <p className="text-[10px] text-slate-500">
                          {new Date(b.createdAt).toLocaleString()} • v{b.schemaVersion || '2.0'}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.backupType === 'selective'
                              ? 'bg-sky-500/15 text-sky-300'
                              : 'bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          {b.backupType === 'selective' ? 'Selective' : 'Full Master'}
                        </span>
                        <p className="text-[10px] text-slate-400 mt-0.5">{b.reason}</p>
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="text-emerald-400 font-bold">
                          {b.totalRecords} recs • {b.totalCollections} cols
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {b.hasBrowserState
                            ? `+ ${b.browserStateKeyCount || 0} browser keys`
                            : 'Server DB only'}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3">
                        {vStatus === 'valid' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                          </span>
                        ) : vStatus === 'invalid' ? (
                          <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                            <AlertTriangle className="w-3.5 h-3.5" /> Mismatch
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleVerifyArchive(b.filename)}
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                          >
                            {vStatus === 'checking' ? 'Checking...' : 'Verify SHA-256'}
                          </button>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-400 whitespace-nowrap">
                        {formatBytes(b.sizeBytes)}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleInspectArchive(b.filename)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> Inspect
                          </button>
                          <a
                            href={apiClient.getBackupDownloadUrl(b.filename)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold"
                          >
                            Download
                          </a>
                          <button
                            type="button"
                            onClick={() => openServerRestore(b.filename)}
                            className="px-2.5 py-1 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 font-semibold cursor-pointer"
                          >
                            Restore
                          </button>
                          {confirmDeleteFile === b.filename ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDeleteArchive(b.filename)}
                                className="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteFile(null)}
                                className="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteFile(b.filename)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                              title="Delete Archive"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect Modal */}
      {inspectReport && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 text-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="text-base font-black text-white">Inspect Backup Archive</h4>
                <p className="font-mono text-[11px] text-amber-300 mt-0.5">{inspectReport.filename}</p>
              </div>
              <button
                type="button"
                onClick={() => setInspectReport(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-300">
                Integrity:{' '}
                <strong className={inspectReport.integrity.valid ? 'text-emerald-400' : 'text-rose-400'}>
                  {inspectReport.integrity.valid ? 'VALID (SHA-256 Match)' : 'MISMATCH DETECTED'}
                </strong>
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                {inspectReport.integrity.computedSha256.slice(0, 20)}...
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {inspectReport.collections.map((c) => (
                <div
                  key={c.key}
                  className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-white">{c.label}</p>
                    <p className="text-[10px] text-slate-500 font-mono">{c.key}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-400 font-bold">{c.records}</p>
                    <p className={`text-[10px] ${c.checksumValid ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {c.checksumValid ? 'SHA OK' : 'Mismatch'}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {inspectReport.hasBrowserState && (
              <div className="p-3 rounded-2xl bg-sky-950/30 border border-sky-500/30 space-y-1.5">
                <p className="font-bold text-sky-300">Included Browser Feature Keys ({inspectReport.browserStateKeys.length}):</p>
                <p className="font-mono text-[10px] text-slate-300 break-words">
                  {inspectReport.browserStateKeys.join(', ')}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const fn = inspectReport.filename;
                  setInspectReport(null);
                  openServerRestore(fn);
                }}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer"
              >
                Restore From This Archive
              </button>
              <button
                type="button"
                onClick={() => setInspectReport(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selective Restore Modal */}
      {restoreTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 text-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="text-base font-black text-white">Restore Backup Snapshot</h4>
                <p className="font-mono text-[11px] text-amber-300 mt-0.5">
                  Source ({restoreTarget.source}): {restoreTarget.filename}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRestoreTarget(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-200">
              Safety guarantee: Server automatically takes a fresh <strong>pre-restore-safety</strong> backup before modifying any record.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-3 rounded-xl border cursor-pointer ${
                  restoreMode === 'replace'
                    ? 'bg-amber-500/10 border-amber-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  <input
                    type="radio"
                    name="restoreMode"
                    checked={restoreMode === 'replace'}
                    onChange={() => setRestoreMode('replace')}
                  />
                  <span>Replace Selected</span>
                </div>
                <p className="text-[10px] mt-1">Exact rollback to snapshot state for ticked modules</p>
              </label>

              <label
                className={`p-3 rounded-xl border cursor-pointer ${
                  restoreMode === 'merge'
                    ? 'bg-sky-500/10 border-sky-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  <input
                    type="radio"
                    name="restoreMode"
                    checked={restoreMode === 'merge'}
                    onChange={() => setRestoreMode('merge')}
                  />
                  <span>Smart Merge (Upsert)</span>
                </div>
                <p className="text-[10px] mt-1">Merges backup records while keeping newer entries safe</p>
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-bold text-white">Select Modules to Restore ({restoreCols.length}/{restoreTarget.availableCollections.length})</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRestoreCols(restoreTarget.availableCollections)}
                    className="text-sky-400 hover:underline cursor-pointer"
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setRestoreCols([])}
                    className="text-slate-400 hover:underline cursor-pointer"
                  >
                    None
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {restoreTarget.availableCollections.map((key) => {
                  const meta = collectionsMeta.find((m) => m.key === key);
                  const checked = restoreCols.includes(key);
                  return (
                    <label
                      key={key}
                      className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setRestoreCols((prev) =>
                            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
                          )
                        }
                        className="accent-amber-500"
                      />
                      <span className="text-slate-200 font-semibold truncate">{meta?.label || key}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {restoreTarget.hasBrowserState && (
              <label className="flex items-center justify-between p-3 rounded-xl bg-sky-950/30 border border-sky-500/30 cursor-pointer">
                <span className="font-bold text-sky-200">
                  Also restore saved browser features (Theme, Google IDs, Wallet, App License, Custom Plan Draft)
                </span>
                <input
                  type="checkbox"
                  checked={restoreBrowser}
                  onChange={(e) => setRestoreBrowser(e.target.checked)}
                  className="w-4 h-4 accent-sky-400"
                />
              </label>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRestoreTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isRestoring || (restoreCols.length === 0 && !restoreBrowser)}
                onClick={executeRestore}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black cursor-pointer"
              >
                {isRestoring ? 'Restoring...' : `Confirm Restore (${restoreMode})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
