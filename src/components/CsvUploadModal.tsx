import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import { CsvUploadMetadata } from '../types/advertising';
import { SAMPLE_CSV_TEMPLATE } from '../data/sampleAdvertisingData';
import { inspectCsvFile } from '../services/advertisingAnalytics';

interface CsvUploadModalProps {
  open: boolean;
  onClose: () => void;
  onUploadStaged: (metadata: CsvUploadMetadata) => void;
  existingStaged: CsvUploadMetadata | null;
}

type UploadPhase = 'idle' | 'uploading' | 'success' | 'error';

const EXPECTED_COLUMNS = [
  'Customer Search Term',
  'Campaign Name',
  'Ad Group Name',
  'Match Type',
  'Impressions',
  'Clicks',
  'Spend',
  '7 Day Total Sales',
  '7 Day Total Orders (#)',
];

export const CsvUploadModal: React.FC<CsvUploadModalProps> = ({
  open,
  onClose,
  onUploadStaged,
  existingStaged,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [phase, setPhase] = useState<UploadPhase>(existingStaged ? 'success' : 'idle');
  const [progress, setProgress] = useState<number>(existingStaged ? 100 : 0);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [stagedResult, setStagedResult] = useState<CsvUploadMetadata | null>(existingStaged);

  if (!open) return null;

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const processSelectedFile = async (file: File) => {
    setErrorMessage('');
    setPhase('uploading');
    setProgress(25);

    try {
      // Inspect CSV file structure locally
      const metadata = await inspectCsvFile(file);
      setProgress(70);

      // Brief deterministic visual progress transition before staging confirmation
      await new Promise((resolve) => setTimeout(resolve, 350));
      setProgress(100);
      setStagedResult(metadata);
      setPhase('success');
      onUploadStaged(metadata);
    } catch (err) {
      setPhase('error');
      setProgress(0);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to validate the selected CSV file.'
      );
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handleDownloadSampleTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'amazon_in_search_term_report_sample.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setPhase('idle');
    setProgress(0);
    setErrorMessage('');
    setStagedResult(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-upload-title"
    >
      <div className="w-full max-w-xl bg-[#111827] border border-slate-800 rounded-lg overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-800">
          <div>
            <h2
              id="csv-upload-title"
              className="font-display text-base font-semibold text-slate-50"
            >
              Upload Sponsored Products Search Term Report
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Export from Amazon.in Campaign Manager → Measurement &amp; Reporting → Sponsored Ads Reports
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            aria-label="Close upload modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Drag and drop zone */}
          {(phase === 'idle' || phase === 'error') && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-lg border border-dashed p-7 text-center transition-colors ${
                isDragging
                  ? 'border-blue-400 bg-blue-500/10'
                  : 'border-slate-700 bg-[#0B0F17] hover:border-slate-600'
              }`}
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-slate-800/80 border border-slate-700 text-blue-400">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </div>

              <p className="mt-3 text-sm font-medium text-slate-100">
                Drag and drop your Amazon Ads CSV report here
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Supports UTF-8 CSV files up to 15 MB
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
                >
                  Browse files
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSampleTemplate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-700 bg-slate-800/60 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Download sample CSV</span>
                </button>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Choose CSV file"
              />
            </div>
          )}

          {/* Uploading progress state */}
          {phase === 'uploading' && (
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  Validating CSV structure and column headers...
                </span>
                <span className="font-mono-tabular text-blue-400">{progress}%</span>
              </div>
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Error state */}
          {phase === 'error' && errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 flex items-start gap-3"
            >
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-medium text-red-300">Report upload could not be validated</p>
                <p className="mt-1 text-red-200/80 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Success state — completely transparent about demo dataset */}
          {phase === 'success' && stagedResult && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium text-emerald-200">
                      CSV file validated and staged
                    </p>
                    <p className="mt-1 text-xs text-slate-300 font-mono-tabular">
                      {stagedResult.fileName} · {formatBytes(stagedResult.fileSizeBytes)} ·{' '}
                      {stagedResult.rowCountEstimate} rows detected
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-medium text-slate-300 hover:text-white underline underline-offset-2 shrink-0"
                >
                  Upload another
                </button>
              </div>

              <div className="pt-2 border-t border-emerald-500/20 text-xs text-slate-300 leading-relaxed">
                <p>
                  Detected columns:{' '}
                  <span className="text-slate-100">
                    {stagedResult.detectedHeaders.slice(0, 6).join(', ')}
                    {stagedResult.detectedHeaders.length > 6
                      ? ` (+${stagedResult.detectedHeaders.length - 6} more)`
                      : ''}
                  </span>
                </p>
                <p className="mt-2 text-slate-400">
                  Note: Full CSV ingestion and automated AI report analysis are scheduled for the next iteration. Dashboard metrics continue to display the labeled demonstration dataset.
                </p>
              </div>
            </div>
          )}

          {/* Supported CSV format specification */}
          <div className="rounded-lg border border-slate-800/80 bg-[#0E131D] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
              <FileSpreadsheet className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>Supported format: Amazon Sponsored Products Search Term Report (.csv)</span>
            </div>
            <p className="mt-2 text-[11px] text-slate-400 leading-relaxed">
              Expected columns: {EXPECTED_COLUMNS.join(' · ')}
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#0E131D] border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
          >
            {phase === 'success' ? 'Done' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
