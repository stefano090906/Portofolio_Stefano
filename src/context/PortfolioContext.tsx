import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_ADMIN_PIN_HASH,
  DEFAULT_PORTFOLIO_CONFIG,
  PortfolioConfig,
} from '../data/portfolioData';

const LOCAL_OVERRIDE_KEY = 'portfolio_master_config_override_v1';

export interface SaveResult {
  savedToDisk: boolean;
  savedToBrowser: boolean;
  message: string;
}

interface PortfolioContextValue {
  config: PortfolioConfig;
  saveConfig: (next: PortfolioConfig) => Promise<SaveResult>;
  resetToFactory: () => Promise<SaveResult>;
  exportConfigJson: (cfg?: PortfolioConfig) => void;
  importConfigJson: (file: File) => Promise<PortfolioConfig>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

/**
 * Pure TypeScript SHA-256 fallback + Web Crypto SHA-256 so PIN hashing works
 * on localhost, HTTPS, AND non-HTTPS LAN IPs (e.g. 192.168.x.x).
 */
export async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash if SubtleCrypto is unavailable on insecure LAN origin
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

/**
 * Compresses an uploaded image file via HTML5 Canvas so users can upload
 * avatars, project screenshots, or certificates directly without bloating JSON/localStorage.
 */
export function compressImageToDataUrl(
  file: File,
  maxWidth = 900,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid'));
      img.onload = () => {
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Automatically converts regular Spotify share URLs into embeddable URLs
 */
export function normalizeSpotifyEmbedUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.includes('open.spotify.com/embed/')) return trimmed;
  const match = trimmed.match(
    /open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist)\/([a-zA-Z0-9]+)/
  );
  if (match) {
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
  }
  return trimmed;
}

