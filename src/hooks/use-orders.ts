import { useCallback, useEffect, useState } from "react";
import {
    getClientOrders,
    getOrder,
    getOwnerOrders,
    getProfileOrders,
} from "../services/orders.service";
import { Order } from "../types/order";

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

export function useProfileOrders(profileId?: string) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!profileId) return;
    setLoading(true);
    try {
      setOrders(await getProfileOrders(profileId));
    } finally {
      setLoading(false);
    }
  }, [profileId]);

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
