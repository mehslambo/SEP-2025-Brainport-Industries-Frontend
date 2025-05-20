"use client";

import { Suspense, useState } from "react";
import ProductPageClient, { ViewingMode } from "./product-client-page";
import { useSearchParams } from "next/navigation";

// Create a separate component that uses the hook
function ProductPageWrapper() {
  const searchParams = useSearchParams();
  const viewingMode = searchParams.get("mode") as ViewingMode;
  const [productId, setProductId] = useState(searchParams.get("product_id") as string);

  return (
    <ProductPageClient
      viewingMode={viewingMode}
      productId={productId}
      setProductId={setProductId}
    />
  );
}

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-600"></div>
          <span className="ml-4 text-gray-600">Loading product...</span>
        </div>
      }
    >
      <ProductPageWrapper />
    </Suspense>
  );
}
