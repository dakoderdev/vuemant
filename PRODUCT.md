# Vuement — Product & Architecture

> A fictional premium architectural lighting brand with an immersive, interactive ecommerce experience.

## 1. Product Overview

**Vuement** is a fictional luxury lighting and interior objects retailer specializing in sculptural lamps, architectural lighting fixtures and glass-based lighting designs.

The project explores the intersection of digital product presentation, immersive web experiences and modern ecommerce infrastructure.

Its defining feature is an interactive WebGL environment inspired by ribbed glass, refraction, light diffusion and architectural materials.

Vuement is not intended to be a conventional ecommerce template. The storefront should communicate the same level of craftsmanship and visual intentionality as the products it sells.

### Product objectives

- Build a complete, publicly accessible ecommerce storefront.
- Create a distinctive visual identity centered around interactive WebGL experiences.
- Integrate a real commerce platform rather than implementing a mock commerce backend.
- Demonstrate modern headless commerce architecture.
- Explore the relationship between product visualization, configuration and purchasing.
- Maintain a clear separation between presentation, commerce infrastructure and business logic.

### Target audience

Design-conscious consumers, architects, interior designers and individuals interested in premium lighting and contemporary furniture.

## 2. Product Identity

**Brand:** Vuement

**Industry:** Luxury architectural lighting and interior design.

**Positioning:** Contemporary, sculptural, material-focused and editorial.

**Product categories:**
- Table lamps
- Floor lamps
- Pendant lights
- Wall lights
- Glass lighting objects
- Limited-edition collections

**Visual direction:**

The visual language should draw inspiration from contemporary furniture brands, architectural studios and luxury design publications.

Key characteristics:
- Warm, controlled lighting.
- Strong typography and editorial layouts.
- Generous negative space.
- Material-focused product photography.
- Restrained color palettes.
- Subtle transitions and interaction.
- Experimental WebGL compositions.

The experience should feel premium without relying on excessive decorative elements.

## 3. Technical Architecture

### Architectural approach

Vuement follows a headless commerce architecture.

The storefront and commerce engine are separate systems with distinct responsibilities.

The frontend controls presentation and user interaction. Shopify manages the commercial infrastructure.

### System overview

```text
                    CUSTOMER
                       |
                       v
              +------------------+
              |   NEXT.JS APP    |
              |                  |
              |  Storefront UI   |
              |  Product Pages   |
              |  WebGL Scenes    |
              |  Shopping Cart   |
              +------------------+
                       |
                       v
              +------------------+
              | SHOPIFY STOREFRONT|
              |       API        |
              +------------------+
                       |
                       v
              +------------------+
              |     SHOPIFY      |
              |                  |
              | Product Catalog  |
              | Collections      |
              | Variants          |
              | Inventory         |
              | Cart              |
              | Checkout          |
              | Orders             |
              +------------------+
                       |
                       v
              +------------------+
              | PAYMENT PROVIDER |
              +------------------+
```

### Responsibility boundaries

**Next.js — Presentation and application layer**

Responsible for:
- Rendering the storefront.
- Routing and navigation.
- Product discovery.
- Product detail pages.
- Interactive product experiences.
- WebGL rendering.
- Client-side interaction.
- Cart presentation and interaction.
- Responsive layouts and accessibility.

**Shopify — Commerce layer**

Responsible for:
- Product records.
- Product variants.
- Collections.
- Pricing.
- Inventory.
- Cart management.
- Checkout.
- Discounts.
- Orders.
- Merchant administration.

**Payment infrastructure**

Payments should be handled through Shopify's supported checkout and payment infrastructure.

The application must not independently collect or store payment credentials.

## 4. Technology Stack

| Technology | Responsibility |
|---|---|
| Next.js | Application framework |
| React | UI composition |
| TypeScript | Static typing |
| Tailwind CSS | Styling |
| Three.js | WebGL rendering |
| React Three Fiber | React integration for Three.js |
| Shopify | Commerce infrastructure |
| Shopify Storefront API | Storefront integration |
| Vercel | Deployment and hosting |
| Git | Version control |

### Technology principles

- Prefer established ecosystem conventions over unnecessary abstractions.
- Use Shopify as the source of truth for commerce data.
- Avoid maintaining duplicate product, inventory or order databases.
- Keep WebGL implementation independent of commerce logic.
- Prioritize maintainability and clear architectural boundaries.
- Avoid introducing dependencies without a concrete requirement.

## 5. Application Architecture

The application should maintain a clear separation between the following areas:

### Storefront

Responsible for the customer-facing experience.

Includes:
- Homepage.
- Navigation.
- Product listings.
- Collection pages.
- Product detail pages.
- Search and filtering.
- Shopping cart.
- Checkout entry points.

### Experience Layer

Responsible for the immersive visual identity.

Includes:
- WebGL backgrounds.
- Interactive lighting environments.
- Material simulations.
- Product visualization.
- Motion and transitions.

