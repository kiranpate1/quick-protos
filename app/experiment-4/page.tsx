"use client";

import { PortalVariant } from "../components/PortalVariant";
import PortalPage from "../experiment-2/page";

export default function Experiment4Page() {
  return (
    <PortalVariant.Provider value="color">
      <PortalPage />
    </PortalVariant.Provider>
  );
}