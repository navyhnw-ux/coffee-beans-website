import { ProductDetailSkeleton } from "@/components/ui/Skeleton";

export default function ProductDetailLoading() {
  return (
    <div className="container mx-auto px-4 py-12">
      <ProductDetailSkeleton />
    </div>
  );
}
