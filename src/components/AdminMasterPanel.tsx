import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Download,
  Eye,
  FolderKanban,
  Home,
  IdCard,
  Lock,
  LogOut,
  Mail,
  Paintbrush,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Trash2,
  Upload,
  UserCircle2,
} from 'lucide-react';
import {
  DEFAULT_ADMIN_PIN_HASH,
  PortfolioConfig,
  ProjectItem,
  SocialLinkItem,
} from '../data/portfolioData';
import {
  sha256Hex,
  usePortfolio,
} from '../context/PortfolioContext';
import { processUploadedPhotoWithOriginal } from '../utils/aiPhotoProcessor';
import { RefineCutoutModal } from './RefineCutoutModal';
import { SpiderPortraitStage } from './SpiderPortraitStage';
import { GUESTBOOK_STORAGE_KEY, GuestComment } from './ContactSection';

const ADMIN_SESSION_KEY = 'portfolio_admin_unlocked_v1';

type AdminTab =
  | 'home'
  | 'lanyard'
  | 'about'
  | 'projects'
  | 'certs'
  | 'tech'
  | 'contact'
  | 'security';

const BUILTIN_ICON_OPTIONS = [
  'react',
  'typescript',
  'javascript',
  'laravel',
  'nodejs',
  'flutter',
  'dart',
  'php',
  'firebase',
  'mysql',
  'sqlite',
  'express',
  'html5',
  'css3',
  'appsscript',
  'git',
  'github',
  'vite',
];

const SOCIAL_PLATFORMS: SocialLinkItem['platform'][] = [
  'github',
  'linkedin',
  'instagram',
  'tiktok',
  'youtube',
  'twitter',
  'whatsapp',
  'website',
  'email',
];

function slugify(val: string): string {
  return (
    val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `project-${Date.now()}`
  );
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  placeholder?: string;
  maxWidth?: number;
  defaultRemoveBg?: boolean;
  spiderPreview?: boolean;
  scale?: number;
  offsetY?: number;
  onScaleChange?: (v: number) => void;
  onOffsetYChange?: (v: number) => void;
}

