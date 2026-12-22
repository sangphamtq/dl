"use client";

import { createContext, useContext } from "react";
import type { HeroLayout } from "@/generated/prisma/enums";

// loading.tsx gets no props, so the CMS hero choice reaches the skeleton through here.
const HeroLayoutContext = createContext<HeroLayout>("center");

export function HeroLayoutProvider({
  value,
  children,
}: {
  value: HeroLayout;
  children: React.ReactNode;
}) {
  return <HeroLayoutContext.Provider value={value}>{children}</HeroLayoutContext.Provider>;
}

export function useHeroLayout(): HeroLayout {
  return useContext(HeroLayoutContext);
}
