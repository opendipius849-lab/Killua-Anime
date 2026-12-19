import { useEffect } from "react";
import { X } from "lucide-react";

export default function EmbeddedChannelViewer({ channel, onClose }) {
  useEffect(() => {
    if (!channel) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [channel, onClose]);

  if (!channel) return null;

  const usesHttp = new URL(channel.url).protocol === "http:";

  return (
    <div className="channel-viewer-shade" onMouseDown={onClose}>
      <section
        className="channel-viewer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="channel-viewer-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="channel-viewer-header">
          <div>
            <small className="eyebrow">IN-APP WEB VIEW · {channel.type.toUpperCase()}</small>
            <h2 id="channel-viewer-title">{channel.name}</h2>
          </div>
          <button className="channel-viewer-close" type="button" onClick={onClose} aria-label="Close channel">
            <X />
          </button>
        </div>
        <p className="channel-viewer-note">
          This broadcaster page is embedded from <strong>{new URL(channel.url).hostname}</strong>. Playback and availability are controlled by that site. If it blocks framing, Killua will not bypass that restriction.
        </p>
        {usesHttp && (
          <p className="channel-viewer-warning" role="status">
            This source uses HTTP. Browsers may block it when Killua is served securely over HTTPS; Killua will not proxy or silently upgrade the address.
          </p>
        )}
        <iframe
          className="channel-viewer-frame"
          src={channel.url}
          title={`${channel.name} embedded page`}
          loading="lazy"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </section>
    </div>
  );
}
