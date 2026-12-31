const v = (n) => `rgb(var(--${n}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: { extend: {
    colors: { bg: v('bg'), card: v('card'), fg: v('fg'), muted: v('muted'), line: v('line'), field: v('field'), primary: v('primary'), onprimary: v('onprimary'), brand: v('brand') },
    fontFamily: {
      sans: ['"Thmanyah Sans"', '"IBM Plex Sans"', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
      serif: ['"Thmanyah Serif"', 'Georgia', 'serif'],
      text: ['"Thmanyah Serif Text"', 'Georgia', 'serif'],
      mono: ['Menlo', 'ui-monospace', 'Consolas', 'monospace'],
    },
  } },
}
