import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export default function ProductsLoading() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <div className="h-10 w-48 bg-sand/40 animate-pulse rounded-md" />
      </div>
      <ProductGridSkeleton count={6} />
    </div>
  );
}
