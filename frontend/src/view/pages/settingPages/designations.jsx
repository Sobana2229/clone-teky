import { designationsDummy, designationsHeaders } from "../../../../data/dummy";
import HeaderReusable from "../../component/setting/headerReusable";
import TableReusable from "../../component/setting/tableReusable";

function Designations() {
    return (
        <div className="w-full h-full flex-col flex items-start justify-start">
            <HeaderReusable title="Designations" isAddData={true} addDataTitle="New Designations" isDonwload={true} needIconAddData={true} />
            <TableReusable dataHeaders={designationsHeaders} dataTable={designationsDummy} tableFor="Designations" />
        </div>
    );
}

export default Designations;
  