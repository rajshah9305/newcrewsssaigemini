import React from 'react';

interface HeroSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  showAnimation?: boolean;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  title = "AI Code Generator",
  subtitle = "Multi-Agent Full-Stack Development Platform",
  description = "Transform your ideas into production-ready applications with our advanced AI agents. From concept to deployment in minutes.",
  showAnimation = true
}) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-secondary-800 to-primary-800 text-white">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* Floating Elements */}
      {showAnimation && (
        <>
          <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full animate-float" />
          <div className="absolute top-40 right-20 w-16 h-16 bg-primary-300/20 rounded-full animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-secondary-300/20 rounded-full animate-float" style={{ animationDelay: '4s' }} />
        </>
      )}

      <div className="relative max-w-7xl mx-auto px-4 py-12 sm:py-16 md:py-20 lg:py-24">
        <div className="text-center">
          {/* Main Title */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight mb-3 sm:mb-4 animate-fade-in">
              <span className="block text-balance">{title}</span>
            </h1>
            <div className="w-16 sm:w-20 md:w-24 h-1 bg-gradient-to-r from-primary-300 to-secondary-300 mx-auto rounded-full animate-scale-in" style={{ animationDelay: '0.3s' }} />
          </div>

          {/* Subtitle */}
          <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold text-primary-100 mb-4 sm:mb-6 animate-slide-up px-4 sm:px-0" style={{ animationDelay: '0.5s' }}>
            {subtitle}
          </h2>

          {/* Description */}
          <p className="text-base sm:text-lg md:text-xl text-primary-100 max-w-3xl mx-auto leading-relaxed animate-slide-up px-4 sm:px-0" style={{ animationDelay: '0.7s' }}>
            {description}
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mt-6 sm:mt-8 animate-slide-up px-4 sm:px-0" style={{ animationDelay: '0.9s' }}>
            <div className="px-3 sm:px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-xs sm:text-sm font-medium border border-white/20 hover:bg-white/20 transition-all duration-300 cursor-default transform hover:scale-105">
              ⚡ Instant Generation
            </div>
            <div className="px-3 sm:px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-xs sm:text-sm font-medium border border-white/20 hover:bg-white/20 transition-all duration-300 cursor-default transform hover:scale-105">
              🤖 Multi-Agent AI
            </div>
            <div className="px-3 sm:px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-xs sm:text-sm font-medium border border-white/20 hover:bg-white/20 transition-all duration-300 cursor-default transform hover:scale-105">
              🚀 Full-Stack Ready
            </div>
            <div className="px-3 sm:px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-xs sm:text-sm font-medium border border-white/20 hover:bg-white/20 transition-all duration-300 cursor-default transform hover:scale-105">
              🌙 Dark Mode
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-8 sm:mt-12 animate-slide-up" style={{ animationDelay: '1.1s' }}>
            <div className="inline-flex items-center gap-3 sm:gap-4 px-6 sm:px-8 py-3 sm:py-4 bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300 group cursor-pointer mx-auto max-w-xs sm:max-w-none">
              <div className="w-2 h-2 bg-primary-300 rounded-full animate-pulse" />
              <span className="text-primary-100 font-medium text-sm sm:text-base">Ready to build something amazing?</span>
              <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-primary-300 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform duration-300">
                <div className="w-0 h-0 border-l-3 sm:border-l-4 border-l-primary-300 border-y-1 sm:border-y-2 border-y-transparent ml-1" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-20">
          <path d="M0,64 C360,96 720,32 1440,64 L1440,120 L0,120 Z" fill="white" />
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;