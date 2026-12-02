import { forwardRef } from "react";
import { fileUrl, hasIndicScript, withIndicFallback } from "@/lib/templates";
import CardLayout from "@/components/CardLayouts";

/**
 * The visual invitation card. This DOM node is what we export to PNG/PDF.
 * Kept fixed 600x800 (3:4) to make export predictable.
 */
const InviteCanvas = forwardRef(function InviteCanvas(
  { data, className = "", interactivePhotos = false, onPhotoUpdate, onPhotoSelect, selectedPhotoId },
  ref
) {
  const {
    title,
    subtitle,
    hosts,
    date_text,
    time_text,
    venue,
    rsvp,
    message,
    background_url,
    background_data,
    accent_color,
    text_color,
    heading_font,
    body_font,
    overlay_opacity,
    text_offset = 0,
    text_x = 0,
    photos = [],
  } = data;

  const bg = background_data || background_url || "";
  const scriptHeading = /cursive/.test(heading_font || "");
  // Indian scripts: wide letter-spacing and forced capitals don't apply (and
  // spacing can split joined letters), and tiny text needs to be a bit larger.
  const indic = (s) => hasIndicScript(s);
  const track = (s, em) => (indic(s) ? "0.02em" : em);
  const headingStack = withIndicFallback(heading_font, !/sans-serif/.test(heading_font || ""));
  const bodyStack = withIndicFallback(body_font, !/sans-serif/.test(body_font || ""));
  const cardStyle = data.card_style || "classic";
  const opacity = Math.max(0, Math.min(1, Number(overlay_opacity ?? 0.35)));

  const startDrag = (e, photo) => {
    if (!interactivePhotos) return;
    e.preventDefault();
    onPhotoSelect?.(photo.id);
    const container = e.currentTarget.parentElement;
    const rect = container.getBoundingClientRect();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const startX = e.clientX;
    const startY = e.clientY;
    const startXPct = photo.x_pct;
    const startYPct = photo.y_pct;

    const onMove = (ev) => {
      const dx = ((ev.clientX - startX) / rect.width) * 100;
      const dy = ((ev.clientY - startY) / rect.height) * 100;
      onPhotoUpdate?.({
        ...photo,
        x_pct: Math.max(0, Math.min(100, startXPct + dx)),
        y_pct: Math.max(0, Math.min(100, startYPct + dy)),
      });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden canvas-frame ${className}`}
      style={{
        width: 600,
        height: 800,
        background: "#FFFFFF",
        color: text_color || "#1A1A1A",
      }}
      data-testid="invite-canvas"
    >
      {bg ? (
        <img
          src={bg}
          alt=""
          crossOrigin="anonymous"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ userSelect: "none" }}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, #F5EDE0 0%, #FAF9F6 45%, #EFE6D6 100%)",
          }}
        />
      )}

      {bg && (
        <div
          className="absolute inset-0"
          style={{ background: "#000", opacity }}
        />
      )}

      {/* Photos overlay */}
      {photos.map((p) => {
        const src = fileUrl(p.url);
        const shape = p.shape || "circle";
        const border = 4;
        return (
          <div
            key={p.id}
            onPointerDown={(e) => startDrag(e, p)}
            className={`absolute ${interactivePhotos ? "cursor-move" : ""} ${
              selectedPhotoId === p.id ? "ring-2 ring-[#D97757]" : ""
            }`}
            style={{
              left: `${p.x_pct}%`,
              top: `${p.y_pct}%`,
              width: `${p.w_pct}%`,
              transform: `translate(-50%, -50%) rotate(${p.rotation || 0}deg)`,
              zIndex: 5 + (p.z_index || 1),
              touchAction: interactivePhotos ? "none" : undefined,
            }}
            data-testid={`invite-photo-${p.id}`}
          >
            <div
              style={{
                // "arch" is a portrait temple-arch frame, used for deity artwork
                aspectRatio: shape === "arch" ? "3 / 4" : "1 / 1",
                overflow: "hidden",
                borderRadius:
                  shape === "circle" ? "50%"
                  : shape === "arch" ? "50% 50% 6px 6px / 38% 38% 6px 6px"
                  : shape === "rounded" ? 16 : 4,
                border: `${border}px solid ${accent_color || "#D97757"}`,
                background: "#fff",
              }}
            >
              <img
                src={src}
                alt=""
                crossOrigin="anonymous"
                className="h-full w-full object-cover"
                style={shape === "arch" ? { objectPosition: "center top" } : undefined}
              />
            </div>
          </div>
        );
      })}

      {/* Inner frame */}
      <div
        className="absolute pointer-events-none"
        style={{ inset: 28, border: `1px solid ${text_color || "#1A1A1A"}22` }}
      />
      <div
        className="absolute pointer-events-none"
        style={{ inset: 36, border: `1px solid ${text_color || "#1A1A1A"}11` }}
      />

      {cardStyle !== "classic" ? (
        <CardLayout data={data} headingStack={headingStack} bodyStack={bodyStack} />
      ) : (
      <div
        className="relative flex h-full flex-col items-center justify-between px-12 py-16 text-center pointer-events-none"
        // text_offset / text_x move the text block into the clear part of an illustrated
        // background: extra padding on one side pushes it the other way.
        style={{ fontFamily: bodyStack, ...textPadding(text_offset, text_x) }}
      >
        <div className="w-full">
          {hosts && <div className="mx-auto mb-2 h-px w-16" style={{ background: accent_color }} />}
          <div
            className={indic(hosts) ? "text-[13px]" : "text-[10px] uppercase"}
            style={{ letterSpacing: track(hosts, "0.42em"), color: accent_color }}
            data-testid="invite-hosts"
          >
            {hosts}
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center">
          <h1
            className={`text-5xl ${indic(title) ? "leading-snug" : "leading-tight"}`}
            style={{ fontFamily: headingStack, fontWeight: 400 }}
            data-testid="invite-title"
          >
            {title}
          </h1>
          {subtitle && (
            <p
              // Script headings are illegible at subtitle size, so fall back to the body font.
              className={`mt-3 opacity-80 ${indic(subtitle) ? "text-base" : scriptHeading ? "text-xs uppercase" : "text-sm italic"}`}
              style={scriptHeading ? { fontFamily: bodyStack, letterSpacing: track(subtitle, "0.24em") } : { fontFamily: headingStack }}
              data-testid="invite-subtitle"
            >
              {subtitle}
            </p>
          )}

          <div className="mx-auto my-6 h-px w-12" style={{ background: accent_color }} />

          {message && (
            <p className="mx-auto max-w-[80%] text-sm leading-relaxed opacity-90" data-testid="invite-message">
              {message}
            </p>
          )}

          <div className="mt-8 space-y-1 text-sm">
            {date_text && (
              <div style={{ letterSpacing: track(date_text, "0.12em") }} data-testid="invite-date">
                {date_text.toUpperCase()}
              </div>
            )}
            {time_text && (
              <div className="opacity-80" data-testid="invite-time">
                {time_text}
              </div>
            )}
          </div>

          {venue && (
            <div className="mt-6 max-w-[85%] text-sm opacity-90" data-testid="invite-venue">
              {venue}
            </div>
          )}
        </div>

        <div className="w-full">
          {rsvp && (
            <p
              className={indic(rsvp) ? "text-[13px]" : "text-[11px]"}
              style={{ letterSpacing: track(rsvp, "0.24em"), color: accent_color }}
              data-testid="invite-rsvp"
            >
              {rsvp.toUpperCase()}
            </p>
          )}
          {rsvp && <div className="mx-auto mt-3 h-px w-16" style={{ background: accent_color }} />}
        </div>
      </div>
      )}
    </div>
  );
});

export default InviteCanvas;

function textPadding(dy, dx) {
  const y = Number(dy) || 0;
  const x = Number(dx) || 0;
  return {
    paddingTop: 64 + Math.max(0, y) * 8,
    paddingBottom: 64 + Math.max(0, -y) * 8,
    paddingLeft: 48 + Math.max(0, x) * 8,
    paddingRight: 48 + Math.max(0, -x) * 8,
  };
}
