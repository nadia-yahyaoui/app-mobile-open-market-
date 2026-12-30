// src/context/active-business-page-context.tsx
import React, { createContext, useContext, useState } from "react";
import { BusinessPage } from "../types/business-page";

interface ActivePageContextType {
  activePage: BusinessPage | null;
  setActivePage: (page: BusinessPage | null) => void;
}

const ActivePageContext = createContext<ActivePageContextType | undefined>(
  undefined,
);

export const ActivePageProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [activePage, setActivePage] = useState<BusinessPage | null>(null);
  return (
    <ActivePageContext.Provider value={{ activePage, setActivePage }}>
      {children}
    </ActivePageContext.Provider>
  );
};

export const useActivePage = () => {
  const context = useContext(ActivePageContext);
  if (!context)
    throw new Error("useActivePage must be used within ActivePageProvider");
  return context;
};
