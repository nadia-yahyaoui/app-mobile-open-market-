// src/context/active-business-profile-context.tsx
import React, { createContext, useContext, useState } from "react";
import { BusinessProfile } from "../types/business-page";

interface ActiveProfileContextType {
  activeProfile: BusinessProfile | null;
  setActiveProfile: (profile: BusinessProfile | null) => void;
}

const ActiveProfileContext = createContext<
  ActiveProfileContextType | undefined
>(undefined);

export const ActiveProfileProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [activeProfile, setActiveProfile] = useState<BusinessProfile | null>(
    null,
  );
  return (
    <ActiveProfileContext.Provider value={{ activeProfile, setActiveProfile }}>
      {children}
    </ActiveProfileContext.Provider>
  );
};

export const useActiveProfile = () => {
  const context = useContext(ActiveProfileContext);
  if (!context)
    throw new Error(
      "useActiveProfile must be used within ActiveProfileProvider",
    );
  return context;
};
