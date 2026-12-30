import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { db } from "../services/firebase";
import { AdminLog } from "../types/admin-log";
import { BusinessPage } from "../types/business-page";
import { Claim } from "../types/claim";
import { User } from "../types/user";

// 1. Stats
export interface AdminStats {
  totalUsers: number;
  blockedUsers: number;
  totalBusinessPages: number;
  totalOrders: number;
  pendingClaims: number;
}

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, "users"));
      const pagesSnap = await getDocs(collection(db, "businessPages"));
      const ordersSnap = await getDocs(collection(db, "orders"));
      const claimsSnap = await getDocs(
        query(collection(db, "claims"), where("status", "==", "pending")),
      );

      const users = usersSnap.docs.map((d) => d.data());
      const blocked = users.filter((u) => u.status === "blocked").length;

      setStats({
        totalUsers: usersSnap.size,
        blockedUsers: blocked,
        totalBusinessPages: pagesSnap.size,
        totalOrders: ordersSnap.size,
        pendingClaims: claimsSnap.size,
      });
    } catch (e) {
      console.error("Erreur stats admin:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, refresh: fetchStats };
}

// 2. Users
export function useAdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<
    "all" | "client" | "entrepreneur"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "blocked"
  >("all");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() }) as User));
    } catch (e) {
      console.error("Erreur users:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filtered = users.filter((u) => {
    const s = search.toLowerCase();
    const matchesSearch =
      u.displayName?.toLowerCase().includes(s) ||
      u.email?.toLowerCase().includes(s) ||
      u.uid.toLowerCase().includes(s);
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesStatus = statusFilter === "all" || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return {
    users: filtered,
    allUsers: users,
    loading,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    refresh: fetchUsers,
  };
}

// 3. Business pages
export function useAdminBusinessPages() {
  const [pages, setPages] = useState<BusinessPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | BusinessPage["type"]>(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | BusinessPage["status"]
  >("all");

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "businessPages"));
      setPages(
        snap.docs.map(
          (d) => ({ businessPageId: d.id, ...d.data() }) as BusinessPage,
        ),
      );
    } catch (e) {
      console.error("Erreur business pages:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const filtered = pages.filter((p) => {
    const s = search.toLowerCase();
    const matchesSearch =
      p.businessName?.toLowerCase().includes(s) ||
      p.description?.toLowerCase().includes(s) ||
      p.ownerUserId?.toLowerCase().includes(s);
    const matchesType = typeFilter === "all" || p.type === typeFilter;
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  return {
    pages: filtered,
    allPages: pages,
    loading,
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    statusFilter,
    setStatusFilter,
    refresh: fetchPages,
  };
}

// 4. Logs
export function useAdminLogs() {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, "adminLogs"), orderBy("timestamp", "desc")),
        );
        setLogs(
          snap.docs.map((d) => ({ logId: d.id, ...d.data() }) as AdminLog),
        );
      } catch (e) {
        console.error("Erreur logs:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return { logs, loading };
}

// 5. Claims for a user
export function useUserClaims(userDocId?: string) {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClaims = useCallback(async () => {
    if (!userDocId) {
      setClaims([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const snap = await getDocs(
        query(
          collection(db, "claims"),
          where("userId", "==", userDocId),
          orderBy("createdAt", "desc"),
        ),
      );
      setClaims(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Claim));
    } catch (e) {
      console.error("Erreur claims:", e);
    } finally {
      setLoading(false);
    }
  }, [userDocId]);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  return { claims, loading, refresh: fetchClaims };
}
