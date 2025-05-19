// NO 'use client' (or it could be a client component directly if no server logic is needed at all for the shell)

// Assuming your client logic is in 'product-client-page.tsx' in the same directory
import ProductPageClient from './product-client-page';

// No generateStaticParams needed here because the path /product-list/product is static.


export default function ProductPage() {
  // This page component itself doesn't directly use mode or id from path params anymore.
  // All dynamic data (mode, id) will be read from query params by ProductPageClient.
  return <ProductPageClient />;
}