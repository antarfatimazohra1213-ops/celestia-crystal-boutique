import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/catalog.functions", () => ({ getPublicCatalog: vi.fn() }));

import { getPublicCatalog } from "@/lib/catalog.functions";
import { publicCatalogQuery, type PublicCatalog } from "@/lib/catalog-live";

const catalog: PublicCatalog = {
  games: [], offers: [], content: {}, banners: [],
  settings: {
    storeName: "CELESTIA", currency: "DZD", exchangeRates: {},
    whatsappNumber: "", whatsappDisplay: "", instagramUrl: null,
    facebookUrl: null, messengerUrl: null, contactEmail: null,
  },
};

afterEach(() => vi.resetAllMocks());

describe("catalog connection recovery", () => {
  it("recovers an interrupted initial catalog request using the real response", async () => {
    const client = new QueryClient();
    vi.mocked(getPublicCatalog).mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce(catalog);
    await expect(client.ensureQueryData({ ...publicCatalogQuery, retryDelay: 0 })).resolves.toEqual(catalog);
    expect(getPublicCatalog).toHaveBeenCalledTimes(2);
    client.clear();
  });

  it("stops retrying a persistent connection failure instead of inventing catalog data", async () => {
    const client = new QueryClient();
    vi.mocked(getPublicCatalog).mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(client.ensureQueryData({ ...publicCatalogQuery, retryDelay: 0 })).rejects.toThrow("Failed to fetch");
    expect(getPublicCatalog).toHaveBeenCalledTimes(3);
    expect(client.getQueryData(publicCatalogQuery.queryKey)).toBeUndefined();
    client.clear();
  });

  it("does not retry a server validation or authorization failure", async () => {
    const client = new QueryClient();
    vi.mocked(getPublicCatalog).mockRejectedValue(new Error("catalog_unavailable"));
    await expect(client.ensureQueryData({ ...publicCatalogQuery, retryDelay: 0 })).rejects.toThrow("catalog_unavailable");
    expect(getPublicCatalog).toHaveBeenCalledTimes(1);
    client.clear();
  });

  it("preserves the previously loaded catalog after an interrupted refresh", async () => {
    const client = new QueryClient();
    client.setQueryData(publicCatalogQuery.queryKey, catalog);
    vi.mocked(getPublicCatalog).mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(client.fetchQuery({ ...publicCatalogQuery, staleTime: 0, retryDelay: 0 })).rejects.toThrow("Failed to fetch");
    expect(client.getQueryData(publicCatalogQuery.queryKey)).toEqual(catalog);
    client.clear();
  });
});