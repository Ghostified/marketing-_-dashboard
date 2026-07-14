import React, { useState, useEffect } from "react";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, FunnelChart, Funnel, LabelList
} from "recharts";
import {
  LayoutGrid, Radio, ShieldCheck, Ear, Search, Pause, Copy, Archive,
  Mail, MessageSquare, MessageCircle, AlertTriangle, CheckCircle2, XCircle,
  ChevronRight, ArrowUpRight, ArrowDownRight, Newspaper, Globe2, BellRing, Bot,
  FlaskConical, Users, Trophy, SlidersHorizontal, Rss, Calendar, Clock, AlertOctagon
} from "lucide-react";

/* ---------------------------------------------------------------
   TOKENS
   bg-void #0B1119  panel #131B26  raised #1A2432  line #24303F
   ink #E7EBF0  ink-dim #8B97A8  ink-faint #57647A
   amber (signal) #D9A441   teal (email) #3FB8AF   violet (sms) #8B7FD6
   coral (whatsapp) #E2725B  danger #E2536B  ok #4FBE8E  info #5FA8E0
   Display: Space Grotesk   Body: Inter   Data: IBM Plex Mono
------------------------------------------------------------------*/

const FONT_ID = "cc-fonts";
function useFonts() {
  useEffect(() => {
    if (document.getElementById(FONT_ID)) return;
    const l = document.createElement("link");
    l.id = FONT_ID;
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap";
    document.head.appendChild(l);
  }, []);
}

const CHANNEL_COLOR = { Email: "#3FB8AF", SMS: "#8B7FD6", WhatsApp: "#E2725B" };
const SENTIMENT_COLOR = { Positive: "#4FBE8E", Neutral: "#8B97A8", Negative: "#E2536B" };
const mono = "'IBM Plex Mono', monospace";
const disp = "'Space Grotesk', sans-serif";

const fmt = (n) => (n == null ? "—" : n.toLocaleString());
const money = (n) => `KES ${(n / 1000).toFixed(0)}k`;

function ChannelIcon({ channel, size = 14 }) {
  const c = CHANNEL_COLOR[channel] || "#57647A";
  if (channel === "Email") return <Mail size={size} color={c} />;
  if (channel === "SMS") return <MessageSquare size={size} color={c} />;
  if (channel === "WhatsApp") return <MessageCircle size={size} color={c} />;
  return null;
}

function Card({ title, eyebrow, right, children, span }) {
  return (
    <div style={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 10, padding: "18px 20px", gridColumn: span ? `span ${span}` : undefined }}>
      {(title || eyebrow) && (
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            {eyebrow && <div style={{ fontFamily: mono, fontSize: 10, letterSpacing: 1.5, color: "#57647A", textTransform: "uppercase", marginBottom: 4 }}>{eyebrow}</div>}
            {title && <div style={{ fontFamily: disp, fontSize: 15, fontWeight: 600, color: "#E7EBF0" }}>{title}</div>}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

function ProgressRing({ pct, color, size = 46, label }) {
  const r = size / 2 - 4;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#1D2733" strokeWidth={4} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={4} fill="none"
          strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 10, fontWeight: 600, color: "#E7EBF0" }}>
        {label || `${Math.round(pct)}%`}
      </div>
    </div>
  );
}

/* ================= DATE RANGE FILTER (shared across every dashboard tab) ================= */

const DATE_RANGES = [
  { id: "7d", label: "7D", days: 7 },
  { id: "14d", label: "14D", days: 14 },
  { id: "30d", label: "30D", days: 30 },
  { id: "90d", label: "90D", days: 90 },
];

// How many points to plot for a given range, and whether to label them as days or weeks —
// keeps charts readable instead of rendering 90 individual bars.
function seriesLength(days) {
  if (days <= 14) return days;
  if (days <= 30) return 15;
  return 13;
}
function seriesPrefix(days) { return days <= 30 ? "D" : "W"; }
function scaleToRange(base, days, refDays = 30) { return Math.round(base * (days / refDays)); }

function genEngagementTrend(days) {
  const n = seriesLength(days), p = seriesPrefix(days);
  return Array.from({ length: n }).map((_, i) => ({
    wk: `${p}${i + 1}`,
    Email: 30 + Math.round(Math.sin(i / 2) * 6 + i * 0.4),
    SMS: 45 + Math.round(Math.cos(i / 2) * 5 + i * 0.2),
    WhatsApp: 55 + Math.round(Math.sin(i / 1.5) * 8 + i * 0.6),
  }));
}
function genMailgunSeries(days) {
  const n = seriesLength(days), p = seriesPrefix(days);
  return Array.from({ length: n }).map((_, i) => ({
    day: `${p}${i + 1}`,
    delivered: 4200 + Math.round(Math.sin(i / 2) * 400 + i * 60),
    opened: 1800 + Math.round(Math.cos(i / 2) * 200 + i * 30),
    clicked: 420 + Math.round(Math.sin(i / 1.7) * 60 + i * 6),
    complained: 4 + (i % 3),
  }));
}
function genQualityTrend(days) {
  const n = seriesLength(days), p = seriesPrefix(days);
  const dipFrom = Math.floor(n * 0.6);
  return Array.from({ length: n }).map((_, i) => ({
    day: `${p}${i + 1}`,
    score: 82 - Math.round(Math.sin(i / 3) * 6) - (i > dipFrom ? (i - dipFrom) * 2 : 0),
  }));
}
function genMentionTrend(days) {
  const n = seriesLength(days), p = seriesPrefix(days);
  const spikeFrom = Math.floor(n * 0.7);
  return Array.from({ length: n }).map((_, i) => ({
    day: `${p}${i + 1}`,
    Positive: 40 + Math.round(Math.sin(i / 2) * 12 + i * 1.1),
    Neutral: 60 + Math.round(Math.cos(i / 3) * 10),
    Negative: 12 + Math.round(Math.sin(i / 1.4) * 6 + (i > spikeFrom ? 8 : 0)),
  }));
}
function genRssIngestTrend(days) {
  const n = seriesLength(days), p = seriesPrefix(days);
  return Array.from({ length: n }).map((_, i) => ({
    day: `${p}${i + 1}`,
    matched: 60 + Math.round(Math.sin(i / 2) * 15 + i * 1.5),
    discarded: 220 + Math.round(Math.cos(i / 2) * 30 + i * 2),
  }));
}

