import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { Product, ShoppingItem } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateCheckoutSession,
  useGetCart,
  useGetProduct,
  useIsStripeConfigured,
} from "../hooks/useQueries";
import { CATEGORY_META } from "../lib/categoryMeta";

// Single product row fetches its own data
function OrderItem({ productId }: { productId: string }) {
  const { data: product } = useGetProduct(productId);
  const meta = product
    ? (CATEGORY_META[product.category] ?? CATEGORY_META.Other)
    : null;
  const price = product ? (Number(product.priceCents) / 100).toFixed(2) : "—";

  if (!product)
    return (
      <div className="flex justify-between items-center py-2">
        <Skeleton className="h-4 w-48 bg-secondary/50" />
        <Skeleton className="h-4 w-16 bg-secondary/50" />
      </div>
    );

  return (
    <div className="flex justify-between items-center py-2 border-b border-border last:border-0">
      <div className="min-w-0">
        <p className="font-medium text-sm truncate">{product.title}</p>
        <p className="text-xs text-muted-foreground">
          {meta?.icon} {product.category}
        </p>
      </div>
      <span className="font-mono text-primary font-semibold ml-4 flex-shrink-0">
        ${price}
      </span>
    </div>
  );
}

// Products fetcher hook for a fixed number of IDs (max 20)
function useProductList(productIds: string[]) {
  const p1 = useGetProduct(productIds[0] ?? "");
  const p2 = useGetProduct(productIds[1] ?? "");
  const p3 = useGetProduct(productIds[2] ?? "");
  const p4 = useGetProduct(productIds[3] ?? "");
  const p5 = useGetProduct(productIds[4] ?? "");
  const p6 = useGetProduct(productIds[5] ?? "");
  const p7 = useGetProduct(productIds[6] ?? "");
  const p8 = useGetProduct(productIds[7] ?? "");
  const p9 = useGetProduct(productIds[8] ?? "");
  const p10 = useGetProduct(productIds[9] ?? "");

  const allQueries = [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10];
  const products = allQueries
    .slice(0, productIds.length)
    .map((q) => q.data)
    .filter((p): p is Product => !!p);
  const allLoaded = products.length === productIds.length;

  return { products, allLoaded };
}

function CheckoutContent({
  productIds,
  stripeConfigured,
}: {
  productIds: string[];
  stripeConfigured: boolean;
}) {
  const createCheckout = useCreateCheckoutSession();
  const { products, allLoaded } = useProductList(productIds);

  const totalCents = products.reduce((acc, p) => acc + Number(p.priceCents), 0);
  const total = (totalCents / 100).toFixed(2);

  const handlePay = async () => {
    if (!stripeConfigured) {
      toast.error(
        "Payment is not configured yet. Please contact the store admin.",
      );
      return;
    }

    const shoppingItems: ShoppingItem[] = products.map((p) => ({
      productName: p.title,
      currency: "usd",
      quantity: BigInt(1),
      priceInCents: p.priceCents,
      productDescription: p.description.slice(0, 200),
    }));

    try {
      const session = await createCheckout.mutateAsync(shoppingItems);
      if (!session?.url) throw new Error("Session URL missing");
      window.location.href = session.url;
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to create checkout session",
      );
    }
  };

  return (
    <div
      data-ocid="checkout.page"
      className="container mx-auto px-4 py-10 sm:px-6 max-w-lg"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-lg bg-primary/10">
          <CreditCard className="h-5 w-5 text-primary" />
        </div>
        <h1 className="font-display text-3xl font-bold">Checkout</h1>
      </div>

      {/* Order Summary */}
      <div className="card-glass rounded-xl p-6 mb-6">
        <h2 className="font-display text-lg font-semibold mb-4">
          Order Summary
        </h2>

        <div className="space-y-0 divide-y divide-border">
          {productIds.map((id) => (
            <OrderItem key={id} productId={id} />
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
          <span className="font-display text-lg font-semibold">Total</span>
          <span className="font-display text-2xl font-bold text-gradient-cyan">
            {allLoaded ? `$${total}` : "…"}
          </span>
        </div>
      </div>

      {/* Security Note */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
        <ShieldCheck className="h-4 w-4 text-primary flex-shrink-0" />
        <span>
          Payments processed securely by Stripe. Your financial data is never
          stored.
        </span>
      </div>

      {!stripeConfigured && (
        <div
          data-ocid="checkout.stripe.error_state"
          className="rounded-xl p-4 mb-4 bg-destructive/10 border border-destructive/30 text-sm text-destructive"
        >
          Payment is not configured. Please contact the store admin to set up
          Stripe.
        </div>
      )}

      <Button
        data-ocid="checkout.pay.primary_button"
        size="lg"
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-glow gap-2"
        onClick={handlePay}
        disabled={createCheckout.isPending || !allLoaded || !stripeConfigured}
      >
        {createCheckout.isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Processing…
          </>
        ) : (
          <>
            <CreditCard className="h-4 w-4" /> Pay{" "}
            {allLoaded ? `$${total}` : "…"} with Stripe
          </>
        )}
      </Button>

      <p className="text-center text-xs text-muted-foreground mt-4">
        You'll be redirected to Stripe's secure checkout page
      </p>
    </div>
  );
}

export default function CheckoutPage() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: cart, isLoading: cartLoading } = useGetCart();
  const { data: stripeConfigured } = useIsStripeConfigured();

  const productIds = cart?.products ?? [];

  if (!isAuthenticated) {
    return (
      <div
        className="container mx-auto px-4 py-20 text-center max-w-md"
        data-ocid="checkout.page"
      >
        <h2 className="font-display text-2xl font-bold mb-4">
          Sign in to checkout
        </h2>
        <Link to="/">
          <Button className="bg-primary text-primary-foreground">
            Go Home
          </Button>
        </Link>
      </div>
    );
  }

  if (cartLoading) {
    return (
      <div
        data-ocid="checkout.loading_state"
        className="container mx-auto px-4 py-10 max-w-lg"
      >
        <Skeleton className="h-8 w-48 mb-6 bg-secondary/50" />
        <Skeleton className="h-48 w-full rounded-xl bg-secondary/50" />
      </div>
    );
  }

  if (productIds.length === 0) {
    return (
      <div
        data-ocid="checkout.page"
        className="container mx-auto px-4 py-20 text-center max-w-md"
      >
        <CreditCard className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2">
          Your cart is empty
        </h2>
        <p className="text-muted-foreground mb-6">
          Add some products before checking out.
        </p>
        <Link to="/catalog">
          <Button
            data-ocid="checkout.browse.primary_button"
            className="bg-primary text-primary-foreground"
          >
            Browse Catalog
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <CheckoutContent
      productIds={productIds.slice(0, 10)}
      stripeConfigured={stripeConfigured ?? false}
    />
  );
}
