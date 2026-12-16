import { Platform } from "react-native";

/**
 * Registers the production web service worker. Development servers do not
 * serve the generated worker, and offline caching is only needed for an
 * exported build. Registration failures are deliberately silent: the app
 * remains fully usable online or offline after the first successful load.
 */
export function registerServiceWorker(): void {
  if (Platform.OS !== "web") {
    return;
  }

  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return;
  }

  if (!("serviceWorker" in navigator) || __DEV__) {
    return;
  }

  const { protocol, hostname } = window.location;
  const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
  if (protocol !== "https:" && !isLocalhost) {
    return;
  }

  void navigator.serviceWorker
    .register("/service-worker.js", { scope: "/" })
    .catch(() => undefined);
}
