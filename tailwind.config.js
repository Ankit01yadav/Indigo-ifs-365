/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        indigo: {
          primary: '#000099',
          secondary: '#1e40af',
          light: '#3b82f6',
          50: '#f0f9ff',
          100: '#e0f2fe',
        },
        background: '#f8fafc',
        surface: {
          primary: 'rgba(255, 255, 255, 0.95)',
          secondary: 'rgba(249, 250, 251, 0.8)',
          overlay: 'rgba(0, 0, 0, 0.5)',
        }
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.5s ease-out both',
        'fade-in-up-delay': 'fadeInUp 0.5s ease-out both',
        'slide-in-left': 'slideInLeft 0.5s ease-out',
        'scale-hover': 'scaleHover 0.3s ease-out',
        'pulse-slow': 'pulse 2s infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': {
            opacity: '0',
            transform: 'translateY(10px)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)'
          }
        },
        slideInLeft: {
          '0%': {
            opacity: '0',
            transform: 'translateX(-100%)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateX(0)'
          }
        },
        scaleHover: {
          '0%': {
            transform: 'scale(1)'
          },
          '100%': {
            transform: 'scale(1.05)'
          }
        }
      },
      backdropBlur: {
        'xl': '24px',
      },
      boxShadow: {
        'indigo': '0 10px 25px -3px rgba(0, 0, 153, 0.1), 0 4px 6px -2px rgba(0, 0, 153, 0.05)',
        'indigo-lg': '0 20px 40px -12px rgba(0, 0, 153, 0.15)',
      },
      fontFamily:{
        sans: ['BauhausStd-Medium'],
        inter: ['Inter','sans-serif'],
        bauhaus: ['BauhausStd-Medium'],
      }
    },
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        // IndiGo branding utilities
        '.bg-indigo-gradient': {
          background: 'linear-gradient(to right, #000099, #1e40af)',
        },
        '.bg-indigo-gradient-hover': {
          background: 'linear-gradient(to right, #1e40af, #3b82f6)',
        },
        
        // Glass morphism utilities
        '.glass': {
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        },
        '.glass-dark': {
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(24px)',
        },
        '.glass-blue': {
          backgroundColor: 'rgba(0, 0, 153, 0.1)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(0, 0, 153, 0.2)',
        },
        
        // Button utilities - REMOVED nested hover states
        '.btn-indigo': {
          backgroundColor: '#000099',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '12px',
          fontWeight: '500',
          fontSize: '14px',
          transition: 'all 0.3s ease',
        },
        '.btn-indigo-outline': {
          backgroundColor: 'transparent',
          color: '#000099',
          border: '2px solid #000099',
          padding: '8px 16px',
          borderRadius: '12px',
          fontWeight: '500',
          fontSize: '14px',
          transition: 'all 0.3s ease',
        },
        '.btn-sidebar': {
          width: '100%',
          textAlign: 'left',
          padding: '12px 16px',
          borderRadius: '12px',
          fontWeight: '500',
          fontSize: '14px',
          transition: 'all 0.3s ease',
          transform: 'scale(1)',
        },
        '.btn-sidebar-active': {
          width: '100%',
          textAlign: 'left',
          padding: '12px 16px',
          borderRadius: '12px',
          fontWeight: '500',
          fontSize: '14px',
          background: 'linear-gradient(to right, #000099, #1e40af)',
          color: 'white',
          boxShadow: '0 4px 12px rgba(0, 0, 153, 0.3)',
        },
        
        // Navigation utilities
        '.nav-container': {
          background: 'linear-gradient(to right, #000099, #1e40af)',
          boxShadow: '0 4px 20px rgba(0, 0, 153, 0.15)',
          borderBottom: '1px solid rgba(30, 64, 175, 0.5)',
          position: 'sticky',
          top: '0',
          zIndex: '50',
        },
        '.nav-item': {
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px 12px',
          borderRadius: '12px',
          transition: 'all 0.3s ease',
        },
        
        // Sidebar utilities
        '.sidebar-container': {
          position: 'fixed',
          top: '64px',
          left: '0',
          height: 'calc(100vh - 64px)',
          width: '256px',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(24px)',
          zIndex: '50',
          borderRight: '1px solid rgba(229, 231, 235, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'transform 0.5s ease-out',
        },
        '.sidebar-open': {
          transform: 'translateX(0)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        },
        '.sidebar-closed': {
          transform: 'translateX(-100%)',
        },
        
        // Avatar utilities
        '.avatar-indigo': {
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          background: 'linear-gradient(to right, #000099, #1e40af)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '2px solid rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(8px)',
          transition: 'all 0.3s ease',
        },
        '.avatar-lg': {
          width: '40px',
          height: '40px',
          borderRadius: '12px',
        },
        
        // Card utilities
        '.card-glass': {
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(229, 231, 235, 0.5)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        },
        
        // Status indicators
        '.status-online': {
          position: 'absolute',
          bottom: '-2px',
          right: '-2px',
          width: '12px',
          height: '12px',
          backgroundColor: '#10b981',
          borderRadius: '50%',
          border: '2px solid white',
          animation: 'pulse 2s infinite',
        },
        
        // Overlay utilities
        '.overlay-dark': {
          position: 'fixed',
          inset: '0',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: '40',
          transition: 'opacity 0.3s ease',
        },
        
        // Dropdown utilities
        '.dropdown-glass': {
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(229, 231, 235, 0.5)',
          borderRadius: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          zIndex: '50',
          overflow: 'hidden',
        }
      }
      
      addUtilities(newUtilities, ['hover', 'focus', 'active'])
    }
  ],
}; // ✅ Added semicolon here
