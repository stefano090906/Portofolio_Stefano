import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, MessageSquare, Send, User } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SpotlightCard } from './SpotlightCard';
import { BlurText } from './ReactBitsText';
import { SocialPlatformIcon } from './SocialPlatformIcon';
import { soundController } from '../utils/sound';

export interface GuestComment {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

export const GUESTBOOK_STORAGE_KEY = 'stefano_portfolio_guestbook_v1';

export const ContactSection: React.FC = () => {
  const { config } = usePortfolio();
  const { contact, socials } = config;
  const contactSocials = socials.filter((s) => s.showInContact);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderMsg, setSenderMsg] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const [comments, setComments] = useState<GuestComment[]>(() => {
    try {
      const saved = localStorage.getItem(GUESTBOOK_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GuestComment[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      {
        id: 'welcome-1',
        name: contact.defaultWelcomeName || 'Visitor',
        message:
          contact.defaultWelcomeMessage ||
          'Keren banget portofolio 3D Lanyard & Liquid Glass-nya! 🔥',
        createdAt: 'Baru saja',
      },
    ];
  });
  const [guestName, setGuestName] = useState('');
  const [guestComment, setGuestComment] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(comments));
    } catch {
      // ignore
    }
  }, [comments]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderMsg.trim()) return;
    soundController.playClick();

    const subject = encodeURIComponent(`Pesan Portfolio dari ${senderName.trim()}`);
    const body = encodeURIComponent(
      `Halo,\n\nNama: ${senderName.trim()}\nEmail: ${senderEmail.trim() || '-'}\n\nPesan:\n${senderMsg.trim()}`
    );
    window.location.href = `mailto:${contact.recipientEmail}?subject=${subject}&body=${body}`;

    setSentNotice(true);
    setSenderName('');
    setSenderEmail('');
    setSenderMsg('');
    window.setTimeout(() => setSentNotice(false), 4000);
  };

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestComment.trim()) return;
    soundController.playClick();

    const now = new Date();
    const formatted = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const newEntry: GuestComment = {
      id: `${Date.now()}`,
      name: guestName.trim(),
      message: guestComment.trim(),
      createdAt: formatted,
    };

    setComments((prev) => [newEntry, ...prev]);
    setGuestName('');
    setGuestComment('');
  };

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <h2 className="section-title-center">
          <BlurText key={contact.sectionTitle} text={contact.sectionTitle} />
        </h2>

        <div className={`contact-grid ${!contact.guestbookEnabled ? 'is-single-col' : ''}`}>
          {/* Left Card: Hubungi + Stacked Social Cards */}
          <SpotlightCard className="contact-left-card">
            <div className="contact-card-head">
              <h3 className="contact-blue-title">{contact.cardTitle}</h3>
              <p className="contact-sub">{contact.cardSubtitle}</p>
            </div>

            <form className="contact-form" onSubmit={handleContactSubmit}>
              <div className="form-field">
                <label htmlFor="contact-name">Nama</label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Nama lengkap kamu"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="email@contoh.com"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-msg">Pesan</label>
                <textarea
                  id="contact-msg"
                  rows={3}
                  placeholder="Tulis pesan kamu di sini..."
                  value={senderMsg}
                  onChange={(e) => setSenderMsg(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary-blue btn-full">
                <Send size={15} />
                <span>Kirim Pesan</span>
              </button>

              {sentNotice && (
                <div className="form-toast-ok">
                  <CheckCircle2 size={15} />
                  <span>Membuka aplikasi email menuju {contact.recipientEmail}</span>
                </div>
              )}
            </form>

            {contactSocials.length > 0 && (
              <>
                <div className="contact-divider" />
                <div className="contact-socials-stack">
                  {contactSocials.map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.url}
                      target={soc.platform === 'email' ? undefined : '_blank'}
                      rel={soc.platform === 'email' ? undefined : 'noopener noreferrer'}
                      className="social-stack-card"
                    >
                      <div className={`social-stack-icon is-${soc.platform}`}>
                        <SocialPlatformIcon platform={soc.platform} size={18} />
                      </div>
                      <div className="social-stack-meta">
                        <span className="social-stack-name">{soc.label}</span>
                        <span className="social-stack-handle">{soc.handle}</span>
                      </div>
                      <ArrowUpRight size={16} className="social-stack-arrow" />
                    </a>
                  ))}
                </div>
              </>
            )}
          </SpotlightCard>

          {/* Right Card: Komentar / Interactive Live Guestbook */}
          {contact.guestbookEnabled && (
            <SpotlightCard className="contact-right-card">
              <div className="guestbook-header">
                <div className="guestbook-title-row">
                  <MessageSquare size={18} className="text-blue-icon" />
                  <h3>
                    {contact.guestbookTitle} ({comments.length})
                  </h3>
                </div>
              </div>

              <form className="guestbook-form" onSubmit={handleGuestSubmit}>
                <div className="form-field">
                  <label htmlFor="guest-name">Nama</label>
                  <input
                    id="guest-name"
                    type="text"
                    placeholder="Masukkan nama kamu"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="guest-msg">Komentar</label>
                  <textarea
                    id="guest-msg"
                    rows={3}
                    placeholder="Tulis kesan atau pesan kamu di sini..."
                    value={guestComment}
                    onChange={(e) => setGuestComment(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-primary-blue">
                  <Send size={15} />
                  <span>Kirim Komentar</span>
                </button>
              </form>

              <div className="guestbook-list">
                {comments.map((item) => (
                  <div key={item.id} className="guestbook-item">
                    <div className="guestbook-avatar">
                      <User size={16} />
                    </div>
                    <div className="guestbook-content">
                      <div className="guestbook-meta">
                        <strong>{item.name}</strong>
                        <span>{item.createdAt}</span>
                      </div>
                      <p>{item.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          )}
        </div>
      </div>
    </section>
  );
};