WebGL scenes should be isolated from commerce functionality. A rendering failure must not prevent customers from browsing products or purchasing them.

### Commerce Integration

Responsible for communication with Shopify.

Includes:
- Product retrieval.
- Collection retrieval.
- Variant selection.
- Cart creation.
- Cart updates.
- Checkout URL retrieval.

Shopify responses should be translated into application-level types where appropriate, preventing Shopify-specific data structures from leaking throughout unrelated components.

### Shared Application Infrastructure

Responsible for reusable application concerns.

Includes:
- Type definitions.
- Formatting utilities.
- Shared components.
- Error handling.
- Environment configuration.
- API clients.

## 6. Commerce Domain

Shopify is the authoritative source for the commerce domain.

The application should understand the following entities:

| Entity | Description |
|---|---|
| Product | A lighting object sold by Vuement |
| Collection | A curated group of products |
| Product Variant | A purchasable product configuration |
| Cart | A customer's current shopping selection |
| Cart Line | A product variant and its selected quantity |
| Buyer Identity | Customer information associated with a cart |
| Checkout | The transaction process |
| Order | A completed purchase |

### Product configuration

Lighting products may have multiple configurations.

Examples:
- Glass finish: Clear, amber, smoked.
- Frame finish: Brushed steel, matte black, polished brass.
- Dimensions: Different available sizes.
- Light temperature: Warm, neutral, cool.

Where applicable, these configurations should be represented through Shopify product variants rather than independent frontend-only product records.

The product experience should reflect the selected variant, including its price, availability and relevant imagery.

## 7. WebGL Experience

The interactive ribbed-glass prototype is the initial visual foundation of Vuement.

It should eventually become part of the brand's signature homepage experience.

### Initial experience

A full-screen WebGL environment featuring vertically oriented translucent ribbed surfaces.

Characteristics:
- Warm amber and golden lighting.
- Vertical glass geometry.
- Light diffusion and refraction.
- Mouse-responsive scene interaction.
- Smooth movement.
- Central editorial typography.

### Architectural requirements

The WebGL experience must be treated as an independent presentation component.

It should:
- Have its own rendering lifecycle.
- Handle viewport resizing.
- Clean up GPU resources.
- Support responsive behavior.
- Respect reduced-motion preferences.
- Provide a fallback when WebGL is unavailable.
- Avoid blocking the primary storefront interface.

The experience must not contain product or commerce business logic.

## 8. Initial Application Routes

| Route | Purpose |
|---|---|
| `/` | Immersive brand homepage |
| `/collections` | Collection discovery |
| `/collections/[handle]` | Individual collection |
| `/products/[handle]` | Product detail |
| `/search` | Product search |
| `/cart` | Shopping cart |
| `/pages/about` | Brand information |

Additional routes can be introduced when justified by actual product requirements.

## 9. Development Environment

The initial project should use a Shopify development store.

The development environment must support:
- Fictional product catalogs.
- Test product variants.
- Collection management.
- Inventory configuration.
- Storefront API integration.
- Cart operations.
- Test checkout.

No real business registration or live payment processing is required for the initial project.

The storefront should be independently deployable through Vercel.

Shopify development store password restrictions must be considered when planning public demonstrations.

## 10. Development Phases

### Phase 1 — Brand & Storefront

- Establish the visual identity.
- Refine the existing WebGL prototype.
- Build the homepage.
- Implement navigation.
- Create collection layouts.
- Create product detail layouts.
- Establish responsive behavior.

### Phase 2 — Shopify Integration

- Create the Shopify development store.
- Populate the catalog.
- Configure collections and variants.
- Connect the Storefront API.
- Retrieve products dynamically.
- Implement cart functionality.
- Integrate Shopify checkout.

### Phase 3 — Product Experience

- Develop product-specific visualizations.
- Explore material and finish configuration.
- Synchronize product selection with Shopify variants.
- Improve product photography and presentation.
- Introduce richer interactions.

### Phase 4 — Ecommerce Refinement

- Improve search and filtering.
- Implement loading and error states.
- Review accessibility.
- Optimize WebGL performance.
- Validate cart persistence.
- Test checkout flows.
- Refine mobile experiences.

## 11. Non-Goals

The initial project is not intended to:

- Build a custom commerce backend.
- Reimplement Shopify functionality.
- Process real customer payments.
- Maintain an independent inventory database.
- Introduce unnecessary microservices.
- Turn the storefront into a generic ecommerce template.
- Prioritize visual complexity over usability.

## 12. Definition of Success

Vuement should demonstrate that a highly customized, visually ambitious storefront can coexist with established ecommerce infrastructure.

The finished project should communicate three competencies:

1. **Frontend engineering:** Building polished, responsive and interactive customer experiences.
2. **Graphics engineering:** Integrating real-time WebGL experiences into a production-oriented application.
3. **Commerce engineering:** Integrating an established commerce platform and understanding the underlying purchasing workflows.

The ultimate objective is not simply to create an attractive website, but to build a convincing example of a modern, custom headless ecommerce storefront.