import { getCart } from "@/lib/shopify/cart";

/** For the header and the cart sheet. Reading the cart in the layout would stop every page from being static. */
export async function GET() {
  return Response.json(await getCart());
}
