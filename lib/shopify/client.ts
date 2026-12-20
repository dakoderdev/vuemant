const API_VERSION = "2026-10";
/** Seconds before a change made in Shopify can show up on the site. */
const REVALIDATE = 60;

function env(name: "SHOPIFY_STORE_DOMAIN" | "SHOPIFY_STOREFRONT_PRIVATE_TOKEN") {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Add it to .env.local; see README.md.`);
  return value;
}

/** Runs a Storefront API query. Server only: it uses the private token. Anything about a cart must be `fresh`. */
export async function shopifyQuery<T>(
  query: string,
  variables: Record<string, unknown> = {},
  { fresh = false } = {},
): Promise<T> {
  const response = await fetch(`https://${env("SHOPIFY_STORE_DOMAIN")}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Shopify-Storefront-Private-Token": env("SHOPIFY_STOREFRONT_PRIVATE_TOKEN"),
    },
    body: JSON.stringify({ query, variables }),
    ...(fresh ? { cache: "no-store" } : { next: { revalidate: REVALIDATE } }),
  });
  if (!response.ok) throw new Error(`Shopify responded with ${response.status}`);

  const { data, errors } = (await response.json()) as { data?: T; errors?: { message: string }[] };
  if (errors?.length || !data) {
    throw new Error(`Shopify query failed: ${errors?.map(({ message }) => message).join("; ") ?? "no data"}`);
  }
  return data;
}
