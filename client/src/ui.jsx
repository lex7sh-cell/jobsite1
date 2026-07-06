/* Дизайн-токени та спільні примітиви (перенесено з прототипу) */
import {
  Home, Search, Send, BarChart3, User, ArrowLeft, ArrowRight, ChevronRight, MapPin,
  Wallet, Sparkles, Clock, Eye, MessageCircle, Heart, RefreshCw, Bell, FileText,
  TrendingUp, TrendingDown, Gift, Shield, Plus, BookOpen, X, Sliders, Award,
  CheckCircle2, Globe, Mic, Camera, Trophy, Ticket, Package, Users, Star,
  ExternalLink, UserSearch, Briefcase, LayoutDashboard, MessageSquare, Download,
  UserPlus, Calendar, MoreHorizontal, Settings, Filter, Loader2, Edit3, Percent,
  DollarSign, Target, LogOut, Lock, Mail, Building2, Phone, Signal, Wifi,
} from "lucide-react";

export const L = {
  Home, Search, Send, BarChart3, User, ArrowLeft, ArrowRight, ChevronRight, MapPin,
  Wallet, Sparkles, Clock, Eye, MessageCircle, Heart, RefreshCw, Bell, FileText,
  TrendingUp, TrendingDown, Gift, Shield, Plus, BookOpen, X, Sliders, Award,
  CheckCircle2, Globe, Mic, Camera, Trophy, Ticket, Package, Users, Star,
  ExternalLink, UserSearch, Briefcase, LayoutDashboard, MessageSquare, Download,
  UserPlus, Calendar, MoreHorizontal, Settings, Filter, Loader2, Edit3, Percent,
  DollarSign, Target, LogOut, Lock, Mail, Building2, Phone, Signal, Wifi,
};

export const C = {
  yellow: "#FFD700", yellowBright: "#FFE94A", yellowMuted: "#FFF3B0",
  yellowLight: "#FFFCE8", yellowDark: "#E6C200",
  black: "#0A0A0A", ink: "#1A1A1A", gray90: "#262626", gray70: "#4A4A4A",
  gray50: "#737373", gray30: "#A3A3A3", gray15: "#D4D4D4", gray08: "#E5E5E5",
  gray04: "#F4F4F4", gray02: "#FAFAFA", white: "#FFFFFF",
  success: "#15803D", successLight: "#DCFCE7", danger: "#B91C1C", dangerLight: "#FEE2E2",
  info: "#1D4ED8", infoLight: "#DBEAFE", purple: "#7C3AED", purpleLight: "#EDE9FE",
};

export const SHADOW = {
  sm: "0 1px 2px rgba(0,0,0,0.04)", md: "0 2px 8px rgba(0,0,0,0.06)",
  lg: "0 8px 24px rgba(0,0,0,0.08)", xl: "0 16px 40px rgba(0,0,0,0.12)",
};

export const MESSENGER = {
  telegram: { name: "Telegram", icon: "Send", color: "#229ED9", link: h => `https://t.me/${h.replace(/^@/, "")}` },
  whatsapp: { name: "WhatsApp", icon: "Phone", color: "#25D366", link: h => `https://wa.me/${h.replace(/\D/g, "")}` },
  viber: { name: "Viber", icon: "Phone", color: "#7360F2", link: h => `viber://chat?number=%2B${h.replace(/\D/g, "")}` },
  signal: { name: "Signal", icon: "MessageCircle", color: "#3A76F0", link: h => `https://signal.me/#p/+${h.replace(/\D/g, "")}` },
};

export const inputStyle = {
  width: "100%", border: `2px solid ${C.gray08}`, borderRadius: 10, padding: "11px 13px",
  fontSize: 14, color: C.black, background: C.white, fontFamily: "inherit",
  transition: "border-color 0.15s",
};

