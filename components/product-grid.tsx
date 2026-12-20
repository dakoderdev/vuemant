import { CardGrid, ImageCard } from "@/components/image-card";
import { formatPrice } from "@/lib/format";
import type { ProductSummary } from "@/lib/shopify/types";

export function ProductGrid({ products, row }: { products: ProductSummary[]; row?: boolean }) {
  return (
    <CardGrid row={row}>
      {products.map(({ handle, title, image, available, price, priceVaries }) => (
        <li key={handle}>
          <ImageCard href={`/products/${handle}`} image={image} transitionName={`product-${handle}`}>
            <h2>{title}</h2>
            <p className="shrink-0 text-white/70">
              {available ? `${priceVaries ? "From " : ""}${formatPrice(price)}` : "Sold out"}
            </p>
          </ImageCard>
        </li>
      ))}
    </CardGrid>
  );
}
