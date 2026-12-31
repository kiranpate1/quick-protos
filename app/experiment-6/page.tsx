"use client";

import { PortalVariant } from "../components/PortalVariant";
import PortalPage from "../experiment-2/page";

export default function Experiment6Page() {
  return (
    <PortalVariant.Provider value="cool">
      <PortalPage />
    </PortalVariant.Provider>
  );
}
