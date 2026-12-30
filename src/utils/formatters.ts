export function formatDuration(offer: any): string {
  if (offer.offerType !== "service") return "";
  const unit: string = offer.durationUnit ?? "min";
  const min = offer.durationMin ?? offer.duration ?? 0;
  const max = offer.durationMax;
  if (offer.durationIsRange && max != null) {
    return `entre ${min} et ${max} ${unit}${min > 1 || max > 1 ? "s" : ""}`;
  }
  return `${min} ${unit}${min > 1 ? "s" : ""}`;
}