export function CompanyLogo({ url, fb, size = 44, radius }) {
  return (
    <div style={{
      width: size, height: size,
      borderRadius: radius ?? (size > 48 ? 14 : 10),
      background: C.white, border: `1px solid ${C.gray08}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      overflow: "hidden", flexShrink: 0,
    }}>
      {url ? (
        <img src={url} alt={fb} style={{ width: size - 12, height: size - 12, objectFit: "contain" }}
          onError={e => {
            e.target.style.display = "none";
            const s = document.createElement("span");
            s.textContent = fb;
            s.style.cssText = `font-weight:800;font-size:${size * 0.32}px;color:${C.black};letter-spacing:-0.3px`;
            e.target.parentElement.appendChild(s);
          }} />
      ) : (
        <span style={{ fontWeight: 800, fontSize: size * 0.32, color: C.black, letterSpacing: -0.3 }}>{fb}</span>
      )}
    </div>
  );
}

export function Pill({ children, bg = C.gray04, color = C.gray70, bold, small }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4, background: bg, color,
      padding: small ? "2px 8px" : "3px 10px", borderRadius: 999,
      fontSize: small ? 10 : 11, fontWeight: bold ? 700 : 600,
      letterSpacing: 0.1, whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

export function Btn({ children, onClick, variant = "yellow", size = "md", full, disabled, leftIcon: LI, rightIcon: RI, type }) {
  const variants = {
    yellow: { bg: C.yellow, color: C.black, border: C.yellow },
    black: { bg: C.black, color: C.white, border: C.black },
    outline: { bg: C.white, color: C.black, border: C.black },
    ghost: { bg: "transparent", color: C.black, border: "transparent" },
  };
  const sizes = {
    sm: { padY: 7, padX: 14, font: 12, gap: 6, icon: 14 },
    md: { padY: 12, padX: 22, font: 14, gap: 8, icon: 16 },
    lg: { padY: 15, padX: 28, font: 15, gap: 9, icon: 18 },
  };
  const v = variants[variant], s = sizes[size];
  const cls = variant === "yellow" ? "btn-yellow" : variant === "black" ? "btn-black" : "btn-ghost";
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls + " hoverable"} style={{
      width: full ? "100%" : "auto", background: v.bg, color: v.color,
      border: `2px solid ${v.border}`, borderRadius: 10,
      padding: `${s.padY}px ${s.padX}px`, fontSize: s.font, fontWeight: 700,
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      gap: s.gap, letterSpacing: 0.1, opacity: disabled ? 0.5 : 1,
    }}>
      {LI && <LI size={s.icon} />}
      {children}
      {RI && <RI size={s.icon} />}
    </button>
  );
}

export function Card({ children, style, yellow, onClick, noBorder, padding = 18 }) {
  return (
    <div onClick={onClick} className={onClick ? "hoverable card-hover" : ""} style={{
      background: yellow ? C.yellow : C.white, borderRadius: 14, padding,
      border: noBorder ? "none" : (yellow ? "none" : `1px solid ${C.gray08}`),
      cursor: onClick ? "pointer" : "default", marginBottom: 12,
      ...style,
    }}>{children}</div>
  );
}

export function Switch({ on, onToggle }) {
  return (
    <button onClick={e => { e.stopPropagation(); onToggle(); }} style={{
      width: 42, height: 24, background: on ? C.black : C.gray15,
      border: "none", borderRadius: 999, padding: 3, cursor: "pointer",
      display: "flex", alignItems: "center", transition: "background 0.2s",
    }}>
      <div style={{
        width: 18, height: 18, background: on ? C.yellow : C.white,
        borderRadius: "50%", transform: `translateX(${on ? 18 : 0}px)`,
        transition: "transform 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
      }} />
    </button>
  );
}

export function Stat({ label, value, delta, icon: Icon, accent }) {
  return (
    <Card padding={18} style={{ marginBottom: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <span style={{ fontSize: 12, color: C.gray50, fontWeight: 600 }}>{label}</span>
        {Icon && (
          <div style={{ width: 30, height: 30, borderRadius: 8, background: accent || C.yellowLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon size={15} color={C.black} />
          </div>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: C.black, letterSpacing: -1, lineHeight: 1.1 }}>{value}</div>
      {delta && (
        <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: String(delta).startsWith("-") ? C.danger : C.success, fontWeight: 700 }}>
          {String(delta).startsWith("-") ? <L.TrendingDown size={12} /> : <L.TrendingUp size={12} />}
          {delta}
        </div>
      )}
    </Card>
  );
}

export function Field({ label, required, children, hint }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.gray90, marginBottom: 6, display: "flex", alignItems: "center", gap: 4 }}>
        {label} {required && <span style={{ color: C.danger }}>*</span>}
      </div>
      {children}
      {hint && <div style={{ fontSize: 11, color: C.gray50, marginTop: 4 }}>{hint}</div>}
    </div>
  );
}

export function JobChatButton({ chat, style }) {
  if (!chat?.enabled || !chat.handle) return null;
  const m = MESSENGER[chat.type] || MESSENGER.telegram;
  const Icon = L[m.icon] || L.MessageCircle;
  return (
    <a href={m.link(chat.handle)} target="_blank" rel="noopener noreferrer" className="hoverable" style={{
      display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
      background: C.black, color: C.white, borderRadius: 10,
      padding: "13px 16px", fontSize: 14, fontWeight: 800, textDecoration: "none",
      marginBottom: 10, ...style,
    }}>
      <Icon size={18} color={m.color} />
      <span>{chat.label || `Чат у ${m.name}`}</span>
      <L.ExternalLink size={14} style={{ opacity: 0.6 }} />
    </a>
  );
}
