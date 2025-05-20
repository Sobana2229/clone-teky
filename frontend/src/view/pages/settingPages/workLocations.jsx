import CardSetting from "../../component/setting/cardSetting";
import { dummyLoops } from "../../../../data/dummy";
import HeaderReusable from "../../component/setting/headerReusable";

function WorkLocations() {
    return (
     <div className="w-full h-full flex-col flex items-start justify-start">
        <HeaderReusable title="Work Locations" isAddData={true} addDataTitle="add work locations" isDonwload={true} />
        <div className="w-full grid grid-cols-3 items-start justify-start p-5 gap-5">
            {dummyLoops?.map((el, idx) => {
                return (
                    <CardSetting />     
                )
            })}
        </div>
     </div>
    );
}

export default WorkLocations;
  