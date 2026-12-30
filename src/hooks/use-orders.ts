import { useCallback, useEffect, useState } from "react";
import {
  getClientOrders,
  getOrder,
  getOwnerOrders,
  getPageOrders,
} from "../services/orders.service";
import { Order } from "../types/order";
import { useAuth } from "./use-auth";

export function useClientOrders(clientId?: string) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      setOrders(await getClientOrders(clientId));
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  return { orders, loading, refresh };
}

export function usePageOrders(pageId?: string) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!pageId || !user?.uid) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setOrders(await getPageOrders(pageId, user.uid));
    } finally {
      setLoading(false);
    }
  }, [pageId, user?.uid]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  return { orders, loading, refresh };
}

export function useOwnerOrders(ownerUserId?: string) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!ownerUserId) return;
    setLoading(true);
    try {
      setOrders(await getOwnerOrders(ownerUserId));
    } finally {
      setLoading(false);
    }
  }, [ownerUserId]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  return { orders, loading, refresh };
}

export function useOrder(orderId?: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    const fetchOrder = async () => {
      try {
        const data = await getOrder(orderId);
        setOrder(data);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  return { order, loading };
}
