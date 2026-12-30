module.exports = {
  content: ['./index.html', './tools/**/*.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#0B0D10',
        charcoal: '#14171D',
        surface: '#1C2028',
        gold: {
          light: '#F3E5AB',
          DEFAULT: '#D4AF37',
          dark: '#AA802A',
          muted: '#8A6D29',
        },
      },
    },
  },
};
