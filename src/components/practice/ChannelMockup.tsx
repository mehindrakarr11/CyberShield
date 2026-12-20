import { Globe, Info, Mail, MessageCircle, MessageSquare, Phone, UserCircle } from "lucide-react";
import type { Channel } from "@/types/content";

// A simple picture of where the message arrived (SMS, WhatsApp, email ...), built from plain
// HTML so screen readers get the real text. Everything shown is fictional (FR-SCEN-08).

export interface ChannelLabels {
  sms: string;
  whatsapp: string;
  email: string;
  call: string;
  website: string;
  social: string;
  other: string;
  from: string; // contains {sender}
}

export function ChannelMockup({
  channel,
  sender,
  text,
  labels,
}: {
  channel: Channel;
  sender: string | null;
  text: string;
  labels: ChannelLabels;
}) {
  const label = labels[channel];
  const from = sender ? labels.from.replace("{sender}", sender) : null;
  const frame = "overflow-hidden rounded-xl border-2 border-line-strong bg-white";
  const bar = "flex items-center gap-2 px-4 py-2 text-sm font-bold";

  let body: React.ReactNode;
  switch (channel) {
    case "sms":
      body = (
        <>
          <div className={`${bar} bg-navy-100 text-navy-950`}>
            <MessageSquare aria-hidden="true" className="h-5 w-5" />
            {label}
          </div>
          <div className="p-4">
            {from && <p className="mb-2 text-sm font-semibold text-muted">{from}</p>}
            <p className="max-w-[90%] rounded-2xl rounded-tl-sm bg-navy-100 px-4 py-3 text-navy-950">
              {text}
            </p>
          </div>
        </>
      );
      break;
    case "whatsapp":
      body = (
        <>
          <div className={`${bar} bg-teal-800 text-white`}>
            <MessageCircle aria-hidden="true" className="h-5 w-5" />
            {label}
          </div>
          <div className="bg-teal-50 p-4">
            {from && <p className="mb-2 text-sm font-semibold text-muted">{from}</p>}
            <p className="max-w-[90%] rounded-2xl rounded-tl-sm border border-teal-100 bg-white px-4 py-3">
              {text}
            </p>
          </div>
        </>
      );
      break;
    case "email":
      body = (
        <>
          <div className={`${bar} bg-navy-100 text-navy-950`}>
            <Mail aria-hidden="true" className="h-5 w-5" />
            {label}
          </div>
          <div className="p-4">
            {from && (
              <p className="mb-3 border-b border-line pb-3 text-sm font-semibold text-muted">
                {from}
              </p>
            )}
            <p>{text}</p>
          </div>
        </>
      );
      break;
    case "call":
      body = (
        <div className="bg-navy-950 p-5 text-white">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-100">
            <Phone aria-hidden="true" className="h-5 w-5" />
            {label}
          </p>
          {from && <p className="mb-3 text-lg font-bold">{from}</p>}
          <p className="rounded-lg bg-navy-800 px-4 py-3">{text}</p>
        </div>
      );
      break;
    case "website":
      body = (
        <>
          <div className={`${bar} bg-navy-100 text-navy-950`}>
            <Globe aria-hidden="true" className="h-5 w-5" />
            <span>{label}</span>
            {sender && (
              <span className="ml-1 rounded bg-white px-2 py-0.5 font-normal">{sender}</span>
            )}
          </div>
          <div className="p-4">
            <p>{text}</p>
          </div>
        </>
      );
      break;
    case "social":
      body = (
        <div className="p-4">
          <p className="mb-2 flex items-center gap-2 font-bold text-navy-950">
            <UserCircle aria-hidden="true" className="h-8 w-8 text-muted" />
            <span>
              {sender ?? label}
              <span className="block text-sm font-normal text-muted">{label}</span>
            </span>
          </p>
          <p>{text}</p>
        </div>
      );
      break;
    default:
      body = (
        <div className="flex gap-3 p-4">
          <Info aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 text-teal-700" />
          <div>
            {from && <p className="mb-1 text-sm font-semibold text-muted">{from}</p>}
            <p>{text}</p>
          </div>
        </div>
      );
  }

  return (
    <figure aria-label={label} className={frame}>
      {body}
    </figure>
  );
}
