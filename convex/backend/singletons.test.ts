import { ConvexError } from "convex/values";
import { describe, expect, it, vi } from "vitest";

import {
  getCurrentUserStreakSingleton,
  getCurrentUserSubscriptionSingleton,
  upsertCurrentUserStreakSingleton,
  upsertCurrentUserSubscriptionSingleton,
} from "./singletons";
import { asId } from "../test/helpers";

function getConvexErrorData(error: unknown): Record<string, unknown> {
  if (error instanceof ConvexError) {
    return (error.data ?? {}) as Record<string, unknown>;
  }
  return {};
}

function makeCollectDb(rowsByTable: Record<string, unknown[]>) {
  const query = vi.fn((table: string) => ({
    withIndex: vi.fn((_indexName: string, buildIndex: (q: unknown) => unknown) => {
      buildIndex({ eq: vi.fn(() => null) });
      return {
        collect: vi.fn(async () => rowsByTable[table] ?? []),
      };
    }),
  }));

  return {
    query,
  };
}

describe("singletons", () => {
  it("getCurrentUserStreakSingleton returns the newest row", async () => {
    const userId = asId<"users">("users:1");
    const older = {
      _id: asId<"streaks">("streaks:1"),
      _creationTime: 100,
      userId,
    };
    const latest = {
      _id: asId<"streaks">("streaks:2"),
      _creationTime: 200,
      userId,
    };
    const ctx = { db: makeCollectDb({ streaks: [older, latest] }) };

    await expect(getCurrentUserStreakSingleton(ctx as never, userId)).resolves.toEqual(latest);
  });

  it("getCurrentUserSubscriptionSingleton returns the newest row", async () => {
    const userId = asId<"users">("users:1");
    const older = {
      _id: asId<"subscriptions">("subscriptions:1"),
      _creationTime: 100,
      userId,
    };
    const latest = {
      _id: asId<"subscriptions">("subscriptions:2"),
      _creationTime: 300,
      userId,
    };
    const ctx = { db: makeCollectDb({ subscriptions: [latest, older] }) };

    await expect(getCurrentUserSubscriptionSingleton(ctx as never, userId)).resolves.toEqual(
      latest
    );
  });

  it("upsertCurrentUserStreakSingleton creates a row when none exists", async () => {
    const userId = asId<"users">("users:1");
    const createdId = asId<"streaks">("streaks:new");
    const createdRow = {
      _id: createdId,
      _creationTime: 1000,
      userId,
      currentStreak: 4,
      longestStreak: 7,
      lastCookDate: "2026-02-18",
      freezesRemaining: 1,
    };

    const db = {
      ...makeCollectDb({ streaks: [] }),
      insert: vi.fn(async () => createdId),
      get: vi.fn(async () => createdRow),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    const ctx = { db };

    await expect(
      upsertCurrentUserStreakSingleton(ctx as never, userId, {
        currentStreak: 4,
        longestStreak: 7,
        lastCookDate: "2026-02-18",
        freezesRemaining: 1,
      })
    ).resolves.toEqual(createdRow);

    expect(db.insert).toHaveBeenCalledWith("streaks", {
      userId,
      currentStreak: 4,
      longestStreak: 7,
      lastCookDate: "2026-02-18",
      freezesRemaining: 1,
    });
  });

  it("upsertCurrentUserStreakSingleton throws INTERNAL_ERROR if created row cannot be loaded", async () => {
    const userId = asId<"users">("users:1");
    const db = {
      ...makeCollectDb({ streaks: [] }),
      insert: vi.fn(async () => asId<"streaks">("streaks:new")),
      get: vi.fn(async () => null),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    const ctx = { db };

    try {
      await upsertCurrentUserStreakSingleton(ctx as never, userId, {
        currentStreak: 1,
        longestStreak: 1,
        freezesRemaining: 2,
      });
      throw new Error("Expected upsertCurrentUserStreakSingleton to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("INTERNAL_ERROR");
      expect(String(data.message)).toContain("create streak");
    }
  });

  it("upsertCurrentUserStreakSingleton updates newest row and dedupes duplicates", async () => {
    const userId = asId<"users">("users:1");
    const oldestId = asId<"streaks">("streaks:oldest");
    const latestId = asId<"streaks">("streaks:latest");
    const middleId = asId<"streaks">("streaks:middle");
    const rows = [
      { _id: oldestId, _creationTime: 100, userId },
      { _id: latestId, _creationTime: 300, userId },
      { _id: middleId, _creationTime: 200, userId },
    ];
    const updatedRow = {
      _id: latestId,
      _creationTime: 300,
      userId,
      currentStreak: 8,
      longestStreak: 10,
      lastCookDate: "2026-02-19",
      freezesRemaining: 0,
    };

    const db = {
      ...makeCollectDb({ streaks: rows }),
      patch: vi.fn(async () => null),
      delete: vi.fn(async () => null),
      get: vi.fn(async () => updatedRow),
      insert: vi.fn(),
    };
    const ctx = { db };

    await expect(
      upsertCurrentUserStreakSingleton(ctx as never, userId, {
        currentStreak: 8,
        longestStreak: 10,
        lastCookDate: "2026-02-19",
        freezesRemaining: 0,
      })
    ).resolves.toEqual(updatedRow);

    expect(db.patch).toHaveBeenCalledWith(latestId, {
      currentStreak: 8,
      longestStreak: 10,
      lastCookDate: "2026-02-19",
      freezesRemaining: 0,
    });
    expect(db.delete).toHaveBeenCalledTimes(2);
    expect(db.delete).toHaveBeenCalledWith(oldestId);
    expect(db.delete).toHaveBeenCalledWith(middleId);
  });

  it("upsertCurrentUserStreakSingleton throws INTERNAL_ERROR if updated row cannot be loaded", async () => {
    const userId = asId<"users">("users:1");
    const latestId = asId<"streaks">("streaks:latest");
    const rows = [{ _id: latestId, _creationTime: 200, userId }];
    const db = {
      ...makeCollectDb({ streaks: rows }),
      patch: vi.fn(async () => null),
      delete: vi.fn(async () => null),
      get: vi.fn(async () => null),
      insert: vi.fn(),
    };
    const ctx = { db };

    try {
      await upsertCurrentUserStreakSingleton(ctx as never, userId, {
        currentStreak: 2,
        longestStreak: 4,
        freezesRemaining: 1,
      });
      throw new Error("Expected upsertCurrentUserStreakSingleton to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("INTERNAL_ERROR");
      expect(String(data.message)).toContain("update streak");
    }
  });

  it("upsertCurrentUserSubscriptionSingleton creates when row is missing", async () => {
    const userId = asId<"users">("users:1");
    const createdId = asId<"subscriptions">("subscriptions:new");
    const createdRow = {
      _id: createdId,
      _creationTime: 500,
      userId,
      tier: "premium",
      status: "active",
      aiGenerationsUsedThisWeek: 2,
      weekResetAt: 1700000,
    };
    const db = {
      ...makeCollectDb({ subscriptions: [] }),
      insert: vi.fn(async () => createdId),
      get: vi.fn(async () => createdRow),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    const ctx = { db };

    await expect(
      upsertCurrentUserSubscriptionSingleton(ctx as never, userId, {
        tier: "premium",
        status: "active",
        platform: "ios",
        platformReceipt: "r-1",
        expiresAt: 1900000,
        aiGenerationsUsedThisWeek: 2,
        weekResetAt: 1700000,
      })
    ).resolves.toEqual(createdRow);

    expect(db.insert).toHaveBeenCalledWith("subscriptions", {
      userId,
      tier: "premium",
      status: "active",
      platform: "ios",
      platformReceipt: "r-1",
      expiresAt: 1900000,
      aiGenerationsUsedThisWeek: 2,
      weekResetAt: 1700000,
    });
  });

  it("upsertCurrentUserSubscriptionSingleton updates newest row and deletes duplicates", async () => {
    const userId = asId<"users">("users:1");
    const latestId = asId<"subscriptions">("subscriptions:latest");
    const duplicateId = asId<"subscriptions">("subscriptions:dup");
    const rows = [
      { _id: duplicateId, _creationTime: 100, userId },
      { _id: latestId, _creationTime: 200, userId },
    ];
    const updatedRow = {
      _id: latestId,
      _creationTime: 200,
      userId,
      tier: "free",
      status: "cancelled",
      aiGenerationsUsedThisWeek: 0,
      weekResetAt: 1900000,
    };

    const db = {
      ...makeCollectDb({ subscriptions: rows }),
      patch: vi.fn(async () => null),
      delete: vi.fn(async () => null),
      get: vi.fn(async () => updatedRow),
      insert: vi.fn(),
    };
    const ctx = { db };

    await expect(
      upsertCurrentUserSubscriptionSingleton(ctx as never, userId, {
        tier: "free",
        status: "cancelled",
        aiGenerationsUsedThisWeek: 0,
        weekResetAt: 1900000,
      })
    ).resolves.toEqual(updatedRow);

    expect(db.patch).toHaveBeenCalledWith(latestId, {
      tier: "free",
      status: "cancelled",
      platform: undefined,
      platformReceipt: undefined,
      expiresAt: undefined,
      aiGenerationsUsedThisWeek: 0,
      weekResetAt: 1900000,
    });
    expect(db.delete).toHaveBeenCalledTimes(1);
    expect(db.delete).toHaveBeenCalledWith(duplicateId);
  });

  it("upsertCurrentUserSubscriptionSingleton throws when updated row is missing", async () => {
    const userId = asId<"users">("users:1");
    const latestId = asId<"subscriptions">("subscriptions:latest");
    const rows = [{ _id: latestId, _creationTime: 200, userId }];
    const db = {
      ...makeCollectDb({ subscriptions: rows }),
      patch: vi.fn(async () => null),
      delete: vi.fn(async () => null),
      get: vi.fn(async () => null),
      insert: vi.fn(),
    };
    const ctx = { db };

    try {
      await upsertCurrentUserSubscriptionSingleton(ctx as never, userId, {
        tier: "premium",
        status: "active",
        aiGenerationsUsedThisWeek: 1,
        weekResetAt: 2000000,
      });
      throw new Error("Expected upsertCurrentUserSubscriptionSingleton to throw");
    } catch (error) {
      const data = getConvexErrorData(error);
      expect(data.code).toBe("INTERNAL_ERROR");
      expect(String(data.message)).toContain("update subscription");
    }
  });
});
