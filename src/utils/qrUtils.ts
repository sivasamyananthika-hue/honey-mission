/// <reference types="vite/client" />

/**
 * QR Code & URL generation utility for HoneyChain.
 * Ensures that QR codes always point to the production public deployed Vercel application,
 * never localhost or 127.0.0.1.
 */

const getPublicBaseUrl = (): string => {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> })?.env;
    if (metaEnv?.VITE_PUBLIC_APP_URL) {
      return metaEnv.VITE_PUBLIC_APP_URL.replace(/\/+$/, '');
    }
  } catch {
    // fallback
  }
  return 'https://honeychain-rose.vercel.app';
};

export const PUBLIC_APP_URL = getPublicBaseUrl();

export const getBottleQrUrl = (bottleId: string): string => {
  const cleanId = (bottleId || 'B001').trim().toUpperCase();
  return `${PUBLIC_APP_URL}/?bottle=${encodeURIComponent(cleanId)}`;
};
