import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { db } from "../services/firebase";
import { AdminLog } from "../types/admin-log";
import { User } from "../types/user";

// ==========================================
// 1. Hook pour les statistiques du Dashboard
// ==========================================
export interface AdminStats {
  totalUsers: number;
  blockedUsers: number;
  totalProfiles: number;
  totalOrders: number;
}

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, "users"));
      const profilesSnap = await getDocs(collection(db, "businessProfiles"));
      const ordersSnap = await getDocs(collection(db, "orders"));

      const users = usersSnap.docs.map((d) => d.data());
      const blocked = users.filter((u) => u.status === "blocked").length;

      setStats({
        totalUsers: usersSnap.size,
        blockedUsers: blocked,
        totalProfiles: profilesSnap.size,
        totalOrders: ordersSnap.size,
      });
    } catch (error) {
      console.error("Erreur chargement stats admin:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, refresh: fetchStats };
}

// ==========================================
// 2. Hook pour la liste des Utilisateurs
// ==========================================
export function useAdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      // Idéalement, on devrait paginer, mais pour le S1 on charge tout
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() }) as User));
    } catch (error) {
      console.error("Erreur chargement utilisateurs:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filtrage local par recherche (nom ou email)
  const filteredUsers = users.filter(
    (u) =>
      u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()),
  );

  return {
    users: filteredUsers,
    loading,
    search,
    setSearch,
    refresh: fetchUsers,
  };
}

// ==========================================
// 3. Hook pour l'historique des Logs Admin
// ==========================================
export function useAdminLogs() {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const q = query(
          collection(db, "adminLogs"),
          orderBy("timestamp", "desc"),
        );
        const snap = await getDocs(q);
        setLogs(
          snap.docs.map((d) => ({ logId: d.id, ...d.data() }) as AdminLog),
        );
      } catch (error) {
        console.error("Erreur chargement logs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return { logs, loading };
}
