/**
 * Vercel-inspired Theme Configuration -> UPDATED: "Deep Navy" (Dark) & "Modern SaaS" (Light)
 * High-Performance POS Theme design system.
 */

export const FONTS = {
  sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: '"Geist Mono", "SF Mono", Monaco, Consolas, monospace'
};

export const getTheme = (isDarkMode) => ({
  // Background colors - Based on Tonal Architecture (Level 0 to Level 3)
  bg: {
    main: isDarkMode ? 'bg-[#0A0F1C]' : 'bg-[#f6f8fb]',
    card: isDarkMode ? 'bg-[#0F172A]' : 'bg-white',
    hover: isDarkMode ? 'hover:bg-[#162033]' : 'hover:bg-[#eef2f7]',
    active: isDarkMode ? 'bg-[#1b2a3d]' : 'bg-[#e2e8f0]',
    overlay: isDarkMode ? 'bg-[#0A0F1C]/90' : 'bg-[#0f172a]/60', // No blur for performance
    input: isDarkMode ? 'bg-[#0F172A]' : 'bg-white',
    subtle: isDarkMode ? 'bg-[#101826]' : 'bg-[#f1f5f9]',
    danger: isDarkMode ? 'bg-[#FF4D4F]/5' : 'bg-red-50',
  },

  // Border colors - Replaced with tonal shifts, minimized per "No-Line" Rule
  border: {
    default: isDarkMode ? 'border-[#1E293B]' : 'border-[#e2e8f0]',
    hover: isDarkMode ? 'hover:border-[#002366]/30' : 'hover:border-[#cbd5e1]',
    focus: isDarkMode ? 'focus:border-[#002366]' : 'focus:border-[#002366]',
    light: isDarkMode ? 'border-[#1E293B]/50' : 'border-[#edf2f7]',
  },

  // Text colors - High precision legibility
  text: {
  main: isDarkMode ? 'text-[#F8FAFC]' : 'text-[#0f172a]',
  secondary: isDarkMode ? 'text-[#94A3B8]' : 'text-[#475569]',
  muted: isDarkMode ? 'text-[#64748B]' : 'text-[#6b7280]',
  error: isDarkMode ? 'text-[#FF4D4F]' : 'text-red-600',
  warning: isDarkMode ? 'text-[#FF3B3B]' : 'text-orange-600',

  // ✅ FIXED
  primary: isDarkMode ? 'text-white' : 'text-[#0f172a]',

  inverse: isDarkMode ? 'text-[#0A0F1C]' : 'text-white',
},
  // Button styles - Tonal Architecture implementation
  button: {
    primary: isDarkMode 
      ? 'bg-[#002366] text-[#F8FAFC] rounded hover:bg-[#001a4d]' 
      : 'bg-[#002366] text-white rounded hover:bg-[#001a4d]',
    secondary: isDarkMode 
      ? 'bg-[#0F172A] text-[#F8FAFC] rounded hover:bg-[#162033]' 
      : 'bg-white border border-[#e2e8f0] text-[#0f172a] rounded hover:bg-[#f1f5f9]',
    ghost: isDarkMode 
      ? 'bg-transparent text-[#94A3B8] rounded hover:bg-[#162033] hover:text-[#F8FAFC]' 
      : 'bg-transparent text-[#475569] rounded hover:bg-[#f1f5f9] hover:text-[#0f172a]',
    danger: isDarkMode 
      ? 'bg-transparent text-[#FF4D4F] rounded hover:bg-[#FF4D4F]/10' 
      : 'bg-red-50 text-red-600 rounded hover:bg-red-100',
  },
});

export const COMMON_STYLES = {
  // Main container style
  container: (isDarkMode) => `
    min-h-screen flex flex-col
    ${isDarkMode ? 'bg-[#0A0F1C] text-[#F8FAFC]' : 'bg-[#f6f8fb] text-[#0f172a]'}
  `,

  // Card style - Using luminance stacking instead of borders/shadows
  card: (isDarkMode) => `
    rounded transition-none
    ${isDarkMode 
      ? 'bg-[#0F172A] border border-[#1E293B] shadow-none' 
      : 'bg-white border border-[#e2e8f0] shadow-sm'
    }
  `,

  // Input style - Ghost border fallback & Primary focus
  input: (isDarkMode) => `
    w-full px-3 py-2 rounded text-sm transition-none outline-none border
    ${isDarkMode 
      ? 'bg-[#0F172A] border-[#1E293B] text-[#F8FAFC] placeholder-[#64748B] focus:border-[#002366]' 
      : 'bg-white border-[#e2e8f0] text-[#0f172a] placeholder-[#94a3b8] focus:border-[#002366]'
    }
  `,

  // Select dropdown style - Added to fix the Uncaught TypeError
  select: (isDarkMode) => `
    w-full px-3 py-2 rounded text-sm transition-none outline-none border appearance-none cursor-pointer
    ${isDarkMode 
      ? 'bg-[#0F172A] border-[#1E293B] text-[#F8FAFC] focus:border-[#002366]' 
      : 'bg-white border-[#e2e8f0] text-[#0f172a] focus:border-[#002366]'
    }
  `,

  // Modal style - Minimal elevation via subtle outline
  modal: (isDarkMode) => `
    w-full max-w-lg rounded shadow-none overflow-hidden
    ${isDarkMode ? 'bg-[#0F172A] border border-[#1E293B]' : 'bg-white border border-[#e2e8f0] shadow-lg'}
  `,

  // Scrollbar style
  scrollbar: (isDarkMode) => `
    scrollbar-thin 
    ${isDarkMode 
      ? 'scrollbar-thumb-[#162033] scrollbar-track-transparent' 
      : 'scrollbar-thumb-[#cbd5e1] scrollbar-track-transparent'
    }
  `,

  // Table rows - Tonal shift for hover, no 1px lines
  tableRow: (isDarkMode) => `
    text-sm transition-none
    ${isDarkMode 
      ? 'bg-transparent border-b border-[#1E293B] hover:bg-[#162033]' 
      : 'border-b border-[#edf2f7] hover:bg-[#eef2f7]'
    }
  `,

  // Table headers
  tableHeader: (isDarkMode) => `
    text-sm font-bold uppercase tracking-[0.05em]
    ${isDarkMode 
      ? 'text-[#94A3B8] bg-[#101826] border-b border-[#1E293B]' 
      : 'bg-[#f1f5f9] border-b border-[#e2e8f0] text-[#475569]'
    }
  `,

  // Badge/Tag - Transaction chips
  badge: (isDarkMode) => `
    px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-[0.05em]
    ${isDarkMode 
      ? 'bg-[#101826] text-[#94A3B8] border border-[#1E293B]' 
      : 'bg-[#f1f5f9] text-[#475569] border border-[#e2e8f0]'
    }
  `,

  // Icon colors
  icon: (isDarkMode) => isDarkMode ? 'text-[#64748B]' : 'text-[#64748b]',
};

// Animation classes - Disabled for high-performance low-resource environments
export const ANIMATIONS = {
  fadeIn: 'transition-none',
  slideInFromLeft: 'transition-none',
  slideInFromRight: 'transition-none',
  slideInFromBottom: 'transition-none',
};