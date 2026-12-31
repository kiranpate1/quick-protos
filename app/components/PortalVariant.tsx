"use client";

import { createContext } from "react";

export const PortalVariant = createContext<
  "classic" | "color" | "sunrise" | "cool"
>("classic");
