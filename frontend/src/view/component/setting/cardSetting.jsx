import { workLocations } from "../../../../data/dummy";
import { DotsThree, Download, Pencil, User} from "@phosphor-icons/react";
import { truncateText } from "../../../../helper/globalHelper";

function CardSetting({ data, cardFor }) {
    return (
      <div className=" bg-white w-full rounded-md border-[1px] shadow-md space-y-4">
        <div className="w-full h-fit p-5 space-y-5">
            <div className="w-full flex items-center justify-between">
                <h1 className="font-bold text-lg">Head Office</h1>
                <div className="flex items-center justify-center space-x-2">
                    <button className="h-9 w-9 flex items-center justify-center rounded-full bg-[#F5F5F5]">
                        <Pencil className="text-base" />
                    </button>
                    <button className="h-9 w-9 flex items-center justify-center rounded-full bg-[#F5F5F5]">
                        <DotsThree className="text-lg" />
                    </button>
                </div>
            </div>
            {(cardFor === "organisationProfile" || cardFor === "workLocations") ? (
                <> 
                    {data && (
                        <div className="w-full flex flex-col space-y-3">        
                            <p className="text-sm font-normal">{data?.address1}</p>
                            <p className="text-sm font-normal">{data?.address2}</p>
                            <div className="w-full flex items-center justify-start space-x-2">
                                <p className="text-sm font-normal">{data?.city}</p>
                                <p className="text-sm font-normal">{data?.state}</p>
                                <p className="text-sm font-normal">{data?.pincode}</p>
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <div className="w-full flex flex-col space-y-3">
                    <p className="text-sm font-normal">{truncateText(workLocations?.addressDummy)}</p>
                    <p className="text-sm font-normal">{truncateText(workLocations?.addressDummy)}</p>
                    <p className="text-sm font-normal">{truncateText(workLocations?.addressDummy)}</p>
                </div>
            )}
        </div>
        {(cardFor !== "organisationProfile" && cardFor !== "workLocations") && (
            <div className="w-full flex items-center justify-between ps-5 relative">
                <div className="flex items-center justify-center space-x-2 pb-2">
                    <User />
                    <p>0</p>
                    <p>Employee</p>
                </div>
                <div className="absolute bottom-0 right-0 py-1 px-4 bg-teal-500 text-white text-sm rounded-tl-lg">Filing Address</div>
            </div>
        )}
    </div>
  );
}

export default CardSetting;
  