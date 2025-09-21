import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'secondary' | 'success' | 'warning';
  text?: string;
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  variant = 'primary',
  text,
  className = ''
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const colorClasses = {
    primary: 'border-primary-500',
    secondary: 'border-secondary-500',
    success: 'border-success-500',
    warning: 'border-warning-500'
  };

  return (
    <div className={`flex flex-col items-center justify-center space-y-3 ${className}`}>
      <div className="relative">
        {/* Main spinner */}
        <div className={`${sizeClasses[size]} border-4 ${colorClasses[variant]} border-t-transparent rounded-full animate-spin`}></div>

        {/* Inner glow effect */}
        <div className={`absolute inset-0 ${sizeClasses[size]} border-2 border-transparent border-t-current rounded-full animate-spin opacity-30`} style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>

        {/* Outer pulse ring */}
        <div className={`absolute inset-0 ${sizeClasses[size]} border border-current rounded-full animate-ping opacity-20`}></div>
      </div>

      {text && (
        <p className={`${textSizeClasses[size]} font-medium text-neutral-600 dark:text-neutral-400 animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;