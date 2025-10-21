import { useState } from "react";
import PriorPayrun from "./priorPayrun/priorPayrun";
import PriorPayrunDetail from "./priorPayrun/priorPayrunDetail";

function PriorPayrunPages() {
  const [activeTab, setActiveTab] = useState("priorPayrunDetail");
  return (
    <>
      {activeTab === "priorPayrun" && <PriorPayrun />}
      {activeTab === "priorPayrunDetail" && <PriorPayrunDetail />}
    </>
  );
}

export default PriorPayrunPages;
