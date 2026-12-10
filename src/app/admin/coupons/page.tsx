import { prisma } from "@/lib/db";
import { CouponManager } from "./CouponManager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { code: "asc" },
    include: { _count: { select: { orders: true } } },
  });

  const active = coupons.filter((c) => c.isActive).length;

  return (
    <div>
      <p className="eyebrow">Backoffice</p>
      <h1 className="font-display mt-3 text-3xl font-semibold md:text-4xl">Coupons</h1>
      <p className="mt-1.5 text-sm text-muted">
        {coupons.length} codes · {active} active · the checkout applies them automatically
      </p>

      <CouponManager
        coupons={JSON.parse(
          JSON.stringify(
            coupons.map((c) => ({
              id: c.id,
              code: c.code,
              percentOff: c.percentOff,
              amountOffCents: c.amountOffCents,
              minSubtotalCents: c.minSubtotalCents,
              maxRedemptions: c.maxRedemptions,
              timesUsed: c.timesUsed,
              expiresAt: c.expiresAt,
              isActive: c.isActive,
              orders: c._count.orders,
            })),
          ),
        )}
      />
    </div>
  );
}
