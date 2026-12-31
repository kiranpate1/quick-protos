"use client";

import { PortalVariant } from "../components/PortalVariant";
import PortalPage from "../experiment-2/page";

export default function Experiment5Page() {
  return (
    <PortalVariant.Provider value="sunrise">
      <PortalPage />
    </PortalVariant.Provider>
  );
}
