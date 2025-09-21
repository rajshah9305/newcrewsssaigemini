import React, { useState, useEffect } from 'react';

interface AppPreviewProps {
  sessionId?: string;
}

const AppPreview: React.FC<AppPreviewProps> = ({ sessionId }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionId) {
      // Assume generated app serves preview.html or index.html
      const possibleUrls = [
        `http://localhost:8000/generated_apps/${sessionId}/preview.html`,
        `http://localhost:8000/generated_apps/${sessionId}/index.html`
      ];

      const checkUrl = async (url: string): Promise<boolean> => {
        try {
          const response = await fetch(url, { method: 'HEAD' });
          return response.ok;
        } catch {
          return false;
        }
      };

      const findValidUrl = async () => {
        for (const url of possibleUrls) {
          if (await checkUrl(url)) {
            setPreviewUrl(url);
            setLoading(false);
            setError(null);
            return;
          }
        }
        setError('Preview not ready or failed to generate. Check console for details.');
        setLoading(false);
      };

      findValidUrl();
    }
  }, [sessionId]);

  if (!sessionId) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <div className="w-20 h-20 bg-neutral-100 dark:bg-neutral-700 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-2">Live Preview</h3>
        <p className="text-neutral-500 dark:text-neutral-400">Your generated app will appear here once the AI agents complete their work</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-16 animate-fade-in">
        <div className="relative mb-6">
          <div className="w-16 h-16 border-4 border-primary-200 dark:border-primary-800 border-t-primary-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-success-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
        </div>
        <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-2">Loading Preview</h3>
        <p className="text-neutral-500 dark:text-neutral-400 text-center">
          Preparing your app preview...
          <br />
          <span className="text-sm">This may take a few moments</span>
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <div className="w-20 h-20 bg-error-100 dark:bg-error-900/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-error-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-2">Preview Unavailable</h3>
        <p className="text-error-600 dark:text-error-400 mb-6">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="group px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold transition-all duration-200 focus-ring shadow-soft hover:shadow-elevated transform hover:scale-105 flex items-center space-x-2 mx-auto"
        >
          <svg className="w-4 h-4 group-hover:rotate-12 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Retry Loading</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="w-full h-96 border border-neutral-200 dark:border-neutral-700 rounded-2xl overflow-hidden shadow-elevated bg-white dark:bg-neutral-800">
        {previewUrl ? (
          <iframe
            src={previewUrl}
            className="w-full h-full rounded-2xl"
            title="Generated App Preview"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        ) : null}
      </div>

      <div className="flex items-center justify-center space-x-4 text-sm text-neutral-500 dark:text-neutral-400">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
          <span>Live Preview Active</span>
        </div>
        <div className="w-1 h-1 bg-neutral-300 dark:bg-neutral-600 rounded-full"></div>
        <span>Sandboxed Environment</span>
      </div>
    </div>
  );
};

export default AppPreview;
