// Used only to rebuild tailwind.css after adding or changing utility classes:
//   npx tailwindcss@3.4.17 -o tailwind.css --minify
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './script.js', './subpage.js', './now/*.html', './projects/*/*.html'],
  theme: {
    extend: {
      fontFamily: {
        sans:  ['"DM Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
        mono:  ['"JetBrains Mono"', '"SF Mono"', '"Fira Code"', '"Cascadia Code"', 'monospace'],
      },
      colors: {
        'teal-action':  'var(--color-teal)',
        'teal-deep':    'var(--color-teal-deep)',
        'amber-action': 'var(--color-amber)',
      },
    },
  },
};
