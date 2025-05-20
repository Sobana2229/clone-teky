import { dapartementDummy, dapartementHeaders } from "../../../../data/dummy";
import HeaderReusable from "../../component/setting/headerReusable";
import TableReusable from "../../component/setting/tableReusable";

function Departments() {
    return (
        <div className="w-full h-full flex-col flex items-start justify-start">
            <HeaderReusable title="Departments" isAddData={true} addDataTitle="New Departments" isDonwload={true} needIconAddData={true} />
            <TableReusable dataHeaders={dapartementHeaders} dataTable={dapartementDummy} tableFor="Departments" />
        </div>
    );
}

export default Departments;
  