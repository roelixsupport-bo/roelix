export const META_PIXEL_ID = "2189877235209434";

type MetaPixelFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: MetaPixelFunction;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: MetaPixelFunction;
    _fbq?: MetaPixelFunction;
  }
}

export type MetaContent = {
  id: string;
  quantity: number;
};

export type MetaCommerceEvent = {
  content_ids?: string[];
  content_name?: string;
  content_type?: "product";
  contents?: MetaContent[];
  num_items?: number;
  value?: number;
  currency: "EGP";
  order_id?: string;
};

const PURCHASE_STORAGE_PREFIX = "roelix_meta_purchase_";
const sentPurchases = new Set<string>();

export function initMetaPixel(): void {
  if (typeof window === "undefined" || window.fbq) return;

  const pixel: MetaPixelFunction = (...args) => {
    if (pixel.callMethod) pixel.callMethod(...args);
    else pixel.queue?.push(args);
  };
  pixel.push = pixel;
  pixel.loaded = true;
  pixel.version = "2.0";
  pixel.queue = [];
  window.fbq = pixel;
  window._fbq = window._fbq ?? pixel;

  try {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";

    const firstScript = document.getElementsByTagName("script")[0];
    if (firstScript?.parentNode) firstScript.parentNode.insertBefore(script, firstScript);
    else document.head.appendChild(script);

    pixel("init", META_PIXEL_ID);
    pixel("track", "PageView");
  } catch (error) {
    console.warn("Meta Pixel initialization was blocked", error);
  }
}

export function trackMetaEvent(
  eventName: "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase",
  options: MetaCommerceEvent,
): boolean {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return false;
  try {
    window.fbq("track", eventName, options);
    return true;
  } catch (error) {
    console.warn(`Meta Pixel ${eventName} event was blocked`, error);
    return false;
  }
}

export function trackPurchaseOnce(orderId: string, options: MetaCommerceEvent): boolean {
  if (!orderId.trim() || sentPurchases.has(orderId) || hasStoredPurchase(orderId)) return false;

  const sent = trackMetaEvent("Purchase", { ...options, order_id: orderId });
  if (!sent) return false;

  sentPurchases.add(orderId);
  try {
    window.localStorage.setItem(`${PURCHASE_STORAGE_PREFIX}${orderId}`, "1");
  } catch (localStorageError) {
    try {
      window.sessionStorage.setItem(`${PURCHASE_STORAGE_PREFIX}${orderId}`, "1");
    } catch (sessionStorageError) {
      console.warn("Could not persist Meta Pixel purchase deduplication", {
        localStorageError,
        sessionStorageError,
      });
    }
  }
  return true;
}

function hasStoredPurchase(orderId: string): boolean {
  try {
    if (window.localStorage.getItem(`${PURCHASE_STORAGE_PREFIX}${orderId}`) === "1") return true;
  } catch (error) {
    console.warn("Could not check Meta Pixel purchase deduplication in localStorage", error);
  }
  try {
    return window.sessionStorage.getItem(`${PURCHASE_STORAGE_PREFIX}${orderId}`) === "1";
  } catch (error) {
    console.warn("Could not check Meta Pixel purchase deduplication in sessionStorage", error);
    return false;
  }
}
