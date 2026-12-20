import CollectionCard from "./CollectionCard";

function SkeletonCard() {
  return (
    <div className="!animate-pulse">
      <div className="!rounded-xl !bg-[#ede9e3] !aspect-square !mb-3" />
      <div className="!px-0.5 !flex !flex-col !gap-2">
        <div className="!h-3 !w-3/4 !rounded-full !bg-[#ede9e3]" />
        <div className="!h-3 !w-1/2 !rounded-full !bg-[#ede9e3]" />
        <div className="!h-4 !w-1/3 !rounded-full !bg-[#ede9e3] !mt-1" />
      </div>
    </div>
  );
}

const SKELETON_COUNT = 8;

export default function CollectionGrid({ products, onExplore, isLoading }) {
  if (isLoading) {
    return (
      <div className="!w-full">
        <div className="!mt-6 !grid !grid-cols-2 md:!grid-cols-3 lg:!grid-cols-4 lg:!gap-x-4 !gap-x-1 !gap-y-6">
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="!text-center !py-16 !opacity-50 ![font-family:Manrope,sans-serif]">
        <p>No Products match your filters.</p>
      </div>
    );
  }

  return (
    <div className="!w-full">
      <div className="!mt-6 !grid !grid-cols-2 md:!grid-cols-3 lg:!grid-cols-4  lg:!gap-x-4 !gap-x-1 !gap-y-6">
        {products.map((product) => (
          <CollectionCard
            key={product._id || product.slug}
            collection={product}
            onExplore={onExplore}
          />
        ))}
      </div>
    </div>
  );
}
