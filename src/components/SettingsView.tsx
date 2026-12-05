import React, { useEffect, useState } from 'react';
import { Check, RotateCcw, Upload } from 'lucide-react';
import { CsvUploadMetadata, WorkspaceSettings } from '../types/advertising';
import { DEFAULT_WORKSPACE_SETTINGS } from '../data/sampleAdvertisingData';

interface SettingsViewProps {
  settings: WorkspaceSettings;
  onSaveSettings: (next: WorkspaceSettings) => void;
  onOpenUpload: () => void;
  stagedCsv: CsvUploadMetadata | null;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onOpenUpload,
  stagedCsv,
}) => {
  const [draft, setDraft] = useState<WorkspaceSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSaveSettings(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleResetDefaults = () => {
    setDraft(DEFAULT_WORKSPACE_SETTINGS);
    onSaveSettings(DEFAULT_WORKSPACE_SETTINGS);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-[#111827] border border-slate-800/90 rounded-lg divide-y divide-slate-800/80"
      >
        <div className="p-6">
          <h2 className="font-display text-base font-semibold text-slate-50">
            Seller Profile &amp; Marketplace
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Configure your store context and decision thresholds used by AdsSignal&apos;s recommendation engine.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="seller-name" className="block text-xs font-medium text-slate-300">
                Account Owner
              </label>
              <input
                id="seller-name"
                type="text"
                value={draft.sellerName}
                onChange={(e) => setDraft({ ...draft, sellerName: e.target.value })}
                className="mt-1.5 w-full rounded-md bg-[#0B0F17] border border-slate-800 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="store-name" className="block text-xs font-medium text-slate-300">
                Storefront Label
              </label>
              <input
                id="store-name"
                type="text"
                value={draft.storeName}
                onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
                className="mt-1.5 w-full rounded-md bg-[#0B0F17] border border-slate-800 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="marketplace" className="block text-xs font-medium text-slate-300">
                Marketplace &amp; Currency
              </label>
              <input
                id="marketplace"
                type="text"
                value={`${draft.marketplace} (INR ₹)`}
                disabled
                className="mt-1.5 w-full rounded-md bg-[#0B0F17]/60 border border-slate-800/70 px-3 py-2 text-xs text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="p-6">
          <h3 className="font-display text-sm font-semibold text-slate-100">
            Intelligence Thresholds
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            These thresholds control when search terms are flagged as investigation candidates.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="target-acos" className="block text-xs font-medium text-slate-300">
                Target ACoS (%)
              </label>
              <input
                id="target-acos"
                type="number"
                min={5}
                max={80}
                value={draft.targetAcos}
                onChange={(e) =>
                  setDraft({ ...draft, targetAcos: Math.max(5, Math.min(80, Number(e.target.value) || 28)) })
                }
                className="mt-1.5 w-full rounded-md bg-[#0B0F17] border border-slate-800 px-3 py-2 text-xs font-mono-tabular text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Growth benchmark ACoS
              </p>
            </div>

            <div>
              <label htmlFor="min-wasted-clicks" className="block text-xs font-medium text-slate-300">
                Wasted Click Floor
              </label>
              <input
                id="min-wasted-clicks"
                type="number"
                min={4}
                max={50}
                value={draft.minWastedClicks}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    minWastedClicks: Math.max(4, Math.min(50, Number(e.target.value) || 12)),
                  })
                }
                className="mt-1.5 w-full rounded-md bg-[#0B0F17] border border-slate-800 px-3 py-2 text-xs font-mono-tabular text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Min 0-order clicks to flag
              </p>
            </div>

            <div>
              <label htmlFor="min-wasted-spend" className="block text-xs font-medium text-slate-300">
                Wasted Spend Floor (₹)
              </label>
              <input
                id="min-wasted-spend"
                type="number"
                min={50}
                max={5000}
                step={50}
                value={draft.minWastedSpend}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    minWastedSpend: Math.max(50, Math.min(5000, Number(e.target.value) || 250)),
                  })
                }
                className="mt-1.5 w-full rounded-md bg-[#0B0F17] border border-slate-800 px-3 py-2 text-xs font-mono-tabular text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Min 0-order spend to flag
              </p>
            </div>

            <div>
              <label htmlFor="min-concern-clicks" className="block text-xs font-medium text-slate-300">
                Conversion Click Floor
              </label>
              <input
                id="min-concern-clicks"
                type="number"
                min={5}
                max={60}
                value={draft.minConcernClicks}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    minConcernClicks: Math.max(5, Math.min(60, Number(e.target.value) || 15)),
                  })
                }
                className="mt-1.5 w-full rounded-md bg-[#0B0F17] border border-slate-800 px-3 py-2 text-xs font-mono-tabular text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Min clicks for CVR alerts
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#0E131D] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset defaults</span>
          </button>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preferences updated</span>
              </span>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
            >
              Save preferences
            </button>
          </div>
        </div>
      </form>

      {/* Data Source & Scope Disclosure */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-100">
              Data Source &amp; Report Staging
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Currently displaying demonstration Amazon.in Sponsored Products data. No live Amazon Seller Central connection is active.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-slate-700 bg-slate-800/60 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Upload className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Stage CSV Report</span>
          </button>
        </div>

        {stagedCsv && (
          <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-300">
            Last staged file: <span className="font-mono-tabular text-slate-100">{stagedCsv.fileName}</span> ({stagedCsv.rowCountEstimate} rows · staged at {stagedCsv.stagedAt})
          </div>
        )}
      </div>
    </div>
  );
};
