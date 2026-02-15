import { useMutation } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useDevUser(): Id<"users"> | null {
  const ensureUser = useMutation(api.users.ensureUser.ensureUser);
  const [userId, setUserId] = useState<Id<"users"> | null>(null);

  useEffect(() => {
    ensureUser().then(setUserId);
  }, [ensureUser]);

  return userId;
}
