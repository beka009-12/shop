import type { BannerItem, BannerPromotion } from "@/api/generated/models";

// Always built from the promotion, so a banner cannot advertise a discount it does not give
export function promotionLabel(
  promotion: Pick<BannerPromotion, "type" | "value"> | null | undefined,
): string | null {
  if (!promotion?.type) return null;
  const value = Number(promotion.value);
  return promotion.type === "PERCENT" ? `−${value}%` : `${value.toLocaleString("ru-RU")} сом`;
}

export const bannerDeadline = (banner: {
  promotion?: Pick<BannerPromotion, "endsAt"> | null;
  slot?: BannerItem["slot"] | { endAt?: string };
}): string | undefined => banner.promotion?.endsAt ?? banner.slot?.endAt;
