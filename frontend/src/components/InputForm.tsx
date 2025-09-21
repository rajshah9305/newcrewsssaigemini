import React, { forwardRef, useImperativeHandle, useState } from 'react';

interface InputFormProps {
  onSubmit: (requirements: string) => void;
  disabled: boolean;
}

export interface InputFormRef {
  focus: () => void;
}

const InputForm = forwardRef<InputFormRef, InputFormProps>(({ onSubmit, disabled }, ref) => {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    focus: () => {
      textareaRef.current?.focus();
    }
  }));

  const [language, setLanguage] = useState('python');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const description = formData.get('description') as string;
    const analysis = formData.get('analysis') as string;
    const engineerNotes = formData.get('engineer') as string;
    const reqs = `Agent Workflow Language: ${language.toUpperCase()}\nApp Description: ${description}\nRequirements Analysis: ${analysis}\nImplementation Engineer: ${engineerNotes}`;
    if (description.trim()) {
      onSubmit(reqs);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="description" className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300">
          Describe your app in natural language:
        </label>
        <div className="relative">
          <textarea
            id="description"
            name="description"
            rows={4}
            ref={textareaRef}
            disabled={disabled}
            className="w-full p-4 border border-neutral-300 dark:border-neutral-600 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-700 dark:text-white resize-none transition-all duration-200 hover:border-neutral-400 dark:hover:border-neutral-500 focus:shadow-elevated"
            placeholder="E.g., Build a todo app with user authentication, real-time updates, and dark mode support."
            required
          />
          <div className="absolute bottom-3 right-3 text-xs text-neutral-400">
            {textareaRef.current?.value.length || 0} characters
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="language" className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300">
          Agent Workflow Language
        </label>
        <div className="relative">
          <select
            id="language"
            name="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={disabled}
            className="w-full p-4 border border-neutral-300 dark:border-neutral-600 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-700 dark:text-white transition-all duration-200 hover:border-neutral-400 dark:hover:border-neutral-500 focus:shadow-elevated appearance-none cursor-pointer"
          >
            <option value="python">🐍 Python</option>
            <option value="javascript">⚡ JavaScript / TypeScript</option>
            <option value="java">☕ Java</option>
            <option value="go">🐹 Go</option>
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="analysis" className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300">
          Requirements Analysis
        </label>
        <textarea
          id="analysis"
          name="analysis"
          rows={3}
          disabled={disabled}
          className="w-full p-4 border border-neutral-300 dark:border-neutral-600 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-700 dark:text-white resize-none transition-all duration-200 hover:border-neutral-400 dark:hover:border-neutral-500 focus:shadow-elevated"
          placeholder="Optional: Additional details on requirements, user stories, or specific features..."
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="engineer" className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300">
          Implementation Notes
        </label>
        <textarea
          id="engineer"
          name="engineer"
          rows={3}
          disabled={disabled}
          className="w-full p-4 border border-neutral-300 dark:border-neutral-600 rounded-xl shadow-soft focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-700 dark:text-white resize-none transition-all duration-200 hover:border-neutral-400 dark:hover:border-neutral-500 focus:shadow-elevated"
          placeholder="Optional: Specific implementation requirements, tech stack preferences, or architectural notes..."
        />
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="group w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white py-4 px-6 rounded-xl font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-elevated hover:shadow-floating transform hover:scale-[1.02] disabled:transform-none flex items-center justify-center space-x-3"
      >
        <span>Generate Code</span>
        <div className="relative">
          <svg className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          {!disabled && (
            <div className="absolute -inset-1 bg-white/20 rounded-full animate-ping" />
          )}
        </div>
      </button>
    </form>
  );
});

InputForm.displayName = 'InputForm';

export default InputForm;
