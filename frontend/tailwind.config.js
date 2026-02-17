import plugin from 'tailwindcss/plugin'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          50: '#3a3a3a',
          100: '#2d2d2d',
          200: '#1f1f1f',
          300: '#1a1a1a',
          400: '#141414',
          500: '#0f0f0f',
          600: '#0a0a0a'
        },
        gradient: {
          start: '#0f0f0f',
          mid: '#1a1a2e',
          end: '#16213e'
        }
      },
      backgroundImage: {
        'dark-gradient': 'linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 50%, #16213e 100%)',
        'dark-gradient-alt': 'linear-gradient(180deg, #1a1a2e 0%, #0f0f0f 100%)',
        'neon-glow': 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)'
      },
      boxShadow: {
        'neon-blue': '0 0 20px rgba(59, 130, 246, 0.5)',
        'neon-purple': '0 0 20px rgba(168, 85, 247, 0.5)',
        'glow-sm': '0 0 10px rgba(59, 130, 246, 0.3)'
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite'
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(59, 130, 246, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.6)' }
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' }
        }
      },
      perspective: {
        '1000': '1000px'
      }
    }
  },
  plugins: [
    plugin(function ({ addUtilities }) {
      addUtilities({
        '.preserve-3d': {
          transformStyle: 'preserve-3d'
        },
        '.perspective': {
          perspective: '1000px'
        }
      })
    })
  ]
}