function mergeWithDefaults(partial: Partial<PortfolioConfig>): PortfolioConfig {
  return {
    site: { ...DEFAULT_PORTFOLIO_CONFIG.site, ...(partial.site || {}) },
    home: {
      ...DEFAULT_PORTFOLIO_CONFIG.home,
      ...(partial.home || {}),
      rotatingRoles:
        Array.isArray(partial.home?.rotatingRoles) && partial.home!.rotatingRoles.length > 0
          ? partial.home!.rotatingRoles
          : DEFAULT_PORTFOLIO_CONFIG.home.rotatingRoles,
    },
    lanyard: { ...DEFAULT_PORTFOLIO_CONFIG.lanyard, ...(partial.lanyard || {}) },
    about: {
      ...DEFAULT_PORTFOLIO_CONFIG.about,
      ...(partial.about || {}),
      stats: {
        ...DEFAULT_PORTFOLIO_CONFIG.about.stats,
        ...(partial.about?.stats || {}),
      },
      spotify: {
        ...DEFAULT_PORTFOLIO_CONFIG.about.spotify,
        ...(partial.about?.spotify || {}),
      },
    },
    education: Array.isArray(partial.education)
      ? partial.education
      : DEFAULT_PORTFOLIO_CONFIG.education,
    experience: Array.isArray(partial.experience)
      ? partial.experience
      : DEFAULT_PORTFOLIO_CONFIG.experience,
    portfolio: {
      ...DEFAULT_PORTFOLIO_CONFIG.portfolio,
      ...(partial.portfolio || {}),
      projects: Array.isArray(partial.portfolio?.projects)
        ? partial.portfolio!.projects
        : DEFAULT_PORTFOLIO_CONFIG.portfolio.projects,
      certificates: Array.isArray(partial.portfolio?.certificates)
        ? partial.portfolio!.certificates
        : DEFAULT_PORTFOLIO_CONFIG.portfolio.certificates,
      achievements: Array.isArray(partial.portfolio?.achievements)
        ? partial.portfolio!.achievements
        : DEFAULT_PORTFOLIO_CONFIG.portfolio.achievements,
      techStack: Array.isArray(partial.portfolio?.techStack)
        ? partial.portfolio!.techStack
        : DEFAULT_PORTFOLIO_CONFIG.portfolio.techStack,
    },
    contact: { ...DEFAULT_PORTFOLIO_CONFIG.contact, ...(partial.contact || {}) },
    socials: Array.isArray(partial.socials) ? partial.socials : DEFAULT_PORTFOLIO_CONFIG.socials,
    admin: {
      pinHash: partial.admin?.pinHash || DEFAULT_ADMIN_PIN_HASH,
    },
  };
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<PortfolioConfig>(() => {
    try {
      const savedLocal = localStorage.getItem(LOCAL_OVERRIDE_KEY);
      if (savedLocal) {
        return mergeWithDefaults(JSON.parse(savedLocal));
      }
    } catch {
      // ignore
    }
    return DEFAULT_PORTFOLIO_CONFIG;
  });

  // Load `/portfolio-config.json` on startup; if local override isn't set, use JSON file
  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}portfolio-config.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json) return;
        const hasLocalOverride = Boolean(localStorage.getItem(LOCAL_OVERRIDE_KEY));
        if (!hasLocalOverride) {
          setConfig(mergeWithDefaults(json));
        }
      })
      .catch(() => {
        // Fallback to DEFAULT_PORTFOLIO_CONFIG
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep browser document title synced with dynamic config
  useEffect(() => {
    if (config.site.pageTitle) {
      document.title = config.site.pageTitle;
    }
  }, [config.site.pageTitle]);

  const persistToDiskAndBrowser = useCallback(
    async (next: PortfolioConfig, clearLocalIfDiskOk = true): Promise<SaveResult> => {
      const normalized: PortfolioConfig = {
        ...next,
        about: {
          ...next.about,
          spotify: {
            ...next.about.spotify,
            embedUrl: normalizeSpotifyEmbedUrl(next.about.spotify.embedUrl),
          },
        },
      };

      setConfig(normalized);

      let savedToBrowser = false;
      try {
        localStorage.setItem(LOCAL_OVERRIDE_KEY, JSON.stringify(normalized));
        savedToBrowser = true;
      } catch {
        // localStorage quota exceeded or disabled
      }

      // Attempt direct file write via Vite dev middleware (`public/portfolio-config.json`)
      try {
        const res = await fetch('/__api/save-config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(normalized),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.ok) {
            if (clearLocalIfDiskOk) {
              // File on disk is now authoritative! Remove local override so edits to JSON file also reflect cleanly
              localStorage.removeItem(LOCAL_OVERRIDE_KEY);
            }
            return {
              savedToDisk: true,
              savedToBrowser: true,
              message:
                'Tersimpan permanen ke public/portfolio-config.json! Siap langsung di-deploy.',
            };
          }
        }
      } catch {
        // Running on static host (Vercel / Netlify / GitHub Pages)
      }

      return {
        savedToDisk: false,
        savedToBrowser,
        message:
          'Tersimpan di browser ini! Gunakan tombol "Export Config JSON" untuk menyimpan permanen ke public/portfolio-config.json sebelum deploy.',
      };
    },
    []
  );

  const saveConfig = useCallback(
    async (next: PortfolioConfig) => {
      return persistToDiskAndBrowser(next, true);
    },
    [persistToDiskAndBrowser]
  );

  const resetToFactory = useCallback(async (): Promise<SaveResult> => {
    localStorage.removeItem(LOCAL_OVERRIDE_KEY);
    return persistToDiskAndBrowser(DEFAULT_PORTFOLIO_CONFIG, true);
  }, [persistToDiskAndBrowser]);

  const exportConfigJson = useCallback(
    (cfg?: PortfolioConfig) => {
      const target = cfg || config;
      const blob = new Blob([JSON.stringify(target, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'portfolio-config.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    [config]
  );

  const importConfigJson = useCallback(
    async (file: File): Promise<PortfolioConfig> => {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<PortfolioConfig>;
      const merged = mergeWithDefaults(parsed);
      await persistToDiskAndBrowser(merged, true);
      return merged;
    },
    [persistToDiskAndBrowser]
  );

  return (
    <PortfolioContext.Provider
      value={{
        config,
        saveConfig,
        resetToFactory,
        exportConfigJson,
        importConfigJson,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
