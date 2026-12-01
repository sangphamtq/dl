import { Glyph, type GlyphName } from "@/components/site/glyphs";
import { tierPriceLabel, type TicketTier } from "@/lib/tickets";
import { cn } from "@/lib/utils";

export type VisitRow = {
  glyph: GlyphName;
  label: string;
  value: string;
  /** Fallback value (e.g. "Cả ngày" when no hours were entered) — drawn lighter. */
  muted?: boolean;
};

export type VisitCardProps = {
  rows: VisitRow[];
  ticketFree: boolean;
  tiers: TicketTier[];
  ticketInfo?: string | null;
  bookingUrl: string | null;
  phone: string | null;
  website: string | null;
};

// Ticket-stub card: facts on top, a perforation, then what you pay to get in and how to book.
export function VisitCard({
  rows,
  ticketFree,
  tiers,
  ticketInfo = null,
  bookingUrl,
  phone,
  website,
}: VisitCardProps) {
  const hasTicket = ticketFree || tiers.length > 0 || !!ticketInfo;
  const hasStub = hasTicket || !!bookingUrl;
  const hasContacts = !!(phone || website);
  if (rows.length === 0 && !hasStub && !hasContacts) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      {rows.length > 0 && (
        <div className="space-y-3 p-5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-start justify-between gap-3">
              <span className="inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
                <Glyph name={r.glyph} className="size-4 shrink-0 -translate-y-px" />
                {r.label}
              </span>
              <span
                className={cn(
                  "text-right text-sm font-semibold",
                  r.muted && "font-medium text-muted-foreground",
                )}
              >
                {r.value}
              </span>
            </div>
          ))}
        </div>
      )}
      {hasStub && (
        <>
          {rows.length > 0 && (
            <div className="relative h-4">
              <span
                aria-hidden
                className="absolute -left-2 top-1/2 size-4 -translate-y-1/2 rounded-full bg-background"
              />
              <span
                aria-hidden
                className="absolute -right-2 top-1/2 size-4 -translate-y-1/2 rounded-full bg-background"
              />
              <div className="absolute inset-x-4 top-1/2 border-t border-dashed border-border" />
            </div>
          )}
          <div className={cn("p-5", rows.length > 0 && "pt-1")}>
            {ticketFree ? (
              <p className="flex items-center gap-2 text-lg font-bold tracking-tight text-primary">
                <Glyph name="ticket" className="size-4 shrink-0 text-muted-foreground" />
                Miễn phí
              </p>
            ) : tiers.length > 0 ? (
              <TierList tiers={tiers} />
            ) : null}
            {ticketInfo && (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {ticketInfo}
              </p>
            )}
            {bookingUrl && (
              <div className={cn(hasTicket && "mt-4")}>
                <BookButton href={bookingUrl} />
              </div>
            )}
          </div>
        </>
      )}
      <ContactRows phone={phone} website={website} bordered={rows.length > 0 || hasStub} />
    </div>
  );
}

function TierList({ tiers }: { tiers: TicketTier[] }) {
  return (
    <dl className="space-y-1.5 text-sm">
      {tiers.map((t, i) => (
        <div key={i} className="flex items-center justify-between gap-3">
          <dt className="flex min-w-0 items-center gap-2 text-muted-foreground">
            {i === 0 ? (
              <Glyph name="ticket" className="size-4 shrink-0 -translate-y-px" />
            ) : (
              <span aria-hidden className="size-4 shrink-0" />
            )}
            <span>
              {t.label}
              {t.note && <span className="ml-1 text-xs">({t.note})</span>}
            </span>
          </dt>
          <dd className="font-semibold tabular-nums text-primary">{tierPriceLabel(t)}</dd>
        </div>
      ))}
    </dl>
  );
}

function BookButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full items-center justify-center rounded-lg bg-warm px-4 py-2.5 text-sm font-semibold text-warm-foreground transition-colors hover:bg-warm/90"
    >
      Đặt chỗ
    </a>
  );
}

function ContactRows({
  phone,
  website,
  bordered,
}: {
  phone: string | null;
  website: string | null;
  bordered: boolean;
}) {
  if (!phone && !website) return null;
  const webLabel = website
    ?.replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
  return (
    <div className={cn("p-2 text-sm", bordered && "border-t border-border/60")}>
      {phone && (
        <a
          href={`tel:${phone.replace(/\s+/g, "")}`}
          className="flex items-center gap-2.5 rounded-lg px-2 py-2.5 font-medium transition-colors hover:bg-muted/60 hover:text-primary"
        >
          <Glyph name="phone" className="size-4 shrink-0 text-muted-foreground" />
          {phone}
        </a>
      )}
      {website && (
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-lg px-2 py-2.5 font-medium transition-colors hover:bg-muted/60 hover:text-primary"
        >
          <Glyph name="globe" className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{webLabel}</span>
        </a>
      )}
    </div>
  );
}
