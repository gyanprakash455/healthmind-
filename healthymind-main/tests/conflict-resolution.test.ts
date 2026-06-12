import { describe, it, expect, vi } from "vitest";
import { ConflictResolver } from "@/lib/pwa/conflict-resolution";

describe("ConflictResolver", () => {
  const clientData = { id: "1", text: "client version", updatedAt: "2026-05-04T12:00:00Z" };
  const serverData = { id: "1", text: "server version", updatedAt: "2026-05-04T11:00:00Z" };

  it("should return client data when no server data exists", () => {
    const result = ConflictResolver.resolve(clientData, null as any);
    expect(result.hadConflict).toBe(false);
    expect(result.data).toEqual(clientData);
  });

  it("should use client_wins strategy by default", () => {
    const result = ConflictResolver.resolve(clientData, serverData);
    expect(result.hadConflict).toBe(true);
    expect(result.data).toEqual(clientData);
  });

  it("should use server_wins when specified", () => {
    const result = ConflictResolver.resolve(clientData, serverData, "server_wins");
    expect(result.data).toEqual(serverData);
  });

  it("should merge data when merge strategy is used", () => {
    const result = ConflictResolver.resolve(clientData, serverData, "merge");
    expect(result.data.text).toBe("client version"); // Client overrides
    expect(result.hadConflict).toBe(true);
  });

  it("should mark as unresolved for manual strategy", () => {
    const result = ConflictResolver.resolve(clientData, serverData, "manual");
    expect(result.resolved).toBe(false);
    expect(result.hadConflict).toBe(true);
  });
});
