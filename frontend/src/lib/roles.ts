import type { CSSProperties } from 'react';
import type { Role } from '@/types';

/**
 * super_admin sits above admin and is treated as "admin-equivalent" for every
 * admin-only UI gate in the app; use this instead of `role === 'admin'`
 * wherever an admin-only section/action is being shown.
 */
export function isAdminRole(role?: Role | null): boolean {
  return role === 'admin' || role === 'super_admin';
}

export function isSuperAdmin(role?: Role | null): boolean {
  return role === 'super_admin';
}

/**
 * Per-role palette: this becomes the interface's whole primary/surface theme
 * for the session (page background, sidebar, primary buttons, active states),
 * not just a small accent. editor and bodeguero share one tier since they
 * carry near-identical permission defaults. Status colors (green/red/amber
 * for approved/denied/pending) are untouched by this and stay fixed.
 *
 * "primary" is the full 50-900 scale, as "R G B" triplets for Tailwind's
 * rgb(var(...) with alpha-value) pattern, that every existing primary-colored
 * utility class already resolves through, see tailwind.config.ts. "surface"
 * re-themes the page and sidebar backgrounds the same way. The Tailwind
 * utility classes below (borderClass, avatarClass, badgeClass) cover the
 * handful of spots that reference a fixed hue directly rather than the
 * primary scale.
 */
export interface RoleAccent {
  hex500: string;
  hex600: string;
  hex700: string;
  primary: Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900, string>;
  surface: {
    page: string;
    sidebar: string;
    sidebarHover: string;
    sidebarActive: string;
    sidebarBorder: string;
  };
  borderClass: string;
  avatarClass: string;
  badgeClass: string;
}

export const ROLE_ACCENT: Record<Role, RoleAccent> = {
  // Black/greyscale — highest tier, deliberately distinct from every other
  // role's hue (none of which are neutral) so super_admin reads as "above"
  // the color hierarchy rather than just another color in it.
  super_admin: {
    hex500: '#525252',
    hex600: '#404040',
    hex700: '#262626',
    primary: {
      50: '250 250 250',
      100: '245 245 245',
      200: '229 229 229',
      300: '212 212 212',
      400: '163 163 163',
      500: '115 115 115',
      600: '82 82 82',
      700: '64 64 64',
      800: '38 38 38',
      900: '23 23 23',
    },
    surface: {
      page: '232 232 234',
      sidebar: '26 26 26',
      sidebarHover: '38 38 38',
      sidebarActive: '51 51 51',
      sidebarBorder: '38 38 38',
    },
    borderClass: 'border-t-neutral-800',
    avatarClass: 'bg-neutral-900 text-white',
    badgeClass: 'bg-neutral-900 text-white',
  },
  // Blue — the original brand primary, unchanged.
  admin: {
    hex500: '#3b82f6',
    hex600: '#2563eb',
    hex700: '#1d4ed8',
    primary: {
      50: '239 246 255',
      100: '219 234 254',
      200: '191 219 254',
      300: '147 197 253',
      400: '96 165 250',
      500: '59 130 246',
      600: '37 99 235',
      700: '29 78 216',
      800: '30 64 175',
      900: '30 58 138',
    },
    surface: {
      page: '219 231 251',
      sidebar: '17 26 48',
      sidebarHover: '28 41 66',
      sidebarActive: '34 51 90',
      sidebarBorder: '31 43 71',
    },
    borderClass: 'border-t-primary-500',
    avatarClass: 'bg-primary-600 text-white',
    badgeClass: 'bg-primary-100 text-primary-700',
  },
  // Teal — intermediate tier, shared with bodeguero.
  editor: {
    hex500: '#14b8a6',
    hex600: '#0d9488',
    hex700: '#0f766e',
    primary: {
      50: '240 253 250',
      100: '204 251 241',
      200: '153 246 228',
      300: '94 234 212',
      400: '45 212 191',
      500: '20 184 166',
      600: '13 148 136',
      700: '15 118 110',
      800: '17 94 89',
      900: '19 78 74',
    },
    surface: {
      page: '210 245 238',
      sidebar: '13 33 31',
      sidebarHover: '18 51 48',
      sidebarActive: '23 64 60',
      sidebarBorder: '18 51 48',
    },
    borderClass: 'border-t-teal-500',
    avatarClass: 'bg-teal-600 text-white',
    badgeClass: 'bg-teal-100 text-teal-700',
  },
  bodeguero: {
    hex500: '#14b8a6',
    hex600: '#0d9488',
    hex700: '#0f766e',
    primary: {
      50: '240 253 250',
      100: '204 251 241',
      200: '153 246 228',
      300: '94 234 212',
      400: '45 212 191',
      500: '20 184 166',
      600: '13 148 136',
      700: '15 118 110',
      800: '17 94 89',
      900: '19 78 74',
    },
    surface: {
      page: '210 245 238',
      sidebar: '13 33 31',
      sidebarHover: '18 51 48',
      sidebarActive: '23 64 60',
      sidebarBorder: '18 51 48',
    },
    borderClass: 'border-t-teal-500',
    avatarClass: 'bg-teal-600 text-white',
    badgeClass: 'bg-teal-100 text-teal-700',
  },
  // Slate — most neutral tier.
  viewer: {
    hex500: '#94a3b8',
    hex600: '#64748b',
    hex700: '#475569',
    primary: {
      50: '248 250 252',
      100: '241 245 249',
      200: '226 232 240',
      300: '203 213 225',
      400: '148 163 184',
      500: '100 116 139',
      600: '71 85 105',
      700: '51 65 85',
      800: '30 41 59',
      900: '15 23 42',
    },
    surface: {
      page: '226 231 238',
      sidebar: '28 37 48',
      sidebarHover: '41 50 61',
      sidebarActive: '51 61 73',
      sidebarBorder: '41 50 61',
    },
    borderClass: 'border-t-slate-400',
    avatarClass: 'bg-slate-500 text-white',
    badgeClass: 'bg-slate-200 text-slate-700',
  },
};

export function roleAccent(role?: Role | null): RoleAccent {
  return ROLE_ACCENT[role ?? 'viewer'];
}

export function roleAccentCssVars(role?: Role | null): CSSProperties {
  const accent = roleAccent(role);

  return {
    '--accent-500': accent.hex500,
    '--accent-600': accent.hex600,
    '--accent-700': accent.hex700,
    '--color-primary-50': accent.primary[50],
    '--color-primary-100': accent.primary[100],
    '--color-primary-200': accent.primary[200],
    '--color-primary-300': accent.primary[300],
    '--color-primary-400': accent.primary[400],
    '--color-primary-500': accent.primary[500],
    '--color-primary-600': accent.primary[600],
    '--color-primary-700': accent.primary[700],
    '--color-primary-800': accent.primary[800],
    '--color-primary-900': accent.primary[900],
    '--color-surface-page': accent.surface.page,
    '--color-surface-sidebar': accent.surface.sidebar,
    '--color-surface-sidebar-hover': accent.surface.sidebarHover,
    '--color-surface-sidebar-active': accent.surface.sidebarActive,
    '--color-surface-sidebar-border': accent.surface.sidebarBorder,
  } as CSSProperties;
}
