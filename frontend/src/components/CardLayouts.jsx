// Alternative text layouts for the invitation card (data.card_style).
// "classic" stays in InviteCanvas; these render on top of the same background.
import { hasIndicScript } from "@/lib/templates";

export const CARD_STYLES = [
  { id: "classic", label: "Classic (centred)" },
  { id: "arch", label: "Arch panel" },
  { id: "frame", label: "Framed panel" },
  { id: "monogram", label: "Monogram crest" },
  { id: "modern", label: "Modern (left-aligned)" },
];

const SCRIPT = "'Pinyon Script', 'Great Vibes', cursive";
// Great Vibes has the classic flowing ampersand (Pinyon's is a small squiggle).
const AMP = "'Great Vibes', cursive";

// "Sunday, 7 March 2027" / "ఆదివారం, 7 మార్చి 2027" / "February 14, 2027"
export function splitDate(text) {
  const s = (text || "").trim();
  let m = s.match(/^(?:([^\s,\d]+),?\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+([^\s\d,]+),?\s+(\d{4})$/u);
  if (m) return { weekday: m[1] || "", day: m[2], month: m[3], year: m[4] };
  m = s.match(/^(?:([^\s,\d]+),?\s+)?([^\s\d,]+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/u);
  if (m) return { weekday: m[1] || "", day: m[3], month: m[2], year: m[4] };
  return null;
}

// "Ananya & Rohan" -> initials ["A", "R"]
function initials(title) {
  const parts = (title || "").split(/\s*&\s*|\s+and\s+/i).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  return parts.slice(0, 2).map((p) => [...p][0]);
}

// Title with a script, accent-coloured ampersand.
export function Title({ text, font, accent, size = 48, align = "center", style }) {
  const indic = hasIndicScript(text);
  const parts = (text || "").split(/(\s&\s)/);
  return (
    <h1
      style={{
        fontFamily: font, fontWeight: 400, fontSize: size, lineHeight: indic ? 1.35 : 1.1,
        textAlign: align, margin: 0, ...style,
      }}
      data-testid="invite-title"
    >
      {parts.map((p, i) =>
        p === " & " ? (
          <span key={i} style={{ fontFamily: AMP, color: accent, fontSize: "0.95em", padding: "0 0.1em" }}> & </span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </h1>
  );
}

function Ornament({ color, width = 120 }) {
  return (
    <svg width={width} height="14" viewBox="0 0 120 14" style={{ display: "block", margin: "0 auto" }} aria-hidden>
      <line x1="0" y1="7" x2="48" y2="7" stroke={color} strokeWidth="0.8" />
      <line x1="72" y1="7" x2="120" y2="7" stroke={color} strokeWidth="0.8" />
      <path d="M60 1 L66 7 L60 13 L54 7Z" fill="none" stroke={color} strokeWidth="0.9" />
      <circle cx="60" cy="7" r="1.6" fill={color} />
      <circle cx="51" cy="7" r="1" fill={color} />
      <circle cx="69" cy="7" r="1" fill={color} />
    </svg>
  );
}

function Corner({ color, style }) {
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" style={{ position: "absolute", ...style }} aria-hidden>
      <path d="M2 52 L2 14 Q2 2 14 2 L52 2" fill="none" stroke={color} strokeWidth="1.2" />
      <path d="M8 52 L8 18 Q8 8 18 8 L52 8" fill="none" stroke={color} strokeWidth="0.6" />
      <path d="M14 14 q8 -2 10 6 q-8 2 -10 -6Z M14 14 q-2 8 6 10 q2 -8 -6 -10Z" fill={color} opacity=".8" />
      <circle cx="14" cy="14" r="2" fill={color} />
    </svg>
  );
}

const caps = (s, em) => (hasIndicScript(s)
  ? { fontSize: 13, letterSpacing: "0.02em" }
  : { fontSize: 10.5, letterSpacing: em, textTransform: "uppercase" });

// SATURDAY | 14 | FEBRUARY 2027
function DateBlock({ text, time, color, accent, font }) {
  const d = splitDate(text);
  if (!d) {
    return (
      <div style={{ fontSize: 14 }} data-testid="invite-date">
        <div style={{ letterSpacing: hasIndicScript(text) ? "0.02em" : "0.12em" }}>
          {hasIndicScript(text) ? text : (text || "").toUpperCase()}
        </div>
        {time && <div style={{ opacity: 0.8, marginTop: 4 }} data-testid="invite-time">{time}</div>}
      </div>
    );
  }
  const side = { ...caps(d.weekday, "0.28em"), borderTop: `1px solid ${accent}`, borderBottom: `1px solid ${accent}`, padding: "6px 0", width: 118 };
  return (
    <div data-testid="invite-date">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <div style={side}>{d.weekday}</div>
        <div style={{ fontFamily: font, fontSize: 46, lineHeight: 1, color: accent, minWidth: 54 }}>{d.day}</div>
        <div style={side}>{d.month} {d.year}</div>
      </div>
      {time && <div style={{ opacity: 0.85, marginTop: 10, fontSize: 13 }} data-testid="invite-time">{time}</div>}
    </div>
  );
}

// Text content shared by the panel layouts.
function PanelContent({ data, headingStack, bodyStack, color, accent, titleSize = 46 }) {
  const { hosts, title, subtitle, message, date_text, time_text, venue, rsvp } = data;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center", color, fontFamily: bodyStack }}>
      {hosts && <div style={{ ...caps(hosts, "0.32em"), color: accent }} data-testid="invite-hosts">{hosts}</div>}
      <Title text={title} font={headingStack} accent={accent} size={titleSize} />
      {subtitle && (
        <div style={{ fontFamily: hasIndicScript(subtitle) ? bodyStack : SCRIPT, fontSize: hasIndicScript(subtitle) ? 16 : 24, color: accent, marginTop: -4 }} data-testid="invite-subtitle">
          {subtitle}
        </div>
      )}
      <Ornament color={accent} />
      {message && <p style={{ fontSize: 13.5, lineHeight: 1.65, margin: 0, maxWidth: 330, opacity: 0.9 }} data-testid="invite-message">{message}</p>}
      <DateBlock text={date_text} time={time_text} color={color} accent={accent} font={headingStack} />
      {venue && <div style={{ fontSize: 13.5, maxWidth: 330, opacity: 0.9 }} data-testid="invite-venue">{venue}</div>}
      {rsvp && <div style={{ ...caps(rsvp, "0.22em"), color: accent, marginTop: 2 }} data-testid="invite-rsvp">{rsvp}</div>}
    </div>
  );
}

const hexAlpha = (hex, a) => {
  const h = (hex || "#FFFDF8").replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export default function CardLayout({ data, headingStack, bodyStack }) {
  const style = data.card_style || "classic";
  const accent = data.accent_color || "#B08A3E";
  const panel = data.panel_color || "#FFFDF8";
  const panelAlpha = Number(data.panel_opacity ?? 0.9);
  const panelText = data.panel_text_color || "#3A2A1E";
  const dy = (data.text_offset || 0) * 8;

  if (style === "arch") {
    return (
      <div className="absolute pointer-events-none" style={{ left: 95, right: 95, top: 92 + dy, bottom: 70 - dy }}>
        <div style={{ position: "absolute", inset: 0, background: hexAlpha(panel, panelAlpha), borderRadius: "205px 205px 10px 10px", boxShadow: "0 10px 30px rgba(0,0,0,.12)" }} />
        <div style={{ position: "absolute", inset: 9, border: `1.2px solid ${accent}`, borderRadius: "196px 196px 6px 6px" }} />
        <div style={{ position: "absolute", inset: 15, border: `0.6px solid ${accent}`, borderRadius: "190px 190px 4px 4px", opacity: 0.7 }} />
        <div style={{ position: "absolute", inset: "96px 30px 30px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PanelContent data={data} headingStack={headingStack} bodyStack={bodyStack} color={panelText} accent={accent} titleSize={42} />
        </div>
      </div>
    );
  }

  if (style === "frame") {
    return (
      <div className="absolute pointer-events-none" style={{ left: 64, right: 64, top: 84 + dy, bottom: 84 - dy }}>
        <div style={{ position: "absolute", inset: 0, background: hexAlpha(panel, panelAlpha), boxShadow: "0 10px 30px rgba(0,0,0,.12)" }} />
        <div style={{ position: "absolute", inset: 10, border: `1px solid ${accent}` }} />
        <Corner color={accent} style={{ left: 4, top: 4 }} />
        <Corner color={accent} style={{ right: 4, top: 4, transform: "scaleX(-1)" }} />
        <Corner color={accent} style={{ left: 4, bottom: 4, transform: "scaleY(-1)" }} />
        <Corner color={accent} style={{ right: 4, bottom: 4, transform: "scale(-1,-1)" }} />
        <div style={{ position: "absolute", inset: "40px 36px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PanelContent data={data} headingStack={headingStack} bodyStack={bodyStack} color={panelText} accent={accent} />
        </div>
      </div>
    );
  }

  if (style === "monogram") {
    const ini = initials(data.title);
    const color = data.text_color || "#1A1A1A";
    return (
      <div className="absolute pointer-events-none" style={{ inset: `${70 + dy}px 70px ${60 - dy}px`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
        {ini && (
          <div style={{ position: "relative", width: 118, height: 118 }} data-testid="invite-monogram">
            <svg width="118" height="118" viewBox="0 0 118 118" style={{ position: "absolute", inset: 0 }} aria-hidden>
              <circle cx="59" cy="59" r="56" fill="none" stroke={accent} strokeWidth="1.2" />
              <circle cx="59" cy="59" r="50" fill="none" stroke={accent} strokeWidth="0.6" />
              {Array.from({ length: 24 }).map((_, i) => {
                const a = (i / 24) * Math.PI * 2;
                return <circle key={i} cx={59 + 53 * Math.cos(a)} cy={59 + 53 * Math.sin(a)} r="1" fill={accent} />;
              })}
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: headingStack, fontSize: 40, color }}>
              {ini[0]}<span style={{ fontFamily: AMP, color: accent, fontSize: 30, margin: "0 5px" }}>&</span>{ini[1]}
            </div>
          </div>
        )}
        <PanelContent data={{ ...data }} headingStack={headingStack} bodyStack={bodyStack} color={color} accent={accent} titleSize={ini ? 40 : 48} />
      </div>
    );
  }

  if (style === "modern") {
    const color = data.text_color || "#1A1A1A";
    const d = splitDate(data.date_text);
    const { hosts, title, subtitle, message, date_text, time_text, venue, rsvp } = data;
    return (
      <div className="absolute pointer-events-none" style={{ inset: `${76 + dy}px 70px ${70 - dy}px 78px`, display: "flex", flexDirection: "column", justifyContent: "space-between", color, fontFamily: bodyStack }}>
        <div style={{ position: "absolute", left: -22, top: 4, bottom: 4, width: 1.5, background: accent }} />
        <div>
          {hosts && <div style={{ ...caps(hosts, "0.3em"), color: accent }} data-testid="invite-hosts">{hosts}</div>}
          <Title text={title} font={headingStack} accent={accent} size={58} align="left" style={{ marginTop: 18 }} />
          {subtitle && <div style={{ marginTop: 10, fontSize: hasIndicScript(subtitle) ? 16 : 15, fontStyle: hasIndicScript(subtitle) ? "normal" : "italic", opacity: 0.85 }} data-testid="invite-subtitle">{subtitle}</div>}
        </div>
        <div>
          {d ? (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }} data-testid="invite-date">
              <div style={{ fontFamily: headingStack, fontSize: 112, lineHeight: 0.85, color: accent }}>{d.day}</div>
              <div style={{ paddingBottom: 6 }}>
                <div style={caps(d.month, "0.3em")}>{d.month} {d.year}</div>
                {d.weekday && <div style={{ ...caps(d.weekday, "0.3em"), opacity: 0.7, marginTop: 6 }}>{d.weekday}</div>}
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 18 }} data-testid="invite-date">{date_text}</div>
          )}
          {time_text && <div style={{ marginTop: 14, fontSize: 14 }} data-testid="invite-time">{time_text}</div>}
          {venue && <div style={{ marginTop: 6, fontSize: 14, opacity: 0.85, maxWidth: 380 }} data-testid="invite-venue">{venue}</div>}
        </div>
        <div>
          {message && <p style={{ fontSize: 13.5, lineHeight: 1.65, margin: 0, maxWidth: 400, opacity: 0.85 }} data-testid="invite-message">{message}</p>}
          {rsvp && <div style={{ ...caps(rsvp, "0.24em"), color: accent, marginTop: 18 }} data-testid="invite-rsvp">{rsvp}</div>}
        </div>
      </div>
    );
  }
  return null;
}
