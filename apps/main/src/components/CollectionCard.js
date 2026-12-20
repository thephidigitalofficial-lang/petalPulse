import { Truck } from "lucide-react";
import { useRouter } from "next/router";

const StarRating = () => (
  <div className="!flex !items-center !gap-0.5 !mb-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <svg key={n} width="12" height="12" viewBox="0 0 24 24" fill="#F5A623" stroke="#F5A623" strokeWidth="1">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ))}
    <span className="!text-[0.68rem] !text-[#888] ![font-family:Manrope,sans-serif] !ml-1">5.0</span>
  </div>
);

const TruckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="1" />
    <path d="M16 8h4l3 5v3h-7V8z" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);

export default function CollectionCard({ collection }) {
  const router = useRouter();

  const hasSameDayDelivery =
    Array.isArray(collection.shifts) && collection.shifts.some((s) => s.isActive);

  return (
    <div
      className="!cursor-pointer !bg-white"
      onClick={() => router.push(`/details/${collection._id}`)}
    >
      {/* Image */}
      <div className="!relative !overflow-hidden !rounded-xl !bg-[#f7f7f7] !aspect-square !mb-3">
        <img
          loading="lazy"
          src={collection.src}
          srcSet={collection.srcset || undefined}
          sizes="(max-width: 767px) 50vw, 25vw"
          alt={collection.name}
          draggable={false}
          className="!w-full !h-full !object-cover !transition-transform !duration-300 hover:!scale-105"
        />
      </div>

      {/* Info */}
      <div className="!px-0.5">
        {/* Name */}
        <p className="!text-[#1a1a1a] !text-sm !font-normal lg:!text-[18px] lg:!font-semibold ![font-family:Manrope,sans-serif] !leading-snug !mb-1 !line-clamp-2">
          {collection.name}
        </p>

        {/* Stars */}
        <StarRating />

        {/* Price */}
        <div className="flex items-center justify-between !my-2">
          {collection.size > 0 && (
            <p className="!text-[#1a1a1a] !text-base !font-bold ![font-family:Manrope,sans-serif] ">
              ₹{collection.size.toLocaleString("en-IN")}
            </p>
          )}

          {/* Same Day Delivery badge */}
          {hasSameDayDelivery && (
            <div className="!inline-flex mr-4 !text-white !items-center !gap-1.5 !bg-[#D39DAB] !rounded-md !px-1 !py-1">
              <Truck className="w-[10px] h-[10px] text-white" />
              <span className="!text-[10px] !font-semibold !text-white ![font-family:Manrope,sans-serif] !whitespace-nowrap">
                Same Day Delivery
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