function DateRangeFilter({ value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Calendar size={13} color="#57647A" />
      <div style={{ display: "flex", gap: 3, background: "#0F1620", border: "1px solid #1D2733", borderRadius: 8, padding: 3 }}>
        {DATE_RANGES.map((r) => (
          <button
            key={r.id}
            onClick={() => onChange(r)}
            style={{
              padding: "4px 11px", borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: "pointer",
              fontFamily: "Inter, sans-serif", border: "none",
              background: value.id === r.id ? "#D9A441" : "transparent",
              color: value.id === r.id ? "#0B1119" : "#8B97A8",
            }}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ================= MOCK DATA ================= */

const campaigns = [
  { id: "CMP-1042", name: "Q3 Savings Rate Push", channel: "Email", status: "Sending", sent: 128400, target: 210000, click: 8.7, spark: [22,28,25,34,31,38,41,39] },
  { id: "CMP-1041", name: "Loan Repayment Reminder", channel: "SMS", status: "Completed", sent: 84200, target: 84200, click: 12.4, spark: [40,42,44,48,50,49,52,56] },
  { id: "CMP-1039", name: "Branch Complaint Follow-up", channel: "WhatsApp", status: "Scheduled", sent: 0, target: 32000, click: null, spark: [0,0,0,0,0,0,0,0] },
  { id: "CMP-1037", name: "Diaspora Account Offer", channel: "Email", status: "Paused", sent: 51200, target: 140000, click: 5.9, spark: [30,29,27,24,20,18,16,15] },
  { id: "CMP-1035", name: "Fraud Alert Broadcast", channel: "SMS", status: "Failed", sent: 4300, target: 60000, click: 2.1, spark: [10,8,6,4,3,2,2,1] },
  { id: "CMP-1033", name: "Welcome Series — New Accounts", channel: "WhatsApp", status: "Sending", sent: 9800, target: 18000, click: 18.9, spark: [12,18,22,28,35,40,44,49] },
];
const statusStyle = {
  Draft: { c: "#57647A", bg: "rgba(87,100,122,0.15)" }, Scheduled: { c: "#8B7FD6", bg: "rgba(139,127,214,0.15)" },
  Sending: { c: "#D9A441", bg: "rgba(217,164,65,0.15)" }, Completed: { c: "#4FBE8E", bg: "rgba(79,190,142,0.15)" },
  Paused: { c: "#8B97A8", bg: "rgba(139,151,168,0.15)" }, Failed: { c: "#E2536B", bg: "rgba(226,83,107,0.15)" },
};

const TOTAL_SENDS_BASE_30D = 298400;
const kpis = [
  { label: "Avg engagement rate", value: "8.9%", delta: -1.2, up: false },
  { label: "Active campaigns", value: "14", delta: 2, up: true },
];

const channelMix = [
  { name: "Email", value: 44 }, { name: "SMS", value: 33 }, { name: "WhatsApp", value: 23 },
];

const funnelData = [
  { name: "Sent", value: 298400, fill: "#8B7FD6" },
  { name: "Delivered", value: 284900, fill: "#5FA8E0" },
  { name: "Opened / Read", value: 168200, fill: "#3FB8AF" },
  { name: "Clicked", value: 41900, fill: "#D9A441" },
];

// day x hour engagement heatmap (0-100)
const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const hours = ["6a","10a","2p","6p","10p","2a"];
const heat = days.map((d, di) => hours.map((h, hi) => {
  const base = 30 + Math.sin(di + hi) * 20 + (hi === 2 || hi === 3 ? 25 : 0);
  return Math.max(5, Math.min(95, Math.round(base + (di < 5 ? 10 : -10))));
}));
function heatColor(v) {
  // amber scale
  const alpha = 0.12 + (v / 100) * 0.85;
  return `rgba(217,164,65,${alpha.toFixed(2)})`;
}

const channelCompare = [
  { metric: "Delivery", Email: 98.4, SMS: 96.1, WhatsApp: 99.2 },
  { metric: "Open/Read", Email: 38.7, SMS: 0, WhatsApp: 71.3 },
  { metric: "Click", Email: 7.9, SMS: 11.2, WhatsApp: 16.4 },
];

// ---- Deliverability: Mailgun (Email) ----
const bounceData = [{ name: "Invalid mailbox", value: 412 }, { name: "Full inbox", value: 88 }, { name: "Blocked", value: 156 }, { name: "Domain error", value: 61 }];
const bounceColors = ["#E2536B", "#D9A441", "#8B7FD6", "#57647A"];
const inboxPlacement = [
  { isp: "Gmail", inbox: 91.2, promo: 6.4, spam: 2.4 }, { isp: "Outlook", inbox: 88.7, promo: 0, spam: 11.3 },
  { isp: "Yahoo", inbox: 84.1, promo: 0, spam: 15.9 }, { isp: "Corporate", inbox: 95.6, promo: 0, spam: 4.4 },
];
const authStatus = [{ name: "SPF", ok: true }, { name: "DKIM", ok: true }, { name: "DMARC", ok: false }];
// Mailgun Suppressions API
const suppressionBreakdown = [{ type: "Bounces", count: 717 }, { type: "Complaints", count: 96 }, { type: "Unsubscribes", count: 1340 }];
// Dedicated / shared IP pool reputation (Mailgun sending IPs)
const ipPools = [
  { pool: "Shared Pool A", reputation: 92, volume: "62%" },
  { pool: "Dedicated IP 198.61.x.14", reputation: 88, volume: "31%" },
  { pool: "Dedicated IP 198.61.x.15", reputation: 79, volume: "7%" },
];
// SMTP response code breakdown from Mailgun logs
const smtpCodes = [
  { code: "550 5.1.1", reason: "Invalid mailbox", count: 412 },
  { code: "421 4.7.0", reason: "Temp deferral — greylisting", count: 188 },
  { code: "554 5.7.1", reason: "Blocked — spam policy", count: 96 },
  { code: "552 5.2.2", reason: "Mailbox full", count: 88 },
];
// Mailgun Events API-style raw feed
const mailgunEvents = [
  { time: "11:04:12", recipient: "j***@gmail.com", event: "clicked", detail: "CTA: View statement" },
  { time: "11:03:58", recipient: "a***@outlook.com", event: "opened", detail: "Apple MPP proxy" },
  { time: "11:03:41", recipient: "s***@yahoo.com", event: "failed", detail: "550 5.1.1 invalid mailbox" },
  { time: "11:03:20", recipient: "m***@corp.co.ke", event: "complained", detail: "FBL: Yahoo feedback loop" },
  { time: "11:02:55", recipient: "d***@gmail.com", event: "delivered", detail: "250 OK" },
];
const eventColor = { delivered: "#4FBE8E", opened: "#3FB8AF", clicked: "#D9A441", failed: "#E2536B", complained: "#E2536B", unsubscribed: "#8B97A8" };

// ---- Deliverability: Infobip (SMS) ----
const carrierData = [
  { carrier: "Safaricom", success: 98.9 }, { carrier: "Airtel", success: 96.2 },
  { carrier: "Telkom", success: 92.4 }, { carrier: "Int'l Gray Route", success: 81.7 },
];
const numberHealth = [{ name: "Valid", value: 92.4 }, { name: "Invalid", value: 4.1 }, { name: "Deactivated", value: 3.5 }];
const numberHealthColors = ["#4FBE8E", "#D9A441", "#E2536B"];
// Infobip DLR status distribution
const dlrStatus = [
  { status: "DELIVERED", value: 78400 }, { status: "PENDING", value: 2100 },
  { status: "EXPIRED", value: 980 }, { status: "REJECTED", value: 610 }, { status: "UNDELIVERABLE", value: 1230 },
];
const dlrColors = { DELIVERED: "#4FBE8E", PENDING: "#D9A441", EXPIRED: "#8B97A8", REJECTED: "#E2536B", UNDELIVERABLE: "#E2725B" };
// MCC/MNC network-level breakdown (Infobip Logs/Reports API)
const networkBreakdown = [
  { country: "Kenya", network: "Safaricom (639 02)", sent: 41200, deliveredPct: 98.9, latencyMs: 1200, cost: 0.85 },
  { country: "Kenya", network: "Airtel (639 03)", sent: 18400, deliveredPct: 96.2, latencyMs: 1800, cost: 0.85 },
  { country: "Uganda", network: "MTN (641 01)", sent: 9800, deliveredPct: 94.1, latencyMs: 2400, cost: 1.10 },
  { country: "Int'l", network: "Gray route aggregator", sent: 5200, deliveredPct: 81.7, latencyMs: 6100, cost: 1.60 },
];
// Delivery latency histogram
const latencyHistogram = [
  { bucket: "<1s", count: 34200 }, { bucket: "1–3s", count: 28900 }, { bucket: "3–10s", count: 12400 },
  { bucket: "10–30s", count: 3100 }, { bucket: ">30s", count: 900 },
];
// Encoding / concatenation cost impact
const encodingBreakdown = [
  { type: "GSM-7, single part (160 char)", pct: 61, mult: "1×" },
  { type: "GSM-7, concatenated (2–3 parts)", pct: 27, mult: "2–3×" },
  { type: "UCS-2 / Unicode (emoji, local script)", pct: 12, mult: "3×+" },
];

// ---- Deliverability: Meta WhatsApp Business Cloud API ----
const waFunnel = [{ stage: "Sent", value: 32000 }, { stage: "Delivered", value: 31210 }, { stage: "Read", value: 24870 }, { stage: "Replied", value: 5920 }];
const waQuality = { label: "Yellow", score: 68 };
// Messaging tier — unique conversations per rolling 24h vs Meta's tier cap
const messagingTier = { current: 8400, cap: 10000, tier: "Tier 2 (10K)" };
// Quality rating trend (Green/Yellow/Red) over time
// Conversation category × pricing model (Meta conversation-based pricing)
const conversationPricing = [
  { category: "Marketing", businessInitiated: 4200, userInitiated: 0 },
  { category: "Utility", businessInitiated: 1800, userInitiated: 300 },
  { category: "Authentication", businessInitiated: 900, userInitiated: 0 },
  { category: "Service", businessInitiated: 0, userInitiated: 2600 },
];
// Template performance / approval status
const templateTable = [
  { template: "branch_complaint_ack", category: "Utility", status: "Approved", quality: 91 },
  { template: "savings_rate_promo_v2", category: "Marketing", status: "Approved", quality: 74 },
  { template: "otp_verification", category: "Authentication", status: "Approved", quality: 96 },
  { template: "diaspora_offer_q3", category: "Marketing", status: "Rejected", quality: 0 },
  { template: "welcome_series_01", category: "Utility", status: "Pending review", quality: 0 },
];
// Meta error codes from message status webhooks
const waErrorCodes = [
  { code: "131047", desc: "Re-engagement message — 24h window expired", count: 340 },
  { code: "131026", desc: "Message undeliverable", count: 118 },
  { code: "132000", desc: "Template parameter mismatch", count: 42 },
];

// ---- A/B Testing Hub ----
// One variable per test, per stakeholder requirement. Scope: SMS & Email (channels in active use for testing).
const abTests = [
  {
    id: "AB-014", name: "Q3 Savings Rate — Subject Line", channel: "Email", variable: "Subject line",
    status: "Complete", sampleSize: 20000, totalAudience: 210000, confidence: 96,
    variants: [
      { label: "A — \u201CBoost your savings today\u201D", open: 34.2, click: 6.1 },
      { label: "B — \u201CYour new rate is live\u201D", open: 41.7, click: 8.9 },
    ],
    winner: "B", businessOutcome: "+180 card applications attributed",
  },
  {
    id: "AB-013", name: "Loan Repayment — CTA Wording", channel: "SMS", variable: "CTA wording",
    status: "Running", sampleSize: 8000, totalAudience: 84200, confidence: 71,
    variants: [
      { label: "A — \u201CPay now\u201D", click: 9.2, response: 4.1, conv: 2.0 },
      { label: "B — \u201CSettle your balance\u201D", click: 11.8, response: 5.6, conv: 2.6 },
    ],
    winner: null, businessOutcome: "Pending — 6 days remaining",
  },
  {
    id: "AB-012", name: "Diaspora Offer — Positioning", channel: "Email", variable: "Offer positioning (discount- vs benefit-led)",
    status: "Draft", sampleSize: 15000, totalAudience: 140000, confidence: null,
    variants: [{ label: "A — Discount-led" }, { label: "B — Benefit-led" }],
    winner: null, businessOutcome: "Not started",
  },
  {
    id: "AB-011", name: "Card Activation — Send Time", channel: "SMS", variable: "Send time (day/time of delivery)",
    status: "Complete", sampleSize: 6000, totalAudience: 60000, confidence: 99,
    variants: [
      { label: "A — 9:00am", click: 14.1, response: 7.2, conv: 3.8 },
      { label: "B — 6:30pm", click: 19.4, response: 10.1, conv: 5.2 },
    ],
    winner: "B", businessOutcome: "+64 card activations attributed",
  },
];
// Winning-criteria weighting, configured by Marketing before launch — differs by channel per stakeholder input
const winningCriteria = {
  Email: [{ metric: "Open rate", weight: 45 }, { metric: "Click-through rate", weight: 55 }],
  SMS: [{ metric: "Link clicks", weight: 25 }, { metric: "Response / action rate", weight: 35 }, { metric: "Conversion rate", weight: 40 }],
};
const businessOutcomes = ["Card applications", "Loan applications", "Digital channel adoption", "Transactions completed"];

// Compliance
const consentByChannel = [
  { channel: "Email", confirmed: 71, single: 22, none: 7 }, { channel: "SMS", confirmed: 64, single: 30, none: 6 },
  { channel: "WhatsApp", confirmed: 58, single: 34, none: 8 },
];
const optOutFeed = [
  { time: "10:42", contact: "•••3821", channel: "SMS", reason: "STOP keyword" },
  { time: "10:39", contact: "•••9012", channel: "Email", reason: "Unsubscribe link" },
  { time: "10:33", contact: "•••4477", channel: "WhatsApp", reason: "Blocked business" },
  { time: "10:29", contact: "•••2290", channel: "Email", reason: "Spam complaint" },
  { time: "10:18", contact: "•••8834", channel: "SMS", reason: "Unsubscribe keyword" },
];
const suppression = { global: 18420, email: 9210, sms: 6110, whatsapp: 3100, conflicts: 214 };

// Social listening
const sentimentBreakdown = [{ name: "Positive", value: 52 }, { name: "Neutral", value: 33 }, { name: "Negative", value: 15 }];
const platformBreakdown = [
  { platform: "Facebook", mentions: 2140 }, { platform: "X", mentions: 3380 }, { platform: "LinkedIn", mentions: 610 },
  { platform: "TikTok", mentions: 1470 }, { platform: "Instagram", mentions: 1890 }, { platform: "YouTube comments", mentions: 740 },
  { platform: "News sites", mentions: 980 }, { platform: "Blogs", mentions: 410 }, { platform: "Forums", mentions: 560 }, { platform: "Review sites", mentions: 330 },
].sort((a, b) => b.mentions - a.mentions);
const topMentions = [
  { time: "11:02", platform: "X", author: "@nairobi_fin", sentiment: "Negative", location: "Nairobi, KE", snippet: "Long queue at the branch again, third time this month...", via: "Brandwatch" },
  { time: "10:47", platform: "News sites", author: "Business Daily", sentiment: "Neutral", location: "Kenya", snippet: "Coverage of the bank's Q2 earnings call and outlook...", via: "RSS pipeline", contentStatus: "full" },
  { time: "10:31", platform: "Instagram", author: "@diaspora_kenya", sentiment: "Positive", location: "London, UK", snippet: "Finally a bank that makes diaspora transfers painless...", via: "Brandwatch" },
  { time: "10:12", platform: "Forums", author: "reddit u/kenyanfinance", sentiment: "Neutral", location: "Unknown", snippet: "Thread comparing savings rates across local banks...", via: "RSS pipeline", contentStatus: "full" },
  { time: "09:58", platform: "TikTok", author: "@moneytalks254", sentiment: "Positive", location: "Mombasa, KE", snippet: "Walkthrough of the new mobile onboarding flow, smooth...", via: "Brandwatch" },
  { time: "09:41", platform: "Blogs", author: "Money254", sentiment: "Positive", location: "Kenya", snippet: "Comparing savings account rates across five local banks...", via: "RSS pipeline", contentStatus: "partial" },
];
const keywordTracker = [
  { keyword: "Brand name", type: "Always-on", mentions: 4210, sentiment: 61 },
  { keyword: "Executive names", type: "Always-on", mentions: 380, sentiment: 74 },
  { keyword: "#SavingsRatePush", type: "Campaign", mentions: 920, sentiment: 58 },
  { keyword: "Branch Complaints", type: "Incident", mentions: 640, sentiment: 22 },
  { keyword: "Competitor X", type: "Competitor", mentions: 1310, sentiment: 49 },
];
const jurisdiction = [
  { country: "Kenya", pct: 61 }, { country: "Uganda", pct: 12 }, { country: "Tanzania", pct: 9 }, { country: "Rwanda", pct: 5 }, { country: "International / diaspora", pct: 13 },
];
const shareOfVoice = [{ name: "Us", value: 34 }, { name: "Competitor X", value: 28 }, { name: "Competitor Y", value: 21 }, { name: "Others", value: 17 }];
const sovColors = ["#D9A441", "#8B7FD6", "#5FA8E0", "#57647A"];

// ---- RSS Feed Integration (news, blogs, forums ingestion pipeline) ----
const pipelineStages = [
  { label: "RSS sources", detail: "News, blogs, forums" },
  { label: "Polling worker", detail: "Every 15 min, per source" },
  { label: "Content hydration", detail: "Fetches full article text" },
  { label: "Keyword matching", detail: "Matches keyword list / query" },
  { label: "Storage + alerting", detail: "Persists article, notifies" },
];
const rssSources = [
  { name: "Daily Nation", type: "News", interval: 15, lastPoll: "2 min ago", failures: 0, status: "Healthy" },
  { name: "The Standard", type: "News", interval: 15, lastPoll: "3 min ago", failures: 0, status: "Healthy" },
  { name: "The Star", type: "News", interval: 15, lastPoll: "41 min ago", failures: 4, status: "Down" },
  { name: "Citizen Digital", type: "News", interval: 15, lastPoll: "5 min ago", failures: 0, status: "Healthy" },
  { name: "Business Daily", type: "News", interval: 30, lastPoll: "12 min ago", failures: 1, status: "Degraded" },
  { name: "Reddit Kenya /new/", type: "Forum", interval: 10, lastPoll: "1 min ago", failures: 0, status: "Healthy" },
  { name: "KenyaTalk forum", type: "Forum", interval: 30, lastPoll: "58 min ago", failures: 5, status: "Down" },
  { name: "Money254 blog", type: "Blog", interval: 60, lastPoll: "22 min ago", failures: 0, status: "Healthy" },
];
const rssStatusColor = { Healthy: "#4FBE8E", Degraded: "#D9A441", Down: "#E2536B" };
const contentStatusBreakdown = [{ name: "Full", value: 71 }, { name: "Partial", value: 21 }, { name: "Snippet only", value: 8 }];
const contentStatusColors = ["#4FBE8E", "#D9A441", "#8B97A8"];
const languageBreakdown = [{ name: "English", value: 58 }, { name: "Swahili", value: 27 }, { name: "Sheng / code-switched", value: 15 }];
const languageColors = ["#3FB8AF", "#D9A441", "#8B7FD6"];
const recentArticles = [
  { title: "DTB reports strong Q2 growth amid rate hikes", source: "Business Daily", matched: ["DTB", "earnings"], location: "title", status: "full", lang: "English", latencyMin: 8 },
  { title: "Je, benki zinazidi kutoza riba kubwa?", source: "KenyaTalk forum", matched: ["riba", "benki"], location: "body", status: "partial", lang: "Swahili", latencyMin: 14 },
  { title: "Long queues reported at DTB branch in Westlands", source: "Reddit Kenya /new/", matched: ["DTB", "branch"], location: "body", status: "full", lang: "English", latencyMin: 5 },
  { title: "Banking sector outlook 2026 [Prime]", source: "Business Daily Prime", matched: ["banking sector"], location: "summary", status: "snippet_only", lang: "English", latencyMin: 19 },
  { title: "Diaspora remittance fees compared across banks", source: "Money254 blog", matched: ["diaspora", "remittance"], location: "title", status: "full", lang: "English", latencyMin: 11 },
];
const rssLatencyBudget = { current: 12, ceiling: 20 };

/* ================= OVERVIEW ================= */

function KpiCard({ k }) {
  const color = k.up ? "#4FBE8E" : "#E2536B";
  return (
    <Card>
      <div style={{ fontSize: 10.5, color: "#57647A", marginBottom: 6 }}>{k.label}</div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div style={{ fontFamily: mono, fontSize: 22, fontWeight: 600 }}>{k.value}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 3, color, fontSize: 11, fontFamily: mono }}>
          {k.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{Math.abs(k.delta)}%
        </div>
      </div>
    </Card>
  );
}

function OverviewTab({ dateRange, onChangeRange }) {
  const [query, setQuery] = useState("");
  const filtered = campaigns.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.id.includes(query));
  const totalSends = scaleToRange(TOTAL_SENDS_BASE_30D, dateRange.days);
  const trend = React.useMemo(() => genEngagementTrend(dateRange.days), [dateRange.days]);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <DateRangeFilter value={dateRange} onChange={onChangeRange} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        <KpiCard k={{ label: `Total sends (${dateRange.days}d)`, value: totalSends.toLocaleString(), delta: 12.4, up: true }} />
        {kpis.map((k) => <KpiCard key={k.label} k={k} />)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <Card
          eyebrow="Single pane of glass"
          title="Active campaigns"
          right={
            <div style={{ position: "relative" }}>
              <Search size={13} color="#57647A" style={{ position: "absolute", left: 9, top: 8 }} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or ID"
                style={{ background: "#0B1119", border: "1px solid #24303F", borderRadius: 6, padding: "6px 10px 6px 28px", fontSize: 12.5, color: "#E7EBF0", width: 190, fontFamily: "Inter, sans-serif" }} />
            </div>
          }
        >
          <div style={{ display: "grid", gap: 8 }}>
            {filtered.map((c) => {
              const pct = c.target ? (c.sent / c.target) * 100 : 0;
              return (
                <div key={c.id} style={{ display: "grid", gridTemplateColumns: "auto 1.5fr 46px 90px auto auto", alignItems: "center", gap: 12, padding: "10px 12px", background: "#0F1620", border: "1px solid #1D2733", borderRadius: 8 }}>
                  <ChannelIcon channel={c.channel} size={15} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#E7EBF0" }}>{c.name}</div>
                    <div style={{ fontFamily: mono, fontSize: 10.5, color: "#57647A" }}>{c.id}</div>
                  </div>
                  <ProgressRing pct={pct} color={CHANNEL_COLOR[c.channel]} size={40} label={`${Math.round(pct)}%`} />
                  <span style={{ fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 20, width: "fit-content", color: statusStyle[c.status].c, background: statusStyle[c.status].bg }}>{c.status}</span>
                  <div style={{ fontSize: 11, fontFamily: mono, color: "#8B97A8" }}>{c.click != null ? `${c.click}% click` : "—"}</div>
                  <div style={{ display: "flex", gap: 6, color: "#57647A" }}>
                    <Pause size={13} style={{ cursor: "pointer" }} /><Copy size={13} style={{ cursor: "pointer" }} /><Archive size={13} style={{ cursor: "pointer" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card eyebrow="Channel mix" title="Share of sends">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={channelMix} dataKey="value" nameKey="name" innerRadius={42} outerRadius={72} paddingAngle={3}>
                {channelMix.map((c) => <Cell key={c.name} fill={CHANNEL_COLOR[c.name]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 16 }}>
        <Card eyebrow="Engagement path" title="Cross-channel funnel">
          <ResponsiveContainer width="100%" height={230}>
            <FunnelChart>
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Funnel dataKey="value" data={funnelData} isAnimationActive={false}>
                <LabelList position="right" dataKey="name" fill="#8B97A8" stroke="none" fontSize={11} />
                <LabelList position="left" dataKey="value" fill="#E7EBF0" stroke="none" fontSize={11} formatter={fmt} />
              </Funnel>
            </FunnelChart>
          </ResponsiveContainer>
        </Card>

        <Card eyebrow="Send time optimization" title="Engagement heatmap — day × hour">
          <div style={{ display: "grid", gridTemplateColumns: "34px repeat(6,1fr)", gap: 4 }}>
            <div />
            {hours.map((h) => <div key={h} style={{ fontSize: 9.5, color: "#57647A", textAlign: "center" }}>{h}</div>)}
            {days.map((d, di) => (
              <React.Fragment key={d}>
                <div style={{ fontSize: 9.5, color: "#57647A", display: "flex", alignItems: "center" }}>{d}</div>
                {heat[di].map((v, hi) => (
                  <div key={hi} title={`${v}`} style={{ height: 22, borderRadius: 4, background: heatColor(v), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 8.5, color: v > 60 ? "#0B1119" : "#8B97A8" }}>{v}</div>
                ))}
              </React.Fragment>
            ))}
          </div>
          <div style={{ fontSize: 9.5, color: "#57647A", marginTop: 8 }}>Darker = higher engagement. Best window: Tue–Thu, 2–6pm.</div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card eyebrow="Cross-channel comparison" title="Normalized KPI benchmark">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={channelCompare}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" vertical={false} />
              <XAxis dataKey="metric" tick={{ fill: "#8B97A8", fontSize: 11 }} axisLine={{ stroke: "#24303F" }} tickLine={false} />
              <YAxis tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
              <Bar dataKey="Email" fill={CHANNEL_COLOR.Email} radius={[3, 3, 0, 0]} />
              <Bar dataKey="SMS" fill={CHANNEL_COLOR.SMS} radius={[3, 3, 0, 0]} />
              <Bar dataKey="WhatsApp" fill={CHANNEL_COLOR.WhatsApp} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card eyebrow="Historical trend" title={`Engagement score, last ${dateRange.days} days`}>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" vertical={false} />
              <XAxis dataKey="wk" tick={{ fill: "#57647A", fontSize: 10 }} axisLine={{ stroke: "#24303F" }} tickLine={false} />
              <YAxis tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
              <Line type="monotone" dataKey="Email" stroke={CHANNEL_COLOR.Email} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="SMS" stroke={CHANNEL_COLOR.SMS} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="WhatsApp" stroke={CHANNEL_COLOR.WhatsApp} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

/* ================= DELIVERABILITY ================= */

function MiniBar({ pct, color }) {
  return <div style={{ height: 5, background: "#1D2733", borderRadius: 3 }}><div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 3 }} /></div>;
}

function DeliverabilityTab({ dateRange, onChangeRange }) {
  const [sub, setSub] = useState("Email");
  const subs = ["Email", "SMS", "WhatsApp"];
  const mailgunSeries = React.useMemo(() => genMailgunSeries(dateRange.days), [dateRange.days]);
  const qualitySeries = React.useMemo(() => genQualityTrend(dateRange.days), [dateRange.days]);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {subs.map((s) => (
            <button key={s} onClick={() => setSub(s)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 20, fontSize: 12.5, fontWeight: 500, cursor: "pointer", fontFamily: "Inter, sans-serif", border: `1px solid ${sub === s ? CHANNEL_COLOR[s] : "#24303F"}`, background: sub === s ? `${CHANNEL_COLOR[s]}22` : "transparent", color: sub === s ? CHANNEL_COLOR[s] : "#8B97A8" }}>
              <ChannelIcon channel={s} size={13} /> {s}
            </button>
          ))}
        </div>
        <DateRangeFilter value={dateRange} onChange={onChangeRange} />
      </div>

      {sub === "Email" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ fontSize: 10, color: "#57647A", fontFamily: mono, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4FBE8E", display: "inline-block" }} /> Source: Mailgun Stats, Events & Suppressions API
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
            <Card eyebrow="Stats API · time series" title={`Delivered vs opened vs clicked vs complained, last ${dateRange.days} days`}>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={mailgunSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: "#57647A", fontSize: 10 }} axisLine={{ stroke: "#24303F" }} tickLine={false} />
                  <YAxis tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
                  <Area type="monotone" dataKey="delivered" stroke="#4FBE8E" fill="#4FBE8E" fillOpacity={0.15} strokeWidth={2} />
                  <Area type="monotone" dataKey="opened" stroke="#3FB8AF" fill="#3FB8AF" fillOpacity={0.15} strokeWidth={2} />
                  <Area type="monotone" dataKey="clicked" stroke="#D9A441" fill="#D9A441" fillOpacity={0.2} strokeWidth={2} />
                  <Area type="monotone" dataKey="complained" stroke="#E2536B" fill="#E2536B" fillOpacity={0.4} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card eyebrow="Bounce analytics" title="Bounce reason breakdown">
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie data={bounceData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                    {bounceData.map((_, i) => <Cell key={i} fill={bounceColors[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                  <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            <Card eyebrow="Suppressions API" title="Suppression list growth">
              <div style={{ display: "grid", gap: 12 }}>
                {suppressionBreakdown.map((s) => (
                  <div key={s.type}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
                      <span style={{ color: "#8B97A8" }}>{s.type}</span>
                      <span style={{ fontFamily: mono, color: "#E7EBF0" }}>{fmt(s.count)}</span>
                    </div>
                    <MiniBar pct={(s.count / 1340) * 100} color={s.type === "Complaints" ? "#E2536B" : s.type === "Bounces" ? "#D9A441" : "#8B7FD6"} />
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 9.5, color: "#57647A", marginTop: 12 }}>Auto-synced to Mailgun's suppression list; propagated to global suppression on write.</div>
            </Card>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card eyebrow="Reputation & IP pools" title="Sending IP / domain health">
              <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 16 }}>
                <div><div style={{ fontFamily: mono, fontSize: 28, fontWeight: 600, color: "#4FBE8E" }}>87</div><div style={{ fontSize: 10.5, color: "#57647A" }}>domain reputation /100</div></div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8B97A8", marginBottom: 4 }}><span>Spam complaint rate</span><span style={{ color: "#D9A441", fontFamily: mono }}>0.08%</span></div>
                  <MiniBar pct={80} color="#D9A441" />
                  <div style={{ fontSize: 9.5, color: "#57647A", marginTop: 2 }}>Threshold 0.1% — approaching limit</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                {authStatus.map((a) => (<div key={a.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, color: a.ok ? "#4FBE8E" : "#E2536B" }}>{a.ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />} {a.name}</div>))}
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                {ipPools.map((p) => (
                  <div key={p.pool} style={{ display: "grid", gridTemplateColumns: "1.4fr 50px 50px", gap: 8, fontSize: 11, padding: "6px 8px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
                    <span style={{ color: "#8B97A8", fontFamily: mono, fontSize: 10 }}>{p.pool}</span>
                    <span style={{ color: p.reputation > 85 ? "#4FBE8E" : "#D9A441", fontFamily: mono }}>{p.reputation}</span>
                    <span style={{ color: "#57647A", fontFamily: mono }}>{p.volume}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card eyebrow="Logs · SMTP response codes" title="Failure breakdown by response code">
              <div style={{ display: "grid", gap: 6 }}>
                {smtpCodes.map((c) => (
                  <div key={c.code} style={{ display: "grid", gridTemplateColumns: "80px 1fr 50px", gap: 10, fontSize: 11, padding: "7px 9px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
                    <span style={{ fontFamily: mono, color: "#D9A441" }}>{c.code}</span>
                    <span style={{ color: "#8B97A8" }}>{c.reason}</span>
                    <span style={{ fontFamily: mono, color: "#E7EBF0", textAlign: "right" }}>{c.count}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card eyebrow="Inbox placement" title="ISP-level delivery">
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={inboxPlacement} layout="vertical" stackOffset="expand">
                <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="isp" tick={{ fill: "#8B97A8", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
                <Bar dataKey="inbox" stackId="a" fill="#4FBE8E" name="Inbox" />
                <Bar dataKey="promo" stackId="a" fill="#D9A441" name="Promotions" />
                <Bar dataKey="spam" stackId="a" fill="#E2536B" name="Spam folder" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card eyebrow="Events API" title="Live event feed">
            <div style={{ display: "grid", gap: 6 }}>
              {mailgunEvents.map((e, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "70px 130px auto 1fr", gap: 10, fontSize: 11.5, padding: "7px 9px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
                  <span style={{ fontFamily: mono, color: "#57647A" }}>{e.time}</span>
                  <span style={{ fontFamily: mono, color: "#8B97A8" }}>{e.recipient}</span>
                  <span style={{ fontSize: 9.5, fontWeight: 600, padding: "2px 8px", borderRadius: 20, color: eventColor[e.event], background: `${eventColor[e.event]}22`, width: "fit-content" }}>{e.event}</span>
                  <span style={{ color: "#8B97A8" }}>{e.detail}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {sub === "SMS" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ fontSize: 10, color: "#57647A", fontFamily: mono, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#8B7FD6", display: "inline-block" }} /> Source: Infobip DLR, Logs/Reports & Number Lookup (HLR) API
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card eyebrow="Delivery reports (DLR)" title="Status distribution">
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie data={dlrStatus} dataKey="value" nameKey="status" innerRadius={45} outerRadius={75} paddingAngle={3}>
                    {dlrStatus.map((d) => <Cell key={d.status} fill={dlrColors[d.status]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                  <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 10.5, color: "#8B97A8" }} />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            <Card eyebrow="Number Lookup (HLR)" title="Validation status">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={numberHealth} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                    {numberHealth.map((_, i) => <Cell key={i} fill={numberHealthColors[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                  <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <Card eyebrow="Logs / Reports API" title="Network (MCC/MNC) delivery breakdown">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr 70px 70px 70px", gap: 10, fontSize: 10.5, color: "#57647A", padding: "0 9px 8px", fontFamily: mono }}>
              <span>COUNTRY</span><span>NETWORK</span><span>SENT</span><span>DELIVERED</span><span>LATENCY</span>
            </div>
            <div style={{ display: "grid", gap: 6 }}>
              {networkBreakdown.map((n) => (
                <div key={n.network} style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr 70px 70px 70px", gap: 10, fontSize: 11.5, padding: "8px 9px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
                  <span style={{ color: "#8B97A8" }}>{n.country}</span>
                  <span style={{ color: "#E7EBF0", fontFamily: mono, fontSize: 10.5 }}>{n.network}</span>
                  <span style={{ fontFamily: mono, color: "#8B97A8" }}>{fmt(n.sent)}</span>
                  <span style={{ fontFamily: mono, color: n.deliveredPct > 95 ? "#4FBE8E" : n.deliveredPct > 90 ? "#D9A441" : "#E2536B" }}>{n.deliveredPct}%</span>
                  <span style={{ fontFamily: mono, color: "#57647A" }}>{n.latencyMs}ms</span>
                </div>
              ))}
            </div>
          </Card>

          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16 }}>
            <Card eyebrow="Delivery latency" title="Time-to-acknowledgment distribution">
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={latencyHistogram}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" vertical={false} />
                  <XAxis dataKey="bucket" tick={{ fill: "#8B97A8", fontSize: 11 }} axisLine={{ stroke: "#24303F" }} tickLine={false} />
                  <YAxis tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="count" fill={CHANNEL_COLOR.SMS} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card eyebrow="Encoding & concatenation" title="Cost impact by message type">
              <div style={{ display: "grid", gap: 12 }}>
                {encodingBreakdown.map((e) => (
                  <div key={e.type}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                      <span style={{ color: "#8B97A8" }}>{e.type}</span>
                      <span style={{ fontFamily: mono, color: "#D9A441" }}>{e.mult}</span>
                    </div>
                    <MiniBar pct={e.pct} color="#8B7FD6" />
                    <div style={{ fontSize: 9.5, color: "#57647A", marginTop: 2 }}>{e.pct}% of volume</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card eyebrow="Carrier analytics" title="Delivery success by carrier">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={carrierData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="carrier" tick={{ fill: "#8B97A8", fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
                <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="success" fill={CHANNEL_COLOR.SMS} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {sub === "WhatsApp" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ fontSize: 10, color: "#57647A", fontFamily: mono, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#E2725B", display: "inline-block" }} /> Source: Meta WhatsApp Business Cloud API — message status & Conversation Analytics
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card eyebrow="Messaging limits" title="Rolling 24h unique conversations vs tier cap">
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <ProgressRing pct={(messagingTier.current / messagingTier.cap) * 100} color="#E2725B" size={64} label={`${Math.round((messagingTier.current / messagingTier.cap) * 100)}%`} />
                <div>
                  <div style={{ fontFamily: mono, fontSize: 20, fontWeight: 600 }}>{fmt(messagingTier.current)} <span style={{ color: "#57647A", fontSize: 13 }}>/ {fmt(messagingTier.cap)}</span></div>
                  <div style={{ fontSize: 10.5, color: "#57647A" }}>{messagingTier.tier}</div>
                </div>
              </div>
            </Card>

            <Card eyebrow="Quality signals" title="Business quality rating">
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#D9A441", display: "inline-block" }} />
                <span style={{ fontSize: 15, fontWeight: 600, color: "#D9A441", fontFamily: disp }}>{waQuality.label}</span>
              </div>
              <ResponsiveContainer width="100%" height={90}>
                <LineChart data={qualitySeries}>
                  <Line type="monotone" dataKey="score" stroke="#D9A441" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
              <div style={{ fontSize: 10, color: "#57647A", marginTop: 6 }}>24-hour service window compliance: <span style={{ color: "#4FBE8E" }}>98.1%</span></div>
            </Card>
          </div>

          <Card eyebrow="Conversation Analytics API" title="Category × pricing model (business- vs user-initiated)">
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={conversationPricing} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" horizontal={false} />
                <XAxis type="number" tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="category" tick={{ fill: "#8B97A8", fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
                <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
                <Bar dataKey="businessInitiated" stackId="a" fill="#E2725B" name="Business-initiated" radius={[0, 0, 0, 0]} />
                <Bar dataKey="userInitiated" stackId="a" fill="#5FA8E0" name="User-initiated (free tier)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card eyebrow="Message status" title="Sent → Delivered → Read → Replied">
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {waFunnel.map((f, i) => (
                <React.Fragment key={f.stage}>
                  <div style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ height: 70 - i * 8, background: `${CHANNEL_COLOR.WhatsApp}${(90 - i * 15).toString(16)}`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 13, fontWeight: 600, color: "#0B1119" }}>{fmt(f.value)}</div>
                    <div style={{ fontSize: 10.5, color: "#8B97A8", marginTop: 6 }}>{f.stage}</div>
                  </div>
                  {i < waFunnel.length - 1 && <ChevronRight size={14} color="#57647A" />}
                </React.Fragment>
              ))}
            </div>
          </Card>

          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }}>
            <Card eyebrow="Template management" title="Template approval & quality">
              <div style={{ display: "grid", gap: 6 }}>
                {templateTable.map((t) => (
                  <div key={t.template} style={{ display: "grid", gridTemplateColumns: "1.4fr 90px 100px 60px", gap: 10, fontSize: 11, padding: "8px 9px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
                    <span style={{ color: "#E7EBF0", fontFamily: mono, fontSize: 10.5 }}>{t.template}</span>
                    <span style={{ color: "#8B97A8" }}>{t.category}</span>
                    <span style={{ color: t.status === "Approved" ? "#4FBE8E" : t.status === "Rejected" ? "#E2536B" : "#D9A441" }}>{t.status}</span>
                    <span style={{ fontFamily: mono, color: "#57647A" }}>{t.quality || "—"}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card eyebrow="Message status webhooks" title="Top error codes">
              <div style={{ display: "grid", gap: 6 }}>
                {waErrorCodes.map((e) => (
                  <div key={e.code} style={{ display: "grid", gridTemplateColumns: "60px 1fr 40px", gap: 10, fontSize: 10.5, padding: "8px 9px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
                    <span style={{ fontFamily: mono, color: "#E2536B" }}>{e.code}</span>
                    <span style={{ color: "#8B97A8" }}>{e.desc}</span>
                    <span style={{ fontFamily: mono, color: "#E7EBF0", textAlign: "right" }}>{e.count}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= A/B TESTING ================= */

const statusPillStyle = {
  Draft: { c: "#57647A", bg: "rgba(87,100,122,0.15)" },
  Running: { c: "#D9A441", bg: "rgba(217,164,65,0.15)" },
  Complete: { c: "#4FBE8E", bg: "rgba(79,190,142,0.15)" },
};

function TestingTab({ dateRange, onChangeRange }) {
  const [selected, setSelected] = useState(abTests[0].id);
  const test = abTests.find((t) => t.id === selected);
  const metricKeys = test.channel === "Email" ? ["open", "click", "conv"] : ["click", "response", "conv"];
  const metricLabels = { open: "Open rate", click: test.channel === "Email" ? "Click-through" : "Link clicks", response: "Response rate", conv: "Conversion" };
  const chartData = test.variants[0].open !== undefined || test.variants[0].click !== undefined
    ? metricKeys.filter((k) => test.variants[0][k] !== undefined).map((k) => ({
        metric: metricLabels[k],
        A: test.variants[0][k],
        B: test.variants[1][k],
      }))
    : [];

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 11, color: "#8B97A8", background: "#131B26", border: "1px solid #24303F", borderRadius: 8, padding: "10px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <FlaskConical size={14} color="#D9A441" />
          Only one major variable is tested at a time, so impact can be measured cleanly. Scope: SMS & Email.
        </div>
        <DateRangeFilter value={dateRange} onChange={onChangeRange} />
      </div>

      <Card eyebrow="Testing hub" title="All tests">
        <div style={{ display: "grid", gap: 8 }}>
          {abTests.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelected(t.id)}
              style={{
                display: "grid", gridTemplateColumns: "auto 1.6fr 1.1fr auto auto", alignItems: "center", gap: 12,
                padding: "10px 12px", borderRadius: 8, cursor: "pointer",
                background: selected === t.id ? "#1A2432" : "#0F1620",
                border: selected === t.id ? "1px solid #D9A441" : "1px solid #1D2733",
              }}
            >
              <ChannelIcon channel={t.channel} size={15} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#E7EBF0" }}>{t.name}</div>
                <div style={{ fontFamily: mono, fontSize: 10.5, color: "#57647A" }}>{t.id} · variable: {t.variable}</div>
              </div>
              <div style={{ fontSize: 11, color: "#8B97A8", fontFamily: mono }}>{fmt(t.sampleSize)} / {fmt(t.totalAudience)} sampled</div>
              <span style={{ fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 20, width: "fit-content", color: statusPillStyle[t.status].c, background: statusPillStyle[t.status].bg }}>{t.status}</span>
              {t.winner
                ? <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#4FBE8E" }}><Trophy size={12} /> Variant {t.winner}</span>
                : <span style={{ fontSize: 11, color: "#57647A" }}>—</span>}
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }}>
        <Card eyebrow={`${test.id} · ${test.variable}`} title="Variant comparison">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" vertical={false} />
                <XAxis dataKey="metric" tick={{ fill: "#8B97A8", fontSize: 11 }} axisLine={{ stroke: "#24303F" }} tickLine={false} />
                <YAxis tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
                <Bar dataKey="A" fill="#8B7FD6" radius={[3, 3, 0, 0]} name="Variant A" />
                <Bar dataKey="B" fill="#D9A441" radius={[3, 3, 0, 0]} name="Variant B" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ fontSize: 12, color: "#57647A", padding: "30px 0", textAlign: "center" }}>Variants not yet configured with live metrics — test is in draft.</div>
          )}
          <div style={{ display: "grid", gap: 4, marginTop: 8 }}>
            {test.variants.map((v, i) => (
              <div key={i} style={{ fontSize: 11, color: "#8B97A8" }}><span style={{ color: i === 0 ? "#8B7FD6" : "#D9A441", fontWeight: 600 }}>{i === 0 ? "A" : "B"}</span> — {v.label.replace(/^[AB] — /, "")}</div>
            ))}
          </div>
        </Card>

        <div style={{ display: "grid", gap: 16 }}>
          <Card eyebrow="Statistical confidence" title="Significance">
            {test.confidence != null ? (
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <ProgressRing pct={test.confidence} color={test.confidence >= 95 ? "#4FBE8E" : test.confidence >= 80 ? "#D9A441" : "#8B7FD6"} size={64} label={`${test.confidence}%`} />
                <div style={{ fontSize: 11, color: "#8B97A8" }}>
                  {test.confidence >= 95 ? "Statistically significant — safe to declare a winner." : test.confidence >= 80 ? "Trending, not yet conclusive." : "Early days — keep sampling."}
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 12, color: "#57647A" }}>Not started</div>
            )}
          </Card>

          <Card eyebrow="Rollout" title="Sample → remaining audience">
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {[
                { label: "Test sample", value: test.sampleSize },
                { label: "Remaining audience", value: test.totalAudience - test.sampleSize },
              ].map((s, i, arr) => (
                <React.Fragment key={s.label}>
                  <div style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ height: 46, background: i === 0 ? "#8B7FD622" : test.winner ? "#4FBE8E22" : "#1D273388", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 12, fontWeight: 600, color: "#E7EBF0" }}>{fmt(s.value)}</div>
                    <div style={{ fontSize: 10, color: "#8B97A8", marginTop: 6, display: "flex", alignItems: "center", gap: 4, justifyContent: "center" }}><Users size={10} /> {s.label}</div>
                  </div>
                  {i < arr.length - 1 && <ChevronRight size={14} color="#57647A" />}
                </React.Fragment>
              ))}
            </div>
            <div style={{ fontSize: 10.5, color: test.winner ? "#4FBE8E" : "#57647A", marginTop: 10 }}>
              {test.winner ? `Winner (Variant ${test.winner}) auto-deployed to remaining audience.` : "Awaiting winner declaration before rollout."}
            </div>
          </Card>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card eyebrow="Configured before launch" title={`Winning criteria — ${test.channel}`} right={<SlidersHorizontal size={14} color="#57647A" />}>
          <div style={{ display: "grid", gap: 10 }}>
            {winningCriteria[test.channel].map((c) => (
              <div key={c.metric}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
                  <span style={{ color: "#8B97A8" }}>{c.metric}</span>
                  <span style={{ fontFamily: mono, color: "#E7EBF0" }}>{c.weight}% weight</span>
                </div>
                <MiniBar pct={c.weight} color="#D9A441" />
              </div>
            ))}
          </div>
        </Card>

        <Card eyebrow="Business impact" title="Linked conversion outcome">
          <div style={{ fontFamily: mono, fontSize: 15, fontWeight: 600, color: test.winner ? "#4FBE8E" : "#8B97A8", marginBottom: 12 }}>{test.businessOutcome}</div>
          <div style={{ fontSize: 10, color: "#57647A", marginBottom: 8 }}>Tracked business outcomes for this test type:</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {businessOutcomes.map((b) => (
              <span key={b} style={{ fontSize: 10.5, color: "#8B97A8", background: "#0F1620", border: "1px solid #1D2733", borderRadius: 20, padding: "4px 10px" }}>{b}</span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ================= COMPLIANCE ================= */

function ComplianceTab({ dateRange, onChangeRange }) {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <DateRangeFilter value={dateRange} onChange={onChangeRange} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16 }}>
        <Card eyebrow="Consent tracking" title="Consent status by channel">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={consentByChannel} layout="vertical" stackOffset="expand">
              <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="channel" tick={{ fill: "#8B97A8", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
              <Bar dataKey="confirmed" stackId="a" fill="#4FBE8E" name="Confirmed opt-in" />
              <Bar dataKey="single" stackId="a" fill="#D9A441" name="Single opt-in" />
              <Bar dataKey="none" stackId="a" fill="#E2536B" name="No record" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card eyebrow="Suppression lists" title="Global suppression">
          <div style={{ fontFamily: mono, fontSize: 30, fontWeight: 600, color: "#E7EBF0" }}>{fmt(suppression.global)}</div>
          <div style={{ fontSize: 10.5, color: "#57647A", marginBottom: 14 }}>contacts suppressed across all channels</div>
          <div style={{ display: "grid", gap: 8, fontSize: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#8B97A8" }}>Email</span><span style={{ fontFamily: mono }}>{fmt(suppression.email)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#8B97A8" }}>SMS</span><span style={{ fontFamily: mono }}>{fmt(suppression.sms)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#8B97A8" }}>WhatsApp</span><span style={{ fontFamily: mono }}>{fmt(suppression.whatsapp)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 6, borderTop: "1px solid #24303F" }}><span style={{ color: "#D9A441", display: "flex", alignItems: "center", gap: 5 }}><AlertTriangle size={12} /> Cross-channel conflicts</span><span style={{ fontFamily: mono, color: "#D9A441" }}>{fmt(suppression.conflicts)}</span></div>
          </div>
        </Card>
      </div>
      <Card eyebrow="Opt-out management" title="Real-time opt-out feed">
        <div style={{ display: "grid", gap: 6 }}>
          {optOutFeed.map((o, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "60px 100px 1fr 1fr", gap: 12, fontSize: 12, padding: "8px 10px", background: "#0F1620", borderRadius: 6 }}>
              <span style={{ fontFamily: mono, color: "#57647A" }}>{o.time}</span>
              <span style={{ fontFamily: mono, color: "#8B97A8" }}>{o.contact}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6, color: CHANNEL_COLOR[o.channel] }}><ChannelIcon channel={o.channel} size={12} /> {o.channel}</span>
              <span style={{ color: "#8B97A8" }}>{o.reason}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ================= SOCIAL LISTENING ================= */

function SocialListeningTab({ dateRange, onChangeRange }) {
  const mentionSeries = React.useMemo(() => genMentionTrend(dateRange.days), [dateRange.days]);
  const scaledPlatforms = React.useMemo(
    () => platformBreakdown.map((p) => ({ ...p, mentions: scaleToRange(p.mentions, dateRange.days, 14) })).sort((a, b) => b.mentions - a.mentions),
    [dateRange.days]
  );
  const contentStatusColor = { full: "#4FBE8E", partial: "#D9A441", snippet_only: "#8B97A8" };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 11, color: "#8B97A8", background: "#131B26", border: "1px solid #24303F", borderRadius: 8, padding: "10px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Rss size={13} color="#D9A441" />
          News, blog, and forum mentions are ingested via the RSS pipeline (15 min polling) — see the RSS Feeds tab for source health and match detail.
        </div>
        <DateRangeFilter value={dateRange} onChange={onChangeRange} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <Card eyebrow="Brandwatch + RSS pipeline · always-on & campaign keywords" title={`Mention volume by sentiment, last ${dateRange.days} days`}>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={mentionSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "#57647A", fontSize: 10 }} axisLine={{ stroke: "#24303F" }} tickLine={false} />
              <YAxis tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
              <Area type="monotone" dataKey="Positive" stackId="1" stroke={SENTIMENT_COLOR.Positive} fill={SENTIMENT_COLOR.Positive} fillOpacity={0.35} />
              <Area type="monotone" dataKey="Neutral" stackId="1" stroke={SENTIMENT_COLOR.Neutral} fill={SENTIMENT_COLOR.Neutral} fillOpacity={0.3} />
              <Area type="monotone" dataKey="Negative" stackId="1" stroke={SENTIMENT_COLOR.Negative} fill={SENTIMENT_COLOR.Negative} fillOpacity={0.4} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card eyebrow="Overall sentiment" title="Sentiment breakdown">
          <ResponsiveContainer width="100%" height={190}>
            <PieChart>
              <Pie data={sentimentBreakdown} dataKey="value" nameKey="name" innerRadius={45} outerRadius={72} paddingAngle={3}>
                {sentimentBreakdown.map((s) => <Cell key={s.name} fill={SENTIMENT_COLOR[s.name]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }}>
        <Card eyebrow="All channels — social, news, blogs, forums, reviews" title="Mentions by platform">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={scaledPlatforms} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="platform" tick={{ fill: "#8B97A8", fontSize: 10.5 }} axisLine={false} tickLine={false} width={110} />
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="mentions" fill="#D9A441" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <div style={{ display: "grid", gap: 16 }}>
          <Card eyebrow="Jurisdiction filter" title="Mentions by location">
            <div style={{ display: "grid", gap: 8 }}>
              {jurisdiction.map((j) => (
                <div key={j.country}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8B97A8", marginBottom: 3 }}><span style={{ display: "flex", alignItems: "center", gap: 5 }}><Globe2 size={11} /> {j.country}</span><span style={{ fontFamily: mono }}>{j.pct}%</span></div>
                  <div style={{ height: 5, background: "#0F1620", borderRadius: 3 }}><div style={{ height: "100%", width: `${j.pct}%`, background: "#5FA8E0", borderRadius: 3 }} /></div>
                </div>
              ))}
            </div>
          </Card>
          <Card eyebrow="Competitor intelligence" title="Share of voice">
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={shareOfVoice} dataKey="value" nameKey="name" innerRadius={32} outerRadius={58} paddingAngle={3}>
                  {shareOfVoice.map((_, i) => <Cell key={i} fill={sovColors[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
                <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 10, color: "#8B97A8" }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 16 }}>
        <Card eyebrow="Keyword tracker" title="Always-on & campaign keywords">
          <div style={{ display: "grid", gap: 6 }}>
            {keywordTracker.map((k) => (
              <div key={k.keyword} style={{ display: "grid", gridTemplateColumns: "1.3fr 90px 70px 1fr", gap: 10, fontSize: 11.5, padding: "8px 10px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
                <span style={{ color: "#E7EBF0" }}>{k.keyword}</span>
                <span style={{ fontSize: 9.5, color: "#57647A", fontFamily: mono }}>{k.type}</span>
                <span style={{ fontFamily: mono, color: "#8B97A8" }}>{fmt(k.mentions)}</span>
                <div style={{ height: 5, background: "#1D2733", borderRadius: 3 }}><div style={{ height: "100%", width: `${k.sentiment}%`, background: k.sentiment > 55 ? "#4FBE8E" : k.sentiment > 35 ? "#D9A441" : "#E2536B", borderRadius: 3 }} /></div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 14, fontSize: 10.5, color: "#57647A" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}><BellRing size={12} /> 3 real-time alerts active</span>
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Bot size={12} /> AI daily digest, 8:00am</span>
          </div>
        </Card>

        <Card eyebrow="Live mentions" title="Recent activity across all sources">
          <div style={{ display: "grid", gap: 6 }}>
            {topMentions.map((m, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "46px 90px 1fr auto", gap: 10, fontSize: 11.5, padding: "8px 10px", background: "#0F1620", borderRadius: 6, alignItems: "start" }}>
                <span style={{ fontFamily: mono, color: "#57647A" }}>{m.time}</span>
                <span style={{ color: "#8B97A8", display: "flex", alignItems: "center", gap: 5 }}>{m.platform === "News sites" ? <Newspaper size={11} /> : m.via === "RSS pipeline" ? <Rss size={11} /> : <Ear size={11} />} {m.platform}</span>
                <span style={{ color: "#8B97A8" }}>
                  <span style={{ color: "#E7EBF0" }}>{m.author}</span> · {m.snippet}
                  <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 9.5, color: "#57647A", marginTop: 2 }}>
                    {m.location}
                    {m.contentStatus && (
                      <span style={{ color: contentStatusColor[m.contentStatus], fontFamily: mono }}>· {m.contentStatus.replace("_", " ")}</span>
                    )}
                  </span>
                </span>
                <span style={{ fontSize: 9.5, fontWeight: 600, padding: "2px 8px", borderRadius: 20, height: "fit-content", color: SENTIMENT_COLOR[m.sentiment], background: `${SENTIMENT_COLOR[m.sentiment]}22` }}>{m.sentiment}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ================= RSS FEED INTEGRATION ================= */

function RssFeedTab({ dateRange, onChangeRange }) {
  const ingestSeries = React.useMemo(() => genRssIngestTrend(dateRange.days), [dateRange.days]);
  const failingCount = rssSources.filter((s) => s.status !== "Healthy").length;

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 11, color: "#8B97A8", background: "#131B26", border: "1px solid #24303F", borderRadius: 8, padding: "10px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Rss size={13} color="#D9A441" />
          Continuous ingestion from regional media, blogs, and forums — feeds this bank's Social Listening tab.
        </div>
        <DateRangeFilter value={dateRange} onChange={onChangeRange} />
      </div>

      <Card eyebrow="Architecture" title="Ingestion pipeline">
        <div style={{ display: "flex", alignItems: "stretch", gap: 4 }}>
          {pipelineStages.map((s, i) => (
            <React.Fragment key={s.label}>
              <div style={{ flex: 1, padding: "12px 10px", background: "#0F1620", border: "1px solid #1D2733", borderRadius: 8, textAlign: "center" }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: "#E7EBF0" }}>{s.label}</div>
                <div style={{ fontSize: 9.5, color: "#57647A", marginTop: 4 }}>{s.detail}</div>
              </div>
              {i < pipelineStages.length - 1 && <div style={{ display: "flex", alignItems: "center" }}><ChevronRight size={14} color="#57647A" /></div>}
            </React.Fragment>
          ))}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: 9.5, color: "#57647A" }}>
          <span>Match found → storage layer → alerting/dashboard</span>
          <span style={{ color: "#8B97A8" }}>No match → discarded (by design, not silently dropped)</span>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }}>
        <Card eyebrow="Keyword matching engine" title={`Articles matched vs discarded, last ${dateRange.days} days`}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={ingestSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1D2733" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "#57647A", fontSize: 10 }} axisLine={{ stroke: "#24303F" }} tickLine={false} />
              <YAxis tick={{ fill: "#57647A", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
              <Area type="monotone" dataKey="matched" stroke="#4FBE8E" fill="#4FBE8E" fillOpacity={0.3} strokeWidth={2} name="Matched (stored)" />
              <Area type="monotone" dataKey="discarded" stroke="#57647A" fill="#57647A" fillOpacity={0.15} strokeWidth={2} name="Discarded (no match)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card eyebrow="Latency budget" title="Publish → alert delivered">
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <ProgressRing pct={(rssLatencyBudget.current / rssLatencyBudget.ceiling) * 100} color={rssLatencyBudget.current <= rssLatencyBudget.ceiling ? "#4FBE8E" : "#E2536B"} size={64} label={`${rssLatencyBudget.current}m`} />
            <div style={{ fontSize: 11, color: "#8B97A8" }}>
              Average <span style={{ color: "#E7EBF0", fontFamily: mono }}>{rssLatencyBudget.current} min</span> vs a <span style={{ color: "#E7EBF0", fontFamily: mono }}>{rssLatencyBudget.ceiling} min</span> ceiling (15 min poll + processing).
            </div>
          </div>
        </Card>
      </div>

      <Card
        eyebrow="Source management"
        title="Registered RSS sources"
        right={failingCount > 0 && (
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10.5, color: "#E2536B" }}><AlertOctagon size={12} /> {failingCount} need attention</span>
        )}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 70px 60px 100px 60px 90px", gap: 10, fontSize: 10, color: "#57647A", padding: "0 9px 8px", fontFamily: mono }}>
          <span>SOURCE</span><span>TYPE</span><span>POLL</span><span>LAST POLL</span><span>FAILS</span><span>STATUS</span>
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          {rssSources.map((s) => (
            <div key={s.name} style={{ display: "grid", gridTemplateColumns: "1.3fr 70px 60px 100px 60px 90px", gap: 10, fontSize: 11.5, padding: "8px 9px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
              <span style={{ color: "#E7EBF0" }}>{s.name}</span>
              <span style={{ color: "#8B97A8", fontSize: 10.5 }}>{s.type}</span>
              <span style={{ fontFamily: mono, color: "#8B97A8" }}>{s.interval}m</span>
              <span style={{ fontFamily: mono, color: "#57647A", fontSize: 10.5 }}>{s.lastPoll}</span>
              <span style={{ fontFamily: mono, color: s.failures > 0 ? "#D9A441" : "#57647A" }}>{s.failures}</span>
              <span style={{ fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 20, width: "fit-content", color: rssStatusColor[s.status], background: `${rssStatusColor[s.status]}22` }}>{s.status}</span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 9.5, color: "#57647A", marginTop: 10 }}>Source list is data, not code — addable/removable without a deployment. Admin alerted after 3 consecutive failed polls.</div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card eyebrow="Content hydration" title="Content status breakdown">
          <ResponsiveContainer width="100%" height={190}>
            <PieChart>
              <Pie data={contentStatusBreakdown} dataKey="value" nameKey="name" innerRadius={45} outerRadius={72} paddingAngle={3}>
                {contentStatusBreakdown.map((_, i) => <Cell key={i} fill={contentStatusColors[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card eyebrow="Language handling" title="Detected language mix">
          <ResponsiveContainer width="100%" height={190}>
            <PieChart>
              <Pie data={languageBreakdown} dataKey="value" nameKey="name" innerRadius={45} outerRadius={72} paddingAngle={3}>
                {languageBreakdown.map((_, i) => <Cell key={i} fill={languageColors[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#131B26", border: "1px solid #24303F", borderRadius: 8, fontSize: 12 }} />
              <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 11, color: "#8B97A8" }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card eyebrow="Stored article records" title="Recent ingested articles">
        <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 80px 70px 60px", gap: 10, fontSize: 10, color: "#57647A", padding: "0 9px 8px", fontFamily: mono }}>
          <span>TITLE</span><span>SOURCE</span><span>MATCHED KEYWORDS</span><span>LOCATION</span><span>STATUS</span><span>LATENCY</span>
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          {recentArticles.map((a, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 80px 70px 60px", gap: 10, fontSize: 11, padding: "8px 9px", background: "#0F1620", borderRadius: 6, alignItems: "center" }}>
              <span style={{ color: "#E7EBF0" }}>{a.title}</span>
              <span style={{ color: "#8B97A8", fontSize: 10.5 }}>{a.source}</span>
              <span style={{ color: "#8B97A8", fontSize: 10.5 }}>{a.matched.join(", ")}</span>
              <span style={{ color: "#57647A", fontSize: 10 }}>{a.location}</span>
              <span style={{ fontSize: 9.5, fontWeight: 600, color: a.status === "full" ? "#4FBE8E" : a.status === "partial" ? "#D9A441" : "#8B97A8" }}>{a.status.replace("_", " ")}</span>
              <span style={{ fontFamily: mono, color: "#57647A" }}>{a.latencyMin}m</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ================= APP SHELL — horizontal nav ================= */

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "deliverability", label: "Deliverability", icon: Radio },
  { id: "testing", label: "A/B Testing", icon: FlaskConical },
  { id: "compliance", label: "Compliance", icon: ShieldCheck },
  { id: "social", label: "Social Listening", icon: Ear },
  { id: "rss", label: "RSS Feeds", icon: Rss },
];

function PulseTicker() {
  const [bars, setBars] = useState({ Email: Array.from({ length: 20 }, () => 20 + Math.random() * 60), SMS: Array.from({ length: 20 }, () => 20 + Math.random() * 60), WhatsApp: Array.from({ length: 20 }, () => 20 + Math.random() * 60) });
  useEffect(() => {
    const iv = setInterval(() => setBars((p) => { const n = {}; for (const ch of Object.keys(p)) n[ch] = [...p[ch].slice(1), 15 + Math.random() * 70]; return n; }), 900);
    return () => clearInterval(iv);
  }, []);
  return (
    <div style={{ display: "flex", gap: 18 }}>
      {Object.entries(bars).map(([ch, vals]) => (
        <div key={ch} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <ChannelIcon channel={ch} size={11} />
          <div style={{ display: "flex", alignItems: "flex-end", gap: 1.5, height: 18 }}>
            {vals.map((v, i) => <div key={i} style={{ width: 2, height: `${v}%`, background: CHANNEL_COLOR[ch], opacity: 0.35 + (i / vals.length) * 0.65, borderRadius: 1, transition: "height 0.5s ease" }} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CampaignCommandDashboard() {
  useFonts();
  const [tab, setTab] = useState("overview");
  const [dateRange, setDateRange] = useState(DATE_RANGES[1]);
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: "#0B1119", minHeight: "100vh", color: "#E7EBF0" }}>
      <div style={{ borderBottom: "1px solid #1D2733", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#D9A441,#3FB8AF)" }} />
          <div>
            <div style={{ fontFamily: disp, fontSize: 17, fontWeight: 700, letterSpacing: -0.3 }}>Campaign Command</div>
            <div style={{ fontSize: 10, color: "#57647A", fontFamily: mono }}>Email · SMS · WhatsApp · Social — live</div>
          </div>
        </div>
        <PulseTicker />
      </div>

      <div style={{ borderBottom: "1px solid #1D2733", padding: "0 24px", display: "flex", gap: 4 }}>
        {TABS.map((t) => {
          const Icon = t.icon; const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "12px 16px", cursor: "pointer", background: "transparent", border: "none", borderBottom: active ? "2px solid #D9A441" : "2px solid transparent", color: active ? "#E7EBF0" : "#57647A", fontSize: 13, fontWeight: 500, fontFamily: "Inter, sans-serif" }}>
              <Icon size={15} color={active ? "#D9A441" : "#57647A"} /> {t.label}
            </button>
          );
        })}
      </div>

      <div style={{ padding: 24 }}>
        {tab === "overview" && <OverviewTab dateRange={dateRange} onChangeRange={setDateRange} />}
        {tab === "deliverability" && <DeliverabilityTab dateRange={dateRange} onChangeRange={setDateRange} />}
        {tab === "testing" && <TestingTab dateRange={dateRange} onChangeRange={setDateRange} />}
        {tab === "compliance" && <ComplianceTab dateRange={dateRange} onChangeRange={setDateRange} />}
        {tab === "social" && <SocialListeningTab dateRange={dateRange} onChangeRange={setDateRange} />}
        {tab === "rss" && <RssFeedTab dateRange={dateRange} onChangeRange={setDateRange} />}
      </div>
    </div>
  );
}