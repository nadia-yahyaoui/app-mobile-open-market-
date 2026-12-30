import { useState } from "react";

interface ConfirmConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function useConfirm() {
  const [config, setConfig] = useState<ConfirmConfig | null>(null);
  const [busy, setBusy] = useState(false);

  const ask = (c: ConfirmConfig) => setConfig(c);

  const close = () => {
    if (busy) return;
    setConfig(null);
  };

  const handleConfirm = async () => {
    const cb = config?.onConfirm;
    if (!cb || busy) return;
    setBusy(true);
    try {
      await cb();
    } finally {
      setBusy(false);
      setConfig(null);
    }
  };

  return { config, busy, ask, close, handleConfirm };
}
