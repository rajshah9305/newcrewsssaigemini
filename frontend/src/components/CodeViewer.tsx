import React from 'react';
import { SessionState } from '../types';

interface CodeViewerProps {
  files: SessionState['codeFiles'];
  sessionId?: string;
}

const CodeViewer: React.FC<CodeViewerProps> = ({ files, sessionId }) => {
  if (Object.keys(files).length === 0) {
    return (
      <div className="text-center py-12 animate-fade-in">
        <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-neutral-500 dark:text-neutral-400 font-medium">No code generated yet</p>
        <p className="text-sm text-neutral-400 dark:text-neutral-500 mt-1">Submit your requirements to start generating code</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">
          Generated Files
        </h3>
        <div className="flex items-center space-x-2 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 rounded-full">
          <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-semibold text-primary-700 dark:text-primary-300">
            {Object.keys(files).length} files
          </span>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin">
        {Object.entries(files).map(([filename, content], index) => (
          <div key={filename} className="group animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="bg-neutral-50 dark:bg-neutral-700/50 rounded-xl border border-neutral-200 dark:border-neutral-600 overflow-hidden hover:border-neutral-300 dark:hover:border-neutral-500 transition-all duration-200">
              <details className="cursor-pointer">
                <summary className="flex items-center justify-between p-4 font-semibold text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-600 hover:bg-neutral-200 dark:hover:bg-neutral-500 transition-colors duration-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-neutral-300 dark:bg-neutral-500 rounded-md flex items-center justify-center">
                      <svg className="w-3 h-3 text-neutral-600 dark:text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <span className="text-sm font-mono">{filename}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                      {content.length > 1000 ? `${(content.length / 1000).toFixed(1)}k` : content.length} chars
                    </span>
                    <svg className="w-4 h-4 text-neutral-400 group-open:rotate-180 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </summary>
                <div className="border-t border-neutral-200 dark:border-neutral-600">
                  <pre className="p-4 text-sm overflow-x-auto bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100">
                    <code className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{content}</code>
                  </pre>
                </div>
              </details>
            </div>
          </div>
        ))}
      </div>

      {sessionId && (
        <div className="mt-6 p-4 bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-xl animate-fade-in">
          <div className="flex items-center space-x-3">
            <div className="w-5 h-5 bg-success-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-success-800 dark:text-success-200">
              Code generation complete! Preview will load automatically.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeViewer;