const ImageUploadField: React.FC<ImageFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = 'https://... atau upload foto (otomatis hapus background)',
  maxWidth = 1000,
  defaultRemoveBg = true,
  spiderPreview = false,
  scale = 1,
  offsetY = 0,
  onScaleChange,
  onOffsetYChange,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removeBg, setRemoveBg] = useState(defaultRemoveBg);
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [showRefine, setShowRefine] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { result, original } = await processUploadedPhotoWithOriginal(file, {
        removeBg,
        maxWidth,
      });
      setOriginalUrl(original);
      onChange(result);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal memproses gambar');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="adm-field">
      <div className="adm-img-label-bar">
        <label>{label}</label>
        <label className="adm-toggle-label adm-ai-bg-toggle">
          <input
            type="checkbox"
            checked={removeBg}
            onChange={(e) => setRemoveBg(e.target.checked)}
          />
          <span>✨ Auto Hapus Background (AI)</span>
        </label>
      </div>
      <div className="adm-img-input-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFile}
        />
        <button
          type="button"
          className="adm-btn-ghost"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          <Upload size={14} />
          <span>{uploading ? 'Menghapus BG...' : 'Upload Foto'}</span>
        </button>
        {value && removeBg && (
          <button
            type="button"
            className="adm-btn-ghost"
            onClick={() => setShowRefine(true)}
            title="Rapikan potongan dengan kuas Hapus / Pulihkan"
          >
            <Paintbrush size={14} />
            <span>Rapikan Manual</span>
          </button>
        )}
        {value && (
          <button
            type="button"
            className="adm-btn-danger-mini"
            onClick={() => onChange('')}
            title="Hapus gambar"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
      {showRefine && value && (
        <RefineCutoutModal
          originalUrl={originalUrl || value}
          cutoutUrl={value}
          onClose={() => setShowRefine(false)}
          onApply={(url) => {
            onChange(url);
            setShowRefine(false);
          }}
        />
      )}
      {value &&
        (spiderPreview ? (
          <div className="adm-spider-preview-box">
            <div className="adm-spider-clip">
              <SpiderPortraitStage
                imageUrl={value}
                alt="Preview Spider-Man Hover"
                compact
                scale={scale}
                offsetY={offsetY}
              />
            </div>
            <span className="adm-spider-preview-hint">
              Arahkan kursor ke foto untuk mengetes efek Spider-Man
            </span>
            {onScaleChange && (
              <div className="adm-zoom-controls">
                <label>
                  <span>Perbesar / Perkecil: {Math.round(scale * 100)}%</span>
                  <input
                    type="range"
                    min={0.4}
                    max={2.5}
                    step={0.01}
                    value={scale}
                    onChange={(e) => onScaleChange(Number(e.target.value))}
                  />
                </label>
                {onOffsetYChange && (
                  <label>
                    <span>Geser Atas / Bawah: {offsetY}%</span>
                    <input
                      type="range"
                      min={-60}
                      max={60}
                      step={1}
                      value={offsetY}
                      onChange={(e) => onOffsetYChange(Number(e.target.value))}
                    />
                  </label>
                )}
                <button
                  type="button"
                  className="adm-btn-ghost"
                  onClick={() => {
                    onScaleChange(1);
                    onOffsetYChange?.(0);
                  }}
                >
                  Reset Ukuran
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="adm-img-preview is-checkerboard">
            <img src={value} alt="Preview" />
          </div>
        ))}
    </div>
  );
};

export const AdminMasterPanel: React.FC<{ onExitAdmin: () => void }> = ({ onExitAdmin }) => {
  const { config, saveConfig, resetToFactory, exportConfigJson, importConfigJson } =
    usePortfolio();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  });
  const [pinInput, setPinInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const [draft, setDraft] = useState<PortfolioConfig>(() => structuredClone(config));
  const [activeTab, setActiveTab] = useState<AdminTab>('home');
  const [expandedProjectIdx, setExpandedProjectIdx] = useState<number | null>(0);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // Security PIN update fields
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  // Guestbook moderation state
  const [guestComments, setGuestComments] = useState<GuestComment[]>(() => {
    try {
      const raw = localStorage.getItem(GUESTBOOK_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as GuestComment[]) : [];
    } catch {
      return [];
    }
  });

  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Sync draft when initial fetch resolves if user hasn't started editing yet
  useEffect(() => {
    if (!isDirty) {
      setDraft(structuredClone(config));
    }
  }, [config, isDirty]);

  const updateDraft = (updater: (prev: PortfolioConfig) => PortfolioConfig) => {
    setDraft((prev) => updater(structuredClone(prev)));
    setIsDirty(true);
  };

  const showToast = (text: string, ok = true) => {
    setStatusMsg({ text, ok });
    window.setTimeout(() => setStatusMsg(null), 5000);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const entered = pinInput.trim();
    if (!entered) return;
    const hashed = await sha256Hex(entered);
    const targetHash = config.admin.pinHash || DEFAULT_ADMIN_PIN_HASH;

    if (
      hashed === targetHash ||
      (targetHash === DEFAULT_ADMIN_PIN_HASH && entered === 'admin123')
    ) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      setUnlocked(true);
      setLoginError('');
      setPinInput('');
    } else {
      setLoginError('PIN / Password salah. (Default awal: admin123)');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setUnlocked(false);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await saveConfig(draft);
      setIsDirty(false);
      showToast(res.message, true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan konfigurasi', false);
    } finally {
      setSaving(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importConfigJson(file);
      setDraft(structuredClone(imported));
      setIsDirty(false);
      showToast('Berhasil mengimpor & menyimpan file konfigurasi JSON!', true);
    } catch {
      showToast('File JSON tidak valid!', false);
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDefault = async () => {
    if (
      !window.confirm(
        'Yakin ingin mengembalikan seluruh isi website ke pengaturan awal (Default)?'
      )
    ) {
      return;
    }
    const res = await resetToFactory();
    setIsDirty(false);
    showToast(`Data dikembalikan ke default. ${res.message}`, true);
  };

  const handleChangePin = async () => {
    if (newPin.trim().length < 4) {
      showToast('PIN / Password baru minimal 4 karakter.', false);
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      showToast('Konfirmasi PIN tidak cocok!', false);
      return;
    }
    const nextHash = await sha256Hex(newPin.trim());
    const updated: PortfolioConfig = {
      ...draft,
      admin: { pinHash: nextHash },
    };
    setDraft(updated);
    const res = await saveConfig(updated);
    setIsDirty(false);
    setNewPin('');
    setConfirmPin('');
    showToast(`PIN Admin berhasil diperbarui! ${res.message}`, true);
  };

  const handleDeleteGuestComment = (id: string) => {
    const next = guestComments.filter((c) => c.id !== id);
    setGuestComments(next);
    localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(next));
    showToast('Komentar pengunjung dihapus.', true);
  };

  // =========================================================
  // LOGIN GATE SCREEN
  // =========================================================
  if (!unlocked) {
    return (
      <div className="adm-login-screen">
        <div className="adm-login-card">
          <div className="adm-login-icon">
            <Lock size={26} />
          </div>
          <h1>Master Panel Login</h1>
          <p>
            Halaman rahasia pengelola seluruh konten portofolio (Home, 3D Lanyard, About,
            Portfolio, hingga Contact).
          </p>

          <form onSubmit={handleUnlock} className="adm-login-form">
            <input
              type="password"
              placeholder="Masukkan PIN / Password Admin..."
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            {loginError && <div className="adm-login-err">{loginError}</div>}

            <button type="submit" className="btn-primary-blue btn-full">
              <span>Masuk ke Master Panel</span>
            </button>
          </form>

          <button type="button" className="adm-back-site-link" onClick={onExitAdmin}>
            <ArrowLeft size={14} />
            <span>Kembali ke Halaman Portofolio</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN MASTER / ADMIN CMS DASHBOARD
  // =========================================================
  return (
    <div className="adm-shell">
      {/* Top Sticky Action Header */}
      <header className="adm-topbar">
        <div className="adm-topbar-left">
          <span className="adm-brand-badge">{draft.site.monogram || 'MP'}</span>
          <div>
            <h1 className="adm-topbar-title">Portfolio Master Panel</h1>
            <span className="adm-topbar-sub">
              {isDirty ? '● Ada perubahan belum disimpan' : '✓ Semua perubahan tersinkronisasi'}
            </span>
          </div>
        </div>

        <div className="adm-topbar-actions">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
          <button
            type="button"
            className="adm-btn-ghost"
            onClick={() => importInputRef.current?.click()}
            title="Import file portfolio-config.json"
          >
            <Upload size={15} />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            className="adm-btn-ghost"
            onClick={() => exportConfigJson(draft)}
            title="Download portfolio-config.json untuk backup / deploy"
          >
            <Download size={15} />
            <span>Export JSON</span>
          </button>

          <button type="button" className="adm-btn-ghost" onClick={onExitAdmin}>
            <Eye size={15} />
            <span>Lihat Website</span>
          </button>

          <button
            type="button"
            className="btn-primary-blue btn-compact"
            onClick={handleSaveAll}
            disabled={saving}
          >
            <Save size={15} />
            <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </button>

          <button
            type="button"
            className="adm-btn-icon"
            onClick={handleLogout}
            title="Kunci & Keluar Master Panel"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {statusMsg && (
        <div className={`adm-toast-banner ${statusMsg.ok ? 'is-ok' : 'is-err'}`}>
          <CheckCircle2 size={16} />
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="adm-body-grid">
        {/* Sidebar Navigation */}
        <aside className="adm-sidebar">
          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'home' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            <Home size={17} />
            <span>Home &amp; Branding</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'lanyard' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('lanyard')}
          >
            <IdCard size={17} />
            <span>3D Lanyard ID Card</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'about' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            <UserCircle2 size={17} />
            <span>About, Edu &amp; Spotify</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'projects' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            <FolderKanban size={17} />
            <span>Projects ({draft.portfolio.projects.length})</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'certs' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('certs')}
          >
            <Award size={17} />
            <span>Certificates &amp; Awards</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'tech' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('tech')}
          >
            <Cpu size={17} />
            <span>Tech Stack ({draft.portfolio.techStack.length})</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'contact' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('contact')}
          >
            <Mail size={17} />
            <span>Contact &amp; Socials</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'security' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <Shield size={17} />
            <span>Keamanan &amp; Reset</span>
          </button>
        </aside>

        {/* Main Content Editor */}
        <section className="adm-editor-pane">
          {/* ==================== TAB 1: HOME & BRANDING ==================== */}
          {activeTab === 'home' && (
            <div className="adm-panel">
              <h2>Identitas Website &amp; Hero Section (Home)</h2>
              <p className="adm-panel-desc">
                Ubah judul tab browser, nama brand, teks sambutan, efek mesin tik (typewriter
                roles), serta paragraf perkenalan utama.
              </p>

              <div className="adm-card-group">
                <h3>1. Branding Global &amp; Footer</h3>
                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Judul Tab Browser (Page Title)</label>
                    <input
                      type="text"
                      value={draft.site.pageTitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.site.pageTitle = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Nama Brand Singkat (Footer &amp; Mockup URL)</label>
                    <input
                      type="text"
                      value={draft.site.shortBrand}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.site.shortBrand = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Inisial Logo Monogram (2-3 Huruf)</label>
                    <input
                      type="text"
                      maxLength={3}
                      value={draft.site.monogram}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.site.monogram = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Nama Hak Cipta (Copyright &amp; Sertifikat)</label>
                    <input
                      type="text"
                      value={draft.site.copyrightName}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.site.copyrightName = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>

                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Teks Loading Preloader</label>
                    <input
                      type="text"
                      value={draft.site.preloaderText}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.site.preloaderText = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Tagline Footer</label>
                    <input
                      type="text"
                      value={draft.site.footerTagline}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.site.footerTagline = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="adm-card-group">
                <h3>2. Hero Section (#home)</h3>
                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Heading Baris 1 (Warna Biru Gradient)</label>
                    <input
                      type="text"
                      value={draft.home.greetingGradient}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.greetingGradient = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Heading Baris 2 (Warna Putih BlurText)</label>
                    <input
                      type="text"
                      value={draft.home.greetingWhite}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.greetingWhite = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>

                <div className="adm-field">
                  <label>
                    Daftar Role Animasi Mesin Tik (Typewriter — 1 baris = 1 role bergantian)
                  </label>
                  <textarea
                    rows={4}
                    value={draft.home.rotatingRoles.join('\n')}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.home.rotatingRoles = e.target.value
                          .split('\n')
                          .map((r) => r.trim())
                          .filter(Boolean);
                        return d;
                      })
                    }
                  />
                </div>

                <div className="adm-field">
                  <label>Paragraf Perkenalan Hero</label>
                  <textarea
                    rows={4}
                    value={draft.home.heroBio}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.home.heroBio = e.target.value;
                        return d;
                      })
                    }
                  />
                </div>

                <div className="adm-grid-3">
                  <div className="adm-field">
                    <label>Teks Tombol Utama (Biru)</label>
                    <input
                      type="text"
                      value={draft.home.primaryCtaText}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.primaryCtaText = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Teks Tombol Kedua (Glass)</label>
                    <input
                      type="text"
                      value={draft.home.secondaryCtaText}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.secondaryCtaText = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Label Sosial Kecil</label>
                    <input
                      type="text"
                      value={draft.home.findMeLabel}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.findMeLabel = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: 3D LANYARD CARD ==================== */}
          {activeTab === 'lanyard' && (
            <div className="adm-panel">
              <h2>Kustomisasi 3D Lanyard ID Card</h2>
              <p className="adm-panel-desc">
                Seluruh cetakan tali strap, foto ID Card 3D sisi depan, hingga kartu sisi belakang
                digenerate otomatis secara real-time sesuai isian di bawah ini.
              </p>

              <div className="adm-card-group">
                <h3>Foto &amp; Tali Strap Lanyard</h3>
                <ImageUploadField
                  label="Foto Profil pada Kartu ID 3D (Otomatis Hapus Background)"
                  value={draft.lanyard.avatarUrl}
                  spiderPreview
                  scale={draft.lanyard.avatarScale ?? 1}
                  offsetY={draft.lanyard.avatarOffsetY ?? 0}
                  onScaleChange={(v) =>
                    updateDraft((d) => {
                      d.lanyard.avatarScale = v;
                      return d;
                    })
                  }
                  onOffsetYChange={(v) =>
                    updateDraft((d) => {
                      d.lanyard.avatarOffsetY = v;
                      return d;
                    })
                  }
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.lanyard.avatarUrl = url;
                      return d;
                    })
                  }
                />

                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Nama Tercetak di Tali Strap Hitam</label>
                    <input
                      type="text"
                      value={draft.lanyard.strapName}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.strapName = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Inisial Bulat di Tali &amp; Kartu (2-3 Huruf)</label>
                    <input
                      type="text"
                      maxLength={3}
                      value={draft.lanyard.strapMonogram}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.strapMonogram = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="adm-card-group">
                <h3>Desain Sisi Depan ID Card</h3>
                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Badge Atas Miring (Contoh: FULLSTACK / FRONTEND)</label>
                    <input
                      type="text"
                      value={draft.lanyard.roleBadge}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.roleBadge = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Judul Besar Utama (Contoh: DEVELOPER / DESIGNER)</label>
                    <input
                      type="text"
                      value={draft.lanyard.roleHeadline}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.roleHeadline = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Pita Nama Lengkap di Tengah Kartu</label>
                    <input
                      type="text"
                      value={draft.lanyard.cardFullName}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.cardFullName = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Teks Vertikal Samping Kanan (Contoh: WEB &amp; MOBILE)</label>
                    <input
                      type="text"
                      value={draft.lanyard.sideBadge}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.sideBadge = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>

                <div className="adm-grid-3">
                  <div className="adm-field">
                    <label>Footer Kiri (PORTFOLIO)</label>
                    <input
                      type="text"
                      value={draft.lanyard.footerLeft}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.footerLeft = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Kode Nomor ID Kanan</label>
                    <input
                      type="text"
                      value={draft.lanyard.footerId}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.footerId = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Sub-domain Kanan Bawah</label>
                    <input
                      type="text"
                      value={draft.lanyard.footerDomain}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.footerDomain = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="adm-card-group">
                <h3>Desain Sisi Belakang ID Card (Terlihat Saat Kartu Dibalik/Flip)</h3>
                <div className="adm-grid-3">
                  <div className="adm-field">
                    <label>Subjudul Role Belakang</label>
                    <input
                      type="text"
                      value={draft.lanyard.backSubtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.backSubtitle = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Baris Keahlian Utama</label>
                    <input
                      type="text"
                      value={draft.lanyard.backSkillsLine}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.backSkillsLine = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>URL Bawah Barcode</label>
                    <input
                      type="text"
                      value={draft.lanyard.backUrl}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.lanyard.backUrl = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: ABOUT, EDU, EXP & SPOTIFY ==================== */}
          {activeTab === 'about' && (
            <div className="adm-panel">
              <h2>About Me, Pendidikan, Pengalaman &amp; Spotify</h2>
              <p className="adm-panel-desc">
                Gunakan tanda bintang ganda seperti <code>**Fullstack Developer**</code> di dalam
                paragraf untuk membuat kata tersebut menyala putih tebal.
              </p>

              <div className="adm-card-group">
                <h3>1. Profil About Me</h3>
                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Judul Seksi</label>
                    <input
                      type="text"
                      value={draft.about.sectionTitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.sectionTitle = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Sapaan Biru (Hi, I&apos;m)</label>
                    <input
                      type="text"
                      value={draft.about.hiText}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.hiText = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Nama Baris 1 (Nama Depan)</label>
                    <input
                      type="text"
                      value={draft.about.firstName}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.firstName = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Nama Baris 2 (Nama Belakang)</label>
                    <input
                      type="text"
                      value={draft.about.lastName}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.lastName = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>

                <ImageUploadField
                  label="Foto Tengah About Me (Otomatis Hapus Background + Hover Spider-Man)"
                  value={draft.about.portraitUrl}
                  spiderPreview
                  scale={draft.about.portraitScale ?? 1}
                  offsetY={draft.about.portraitOffsetY ?? 0}
                  onScaleChange={(v) =>
                    updateDraft((d) => {
                      d.about.portraitScale = v;
                      return d;
                    })
                  }
                  onOffsetYChange={(v) =>
                    updateDraft((d) => {
                      d.about.portraitOffsetY = v;
                      return d;
                    })
                  }
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.about.portraitUrl = url;
                      return d;
                    })
                  }
                />

                <div className="adm-field">
                  <label>Paragraf Deskripsi 1 (Gunakan **teks** untuk highlight tebal)</label>
                  <textarea
                    rows={3}
                    value={draft.about.paragraph1}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.about.paragraph1 = e.target.value;
                        return d;
                      })
                    }
                  />
                </div>

                <div className="adm-field">
                  <label>Paragraf Deskripsi 2</label>
                  <textarea
                    rows={3}
                    value={draft.about.paragraph2}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.about.paragraph2 = e.target.value;
                        return d;
                      })
                    }
                  />
                </div>
              </div>

              {/* EDUCATION CRUD */}
              <div className="adm-card-group">
                <div className="adm-group-head">
                  <h3>2. Riwayat Pendidikan (Education)</h3>
                  <button
                    type="button"
                    className="adm-btn-add"
                    onClick={() =>
                      updateDraft((d) => {
                        d.education.push({
                          id: `edu-${Date.now()}`,
                          institution: 'Nama Kampus / Sekolah',
                          subtitle: 'Jurusan / Program Studi',
                          period: '2024 – Sekarang',
                          initials: 'ED',
                          color: '#2563EB',
                        });
                        return d;
                      })
                    }
                  >
                    <Plus size={14} />
                    <span>Tambah Pendidikan</span>
                  </button>
                </div>

                {draft.education.map((edu, idx) => (
                  <div key={edu.id} className="adm-subcard">
                    <div className="adm-subcard-bar">
                      <strong>#{idx + 1} — {edu.institution}</strong>
                      <button
                        type="button"
                        className="adm-btn-danger-mini"
                        onClick={() =>
                          updateDraft((d) => {
                            d.education.splice(idx, 1);
                            return d;
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="adm-grid-2">
                      <div className="adm-field">
                        <label>Nama Institusi</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.education[idx].institution = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Jurusan / Fokus</label>
                        <input
                          type="text"
                          value={edu.subtitle}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.education[idx].subtitle = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="adm-grid-3">
                      <div className="adm-field">
                        <label>Periode Tahun</label>
                        <input
                          type="text"
                          value={edu.period}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.education[idx].period = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Inisial Lingkaran</label>
                        <input
                          type="text"
                          maxLength={3}
                          value={edu.initials}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.education[idx].initials = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Warna Lingkaran</label>
                        <input
                          type="color"
                          value={edu.color}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.education[idx].color = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* EXPERIENCE CRUD */}
              <div className="adm-card-group">
                <div className="adm-group-head">
                  <h3>3. Pengalaman (Experience)</h3>
                  <button
                    type="button"
                    className="adm-btn-add"
                    onClick={() =>
                      updateDraft((d) => {
                        d.experience.push({
                          id: `exp-${Date.now()}`,
                          organization: 'Nama Perusahaan / Organisasi',
                          role: 'Posisi / Peran',
                          period: '2025 – Sekarang',
                          initials: 'EX',
                          color: '#3B82F6',
                        });
                        return d;
                      })
                    }
                  >
                    <Plus size={14} />
                    <span>Tambah Pengalaman</span>
                  </button>
                </div>

                {draft.experience.map((exp, idx) => (
                  <div key={exp.id} className="adm-subcard">
                    <div className="adm-subcard-bar">
                      <strong>#{idx + 1} — {exp.organization}</strong>
                      <button
                        type="button"
                        className="adm-btn-danger-mini"
                        onClick={() =>
                          updateDraft((d) => {
                            d.experience.splice(idx, 1);
                            return d;
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="adm-grid-2">
                      <div className="adm-field">
                        <label>Perusahaan / Organisasi</label>
                        <input
                          type="text"
                          value={exp.organization}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.experience[idx].organization = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Posisi / Deskripsi Singkat</label>
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.experience[idx].role = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="adm-grid-3">
                      <div className="adm-field">
                        <label>Periode Tahun</label>
                        <input
                          type="text"
                          value={exp.period}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.experience[idx].period = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Inisial Lingkaran</label>
                        <input
                          type="text"
                          maxLength={3}
                          value={exp.initials}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.experience[idx].initials = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Warna Lingkaran</label>
                        <input
                          type="color"
                          value={exp.color}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.experience[idx].color = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* SPOTIFY BENTO */}
              <div className="adm-card-group">
                <div className="adm-group-head">
                  <h3>4. Kartu Playlist Spotify</h3>
                  <label className="adm-toggle-label">
                    <input
                      type="checkbox"
                      checked={draft.about.spotify.enabled}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.spotify.enabled = e.target.checked;
                          return d;
                        })
                      }
                    />
                    <span>Tampilkan Kartu Spotify</span>
                  </label>
                </div>

                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Judul Baris 1 (Putih)</label>
                    <input
                      type="text"
                      value={draft.about.spotify.headingWhite}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.spotify.headingWhite = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Judul Baris 2 (Biru)</label>
                    <input
                      type="text"
                      value={draft.about.spotify.headingBlue}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.spotify.headingBlue = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>

                <div className="adm-field">
                  <label>Deskripsi Kartu Musik</label>
                  <textarea
                    rows={2}
                    value={draft.about.spotify.description}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.about.spotify.description = e.target.value;
                        return d;
                      })
                    }
                  />
                </div>

                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Link Playlist Spotify (Otomatis Dikonversi ke Embed)</label>
                    <input
                      type="text"
                      placeholder="https://open.spotify.com/playlist/..."
                      value={draft.about.spotify.embedUrl}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.spotify.embedUrl = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Link Tombol Buka Spotify</label>
                    <input
                      type="text"
                      value={draft.about.spotify.externalUrl}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.about.spotify.externalUrl = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: PROJECTS CRUD ==================== */}
          {activeTab === 'projects' && (
            <div className="adm-panel">
              <div className="adm-group-head">
                <div>
                  <h2>Manajemen Daftar Proyek (Portfolio)</h2>
                  <p className="adm-panel-desc">
                    Tambah, ubah urutan, upload screenshot asli (atau pakai mockup otomatis), dan
                    atur isi halaman detail tiap proyek.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-primary-blue btn-compact"
                  onClick={() => {
                    const newProj: ProjectItem = {
                      slug: `proyek-baru-${draft.portfolio.projects.length + 1}`,
                      title: 'Nama Proyek Baru',
                      shortDesc: 'Deskripsi singkat proyek yang tampil di kartu halaman utama.',
                      fullDesc:
                        'Penjelasan lengkap proyek yang tampil ketika pengunjung membuka halaman Details proyek.',
                      highlights: [
                        'Fitur unggulan pertama proyek ini',
                        'Fitur unggulan kedua proyek ini',
                      ],
                      technologies: ['React', 'TypeScript', 'Node.js'],
                      repoUrl: 'https://github.com/',
                      liveUrl: '',
                      imageUrl: '',
                      category: 'Web Application',
                      accentFrom: '#2563EB',
                      accentTo: '#06B6D4',
                      badge: 'FULLSTACK • WEB',
                      previewStats: [
                        { label: 'Stack', value: 'React + API' },
                        { label: 'Mode', value: 'Responsive' },
                        { label: 'Status', value: 'Production' },
                      ],
                    };
                    updateDraft((d) => {
                      d.portfolio.projects.unshift(newProj);
                      return d;
                    });
                    setExpandedProjectIdx(0);
                  }}
                >
                  <Plus size={15} />
                  <span>Tambah Proyek Baru</span>
                </button>
              </div>

              <div className="adm-field" style={{ maxWidth: 360, marginBottom: 18 }}>
                <label>Judul Seksi Portfolio</label>
                <input
                  type="text"
                  value={draft.portfolio.sectionTitle}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.portfolio.sectionTitle = e.target.value;
                      return d;
                    })
                  }
                />
              </div>

              {draft.portfolio.projects.map((proj, idx) => {
                const isOpen = expandedProjectIdx === idx;
                return (
                  <div key={`project-row-${idx}`} className="adm-accordion-card">
                    <div
                      className="adm-accordion-head"
                      onClick={() => setExpandedProjectIdx(isOpen ? null : idx)}
                    >
                      <div className="adm-acc-title">
                        <span className="adm-acc-num">#{idx + 1}</span>
                        <strong>{proj.title}</strong>
                        <span className="adm-acc-cat">{proj.category}</span>
                      </div>
                      <div className="adm-acc-controls" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="adm-btn-icon"
                          disabled={idx === 0}
                          onClick={() =>
                            updateDraft((d) => {
                              const temp = d.portfolio.projects[idx - 1];
                              d.portfolio.projects[idx - 1] = d.portfolio.projects[idx];
                              d.portfolio.projects[idx] = temp;
                              return d;
                            })
                          }
                          title="Geser naik"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="adm-btn-icon"
                          disabled={idx === draft.portfolio.projects.length - 1}
                          onClick={() =>
                            updateDraft((d) => {
                              const temp = d.portfolio.projects[idx + 1];
                              d.portfolio.projects[idx + 1] = d.portfolio.projects[idx];
                              d.portfolio.projects[idx] = temp;
                              return d;
                            })
                          }
                          title="Geser turun"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          className="adm-btn-danger-mini"
                          onClick={() => {
                            if (!window.confirm(`Hapus proyek "${proj.title}"?`)) return;
                            updateDraft((d) => {
                              d.portfolio.projects.splice(idx, 1);
                              return d;
                            });
                          }}
                          title="Hapus proyek"
                        >
                          <Trash2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="adm-btn-icon"
                          onClick={() => setExpandedProjectIdx(isOpen ? null : idx)}
                        >
                          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="adm-accordion-body">
                        <div className="adm-grid-2">
                          <div className="adm-field">
                            <label>Judul Proyek</label>
                            <input
                              type="text"
                              value={proj.title}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.portfolio.projects[idx].title = e.target.value;
                                  return d;
                                })
                              }
                            />
                          </div>
                          <div className="adm-field">
                            <label>Slug URL (/project/:slug)</label>
                            <input
                              type="text"
                              value={proj.slug}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.portfolio.projects[idx].slug = e.target.value
                                    .toLowerCase()
                                    .replace(/\s+/g, '-')
                                    .replace(/[^a-z0-9-]/g, '');
                                  return d;
                                })
                              }
                              onBlur={() =>
                                updateDraft((d) => {
                                  const p = d.portfolio.projects[idx];
                                  p.slug = slugify(p.slug || p.title);
                                  return d;
                                })
                              }
                              placeholder="contoh: platform-sibimbel"
                            />
                          </div>
                          <div className="adm-field">
                            <label>Kategori Proyek</label>
                            <input
                              type="text"
                              value={proj.category}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.portfolio.projects[idx].category = e.target.value;
                                  return d;
                                })
                              }
                            />
                          </div>
                          <div className="adm-field">
                            <label>Badge Mockup (Contoh: FLUTTER • REALTIME)</label>
                            <input
                              type="text"
                              value={proj.badge}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.portfolio.projects[idx].badge = e.target.value;
                                  return d;
                                })
                              }
                            />
                          </div>
                        </div>

                        <ImageUploadField
                          label="Screenshot Proyek (Opsional — Kosongkan untuk memakai Dashboard Mockup Otomatis)"
                          value={proj.imageUrl || ''}
                          defaultRemoveBg={false}
                          onChange={(url) =>
                            updateDraft((d) => {
                              d.portfolio.projects[idx].imageUrl = url;
                              return d;
                            })
                          }
                        />

                        <div className="adm-field">
                          <label>Deskripsi Singkat (Tampil di Kartu Grid)</label>
                          <textarea
                            rows={2}
                            value={proj.shortDesc}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.portfolio.projects[idx].shortDesc = e.target.value;
                                return d;
                              })
                            }
                          />
                        </div>

                        <div className="adm-field">
                          <label>Deskripsi Lengkap (Tampil di Halaman Detail Proyek)</label>
                          <textarea
                            rows={4}
                            value={proj.fullDesc}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.portfolio.projects[idx].fullDesc = e.target.value;
                                return d;
                              })
                            }
                          />
                        </div>

                        <div className="adm-field">
                          <label>Technologies Used (Pisahkan dengan koma)</label>
                          <input
                            type="text"
                            value={proj.technologies.join(', ')}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.portfolio.projects[idx].technologies = e.target.value
                                  .split(',')
                                  .map((t) => t.trim())
                                  .filter(Boolean);
                                return d;
                              })
                            }
                          />
                        </div>

                        <div className="adm-field">
                          <label>Key Features / Highlights (1 baris = 1 poin fitur)</label>
                          <textarea
                            rows={4}
                            value={proj.highlights.join('\n')}
                            onChange={(e) =>
                              updateDraft((d) => {
                                d.portfolio.projects[idx].highlights = e.target.value
                                  .split('\n')
                                  .map((h) => h.trim())
                                  .filter(Boolean);
                                return d;
                              })
                            }
                          />
                        </div>

                        <div className="adm-grid-2">
                          <div className="adm-field">
                            <label>Link GitHub Repository</label>
                            <input
                              type="text"
                              value={proj.repoUrl}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.portfolio.projects[idx].repoUrl = e.target.value;
                                  return d;
                                })
                              }
                            />
                          </div>
                          <div className="adm-field">
                            <label>Link Live Demo (Opsional)</label>
                            <input
                              type="text"
                              placeholder="https://..."
                              value={proj.liveUrl || ''}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.portfolio.projects[idx].liveUrl = e.target.value;
                                  return d;
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className="adm-grid-2">
                          <div className="adm-field">
                            <label>Warna Glow Mockup 1</label>
                            <input
                              type="color"
                              value={proj.accentFrom}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.portfolio.projects[idx].accentFrom = e.target.value;
                                  return d;
                                })
                              }
                            />
                          </div>
                          <div className="adm-field">
                            <label>Warna Glow Mockup 2</label>
                            <input
                              type="color"
                              value={proj.accentTo}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.portfolio.projects[idx].accentTo = e.target.value;
                                  return d;
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ==================== TAB 5: CERTIFICATES & ACHIEVEMENTS ==================== */}
          {activeTab === 'certs' && (
            <div className="adm-panel">
              <h2>Sertifikat &amp; Pencapaian (Certificates &amp; Achievements)</h2>

              {/* CERTIFICATES */}
              <div className="adm-card-group">
                <div className="adm-group-head">
                  <h3>1. Daftar Sertifikat ({draft.portfolio.certificates.length})</h3>
                  <button
                    type="button"
                    className="adm-btn-add"
                    onClick={() =>
                      updateDraft((d) => {
                        d.portfolio.certificates.push({
                          id: `cert-${Date.now()}`,
                          title: 'Nama Sertifikat Baru',
                          issuer: 'Lembaga Penerbit',
                          date: '2026',
                          credentialId: 'CERT-001',
                          skills: ['Web Development'],
                          accent: '#3B82F6',
                          imageUrl: '',
                        });
                        return d;
                      })
                    }
                  >
                    <Plus size={14} />
                    <span>Tambah Sertifikat</span>
                  </button>
                </div>

                {draft.portfolio.certificates.map((cert, idx) => (
                  <div key={cert.id} className="adm-subcard">
                    <div className="adm-subcard-bar">
                      <strong>#{idx + 1} — {cert.title}</strong>
                      <button
                        type="button"
                        className="adm-btn-danger-mini"
                        onClick={() =>
                          updateDraft((d) => {
                            d.portfolio.certificates.splice(idx, 1);
                            return d;
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="adm-grid-2">
                      <div className="adm-field">
                        <label>Judul Sertifikat</label>
                        <input
                          type="text"
                          value={cert.title}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.certificates[idx].title = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Penerbit (Issuer)</label>
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.certificates[idx].issuer = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="adm-grid-3">
                      <div className="adm-field">
                        <label>Tahun</label>
                        <input
                          type="text"
                          value={cert.date}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.certificates[idx].date = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Credential ID</label>
                        <input
                          type="text"
                          value={cert.credentialId}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.certificates[idx].credentialId = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Skills (Pisahkan dengan koma)</label>
                        <input
                          type="text"
                          value={cert.skills.join(', ')}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.certificates[idx].skills = e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean);
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>

                    <ImageUploadField
                      label="Gambar Sertifikat Asli (Opsional — Kosongkan untuk desain kartu otomatis)"
                      value={cert.imageUrl || ''}
                      defaultRemoveBg={false}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.portfolio.certificates[idx].imageUrl = url;
                          return d;
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              {/* ACHIEVEMENTS */}
              <div className="adm-card-group">
                <div className="adm-group-head">
                  <h3>2. Daftar Achievements / Penghargaan ({draft.portfolio.achievements.length})</h3>
                  <button
                    type="button"
                    className="adm-btn-add"
                    onClick={() =>
                      updateDraft((d) => {
                        d.portfolio.achievements.push({
                          id: `ach-${Date.now()}`,
                          title: 'Nama Pencapaian / Juara',
                          org: 'Penyelenggara',
                          year: '2026',
                          desc: 'Deskripsi singkat pencapaian atau penghargaan yang diraih.',
                          badgeText: 'AWARD',
                          accent: '#3B82F6',
                        });
                        return d;
                      })
                    }
                  >
                    <Plus size={14} />
                    <span>Tambah Achievement</span>
                  </button>
                </div>

                {draft.portfolio.achievements.map((ach, idx) => (
                  <div key={ach.id} className="adm-subcard">
                    <div className="adm-subcard-bar">
                      <strong>#{idx + 1} — {ach.title}</strong>
                      <button
                        type="button"
                        className="adm-btn-danger-mini"
                        onClick={() =>
                          updateDraft((d) => {
                            d.portfolio.achievements.splice(idx, 1);
                            return d;
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="adm-grid-2">
                      <div className="adm-field">
                        <label>Judul Pencapaian</label>
                        <input
                          type="text"
                          value={ach.title}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.achievements[idx].title = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Organisasi / Penyelenggara</label>
                        <input
                          type="text"
                          value={ach.org}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.achievements[idx].org = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="adm-grid-3">
                      <div className="adm-field">
                        <label>Tahun</label>
                        <input
                          type="text"
                          value={ach.year}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.achievements[idx].year = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Teks Pill Badge</label>
                        <input
                          type="text"
                          value={ach.badgeText}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.achievements[idx].badgeText = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Warna Aksen</label>
                        <input
                          type="color"
                          value={ach.accent}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.portfolio.achievements[idx].accent = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="adm-field">
                      <label>Deskripsi</label>
                      <textarea
                        rows={2}
                        value={ach.desc}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.portfolio.achievements[idx].desc = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 6: TECH STACK CRUD ==================== */}
          {activeTab === 'tech' && (
            <div className="adm-panel">
              <div className="adm-group-head">
                <div>
                  <h2>Tech Stack Grid</h2>
                  <p className="adm-panel-desc">
                    Pilih ikon SVG bawaan atau tempel URL gambar/SVG ikon kustom untuk teknologi apa
                    pun.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-primary-blue btn-compact"
                  onClick={() =>
                    updateDraft((d) => {
                      d.portfolio.techStack.push({
                        id: `ts-${Date.now()}`,
                        name: 'New Tech',
                        iconKey: 'react',
                        color: '#3B82F6',
                        customIconUrl: '',
                      });
                      return d;
                    })
                  }
                >
                  <Plus size={15} />
                  <span>Tambah Tech</span>
                </button>
              </div>

              <div className="adm-tech-list">
                {draft.portfolio.techStack.map((tech, idx) => (
                  <div key={tech.id} className="adm-tech-row">
                    <input
                      type="text"
                      placeholder="Nama Tech"
                      value={tech.name}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.portfolio.techStack[idx].name = e.target.value;
                          return d;
                        })
                      }
                    />

                    <select
                      value={tech.iconKey}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.portfolio.techStack[idx].iconKey = e.target.value;
                          return d;
                        })
                      }
                    >
                      {BUILTIN_ICON_OPTIONS.map((k) => (
                        <option key={k} value={k}>
                          Ikon: {k}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      placeholder="URL Ikon Kustom (Opsional)"
                      value={tech.customIconUrl || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.portfolio.techStack[idx].customIconUrl = e.target.value;
                          return d;
                        })
                      }
                    />

                    <button
                      type="button"
                      className="adm-btn-danger-mini"
                      onClick={() =>
                        updateDraft((d) => {
                          d.portfolio.techStack.splice(idx, 1);
                          return d;
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 7: CONTACT, SOCIALS & GUESTBOOK ==================== */}
          {activeTab === 'contact' && (
            <div className="adm-panel">
              <h2>Contact Form, Sosial Media &amp; Moderasi Komentar</h2>

              <div className="adm-card-group">
                <h3>1. Pengaturan Seksi Hubungi Saya</h3>
                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Judul Seksi</label>
                    <input
                      type="text"
                      value={draft.contact.sectionTitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.contact.sectionTitle = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Email Tujuan Formulir Kontak</label>
                    <input
                      type="email"
                      value={draft.contact.recipientEmail}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.contact.recipientEmail = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Judul Kartu Kiri</label>
                    <input
                      type="text"
                      value={draft.contact.cardTitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.contact.cardTitle = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Subjudul Ajakan Kontak</label>
                    <input
                      type="text"
                      value={draft.contact.cardSubtitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.contact.cardSubtitle = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="adm-card-group">
                <div className="adm-group-head">
                  <h3>2. Daftar Link Sosial Media ({draft.socials.length})</h3>
                  <button
                    type="button"
                    className="adm-btn-add"
                    onClick={() =>
                      updateDraft((d) => {
                        d.socials.push({
                          id: `soc-${Date.now()}`,
                          platform: 'tiktok',
                          label: 'TikTok',
                          handle: '@username',
                          url: 'https://tiktok.com/',
                          showInHero: true,
                          showInContact: true,
                        });
                        return d;
                      })
                    }
                  >
                    <Plus size={14} />
                    <span>Tambah Sosial Media</span>
                  </button>
                </div>

                {draft.socials.map((soc, idx) => (
                  <div key={soc.id} className="adm-subcard">
                    <div className="adm-subcard-bar">
                      <strong>{soc.label} ({soc.handle})</strong>
                      <button
                        type="button"
                        className="adm-btn-danger-mini"
                        onClick={() =>
                          updateDraft((d) => {
                            d.socials.splice(idx, 1);
                            return d;
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="adm-grid-3">
                      <div className="adm-field">
                        <label>Platform</label>
                        <select
                          value={soc.platform}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socials[idx].platform = e.target
                                .value as SocialLinkItem['platform'];
                              return d;
                            })
                          }
                        >
                          {SOCIAL_PLATFORMS.map((p) => (
                            <option key={p} value={p}>
                              {p.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="adm-field">
                        <label>Nama Tampilan</label>
                        <input
                          type="text"
                          value={soc.label}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socials[idx].label = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                      <div className="adm-field">
                        <label>Username / Handle</label>
                        <input
                          type="text"
                          value={soc.handle}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socials[idx].handle = e.target.value;
                              return d;
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="adm-field">
                      <label>URL Link Lengkap (Gunakan mailto:email@anda.com untuk Email)</label>
                      <input
                        type="text"
                        value={soc.url}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.socials[idx].url = e.target.value;
                            return d;
                          })
                        }
                      />
                    </div>

                    <div className="adm-checkbox-row">
                      <label className="adm-toggle-label">
                        <input
                          type="checkbox"
                          checked={soc.showInHero}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socials[idx].showInHero = e.target.checked;
                              return d;
                            })
                          }
                        />
                        <span>Tampilkan di Hero (FIND ME)</span>
                      </label>

                      <label className="adm-toggle-label">
                        <input
                          type="checkbox"
                          checked={soc.showInContact}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socials[idx].showInContact = e.target.checked;
                              return d;
                            })
                          }
                        />
                        <span>Tampilkan di Kartu Contact</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="adm-card-group">
                <div className="adm-group-head">
                  <h3>3. Buku Tamu / Komentar Pengunjung</h3>
                  <label className="adm-toggle-label">
                    <input
                      type="checkbox"
                      checked={draft.contact.guestbookEnabled}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.contact.guestbookEnabled = e.target.checked;
                          return d;
                        })
                      }
                    />
                    <span>Aktifkan Kolom Komentar</span>
                  </label>
                </div>

                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>Judul Kartu Komentar</label>
                    <input
                      type="text"
                      value={draft.contact.guestbookTitle}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.contact.guestbookTitle = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>Nama Pengirim Komentar Awal</label>
                    <input
                      type="text"
                      value={draft.contact.defaultWelcomeName}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.contact.defaultWelcomeName = e.target.value;
                          return d;
                        })
                      }
                    />
                  </div>
                </div>

                <div className="adm-field">
                  <label>Isi Komentar Sambutan Awal</label>
                  <input
                    type="text"
                    value={draft.contact.defaultWelcomeMessage}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.contact.defaultWelcomeMessage = e.target.value;
                        return d;
                      })
                    }
                  />
                </div>

                {guestComments.length > 0 && (
                  <div className="adm-guest-mod">
                    <label>Moderasi Komentar Tersimpan di Browser Ini ({guestComments.length})</label>
                    {guestComments.map((c) => (
                      <div key={c.id} className="adm-guest-row">
                        <div>
                          <strong>{c.name}</strong> <span>({c.createdAt})</span>
                          <p>{c.message}</p>
                        </div>
                        <button
                          type="button"
                          className="adm-btn-danger-mini"
                          onClick={() => handleDeleteGuestComment(c.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 8: SECURITY & BACKUP ==================== */}
          {activeTab === 'security' && (
            <div className="adm-panel">
              <h2>Keamanan PIN Admin &amp; Backup Konfigurasi</h2>
              <p className="adm-panel-desc">
                Saat dijalankan di lokal (<code>npm run dev</code>), tombol{' '}
                <strong>Simpan Perubahan</strong> langsung memperbarui file{' '}
                <code>public/portfolio-config.json</code> secara otomatis. Jika website sudah
                di-deploy ke hosting statis (Vercel / GitHub Pages), Anda juga bisa mengunduh file
                JSON hasil edit lewat tombol <strong>Export JSON</strong>.
              </p>

              <div className="adm-card-group">
                <h3>1. Ubah PIN / Password Halaman /admin</h3>
                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>PIN / Password Baru</label>
                    <input
                      type="password"
                      placeholder="Minimal 4 karakter"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                    />
                  </div>
                  <div className="adm-field">
                    <label>Ulangi PIN / Password Baru</label>
                    <input
                      type="password"
                      placeholder="Ketik ulang PIN baru"
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-primary-blue btn-compact"
                  onClick={handleChangePin}
                >
                  <Shield size={15} />
                  <span>Simpan PIN Baru (Terenkripsi SHA-256)</span>
                </button>
              </div>

              <div className="adm-card-group">
                <h3>2. Backup, Pindah Template, atau Reset Data</h3>
                <div className="adm-backup-actions">
                  <button
                    type="button"
                    className="adm-btn-ghost"
                    onClick={() => exportConfigJson(draft)}
                  >
                    <Download size={15} />
                    <span>Download portfolio-config.json</span>
                  </button>

                  <button
                    type="button"
                    className="adm-btn-ghost"
                    onClick={() => importInputRef.current?.click()}
                  >
                    <Upload size={15} />
                    <span>Upload / Import File JSON</span>
                  </button>

                  <button type="button" className="adm-btn-danger" onClick={handleResetDefault}>
                    <RotateCcw size={15} />
                    <span>Reset ke Data Default Awal</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
