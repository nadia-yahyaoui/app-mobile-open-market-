import { createContext, ReactNode, useContext, useState } from "react";

interface EntrepreneurMenuContextValue {
  isOpen: boolean;
  openMenu: () => void;
  closeMenu: () => void;
}

const EntrepreneurMenuContext = createContext<
  EntrepreneurMenuContextValue | undefined
>(undefined);

export function EntrepreneurMenuProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <EntrepreneurMenuContext.Provider
      value={{
        isOpen,
        openMenu: () => setIsOpen(true),
        closeMenu: () => setIsOpen(false),
      }}
    >
      {children}
    </EntrepreneurMenuContext.Provider>
  );
}

export function useEntrepreneurMenu() {
  const ctx = useContext(EntrepreneurMenuContext);
  if (!ctx) {
    throw new Error(
      "useEntrepreneurMenu doit être utilisé dans EntrepreneurMenuProvider",
    );
  }
  return ctx;
}
