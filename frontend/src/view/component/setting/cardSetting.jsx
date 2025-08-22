import { workLocations } from "../../../../data/dummy";
import { DotsThree, Pencil, User} from "@phosphor-icons/react";
import { truncateText } from "../../../../helper/globalHelper";
import { useEffect, useRef, useState } from "react";

function CardSetting({ data, cardFor, handleEdit, handleActionPopUp }) {
    const [menuOpen, setMenuOpen] = useState(false)
    const menuRef = useRef(null)

    useEffect(() => {
        const handleClickOutside = (e) => {
        if (menuRef.current && !menuRef.current.contains(e.target)) {
            setMenuOpen(false)
        }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => {
        document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    const handleAction = (uuid, type) => {
        setMenuOpen(false)
        handleActionPopUp(uuid, type);
    }
    return (
      <div className=" bg-white w-full rounded-md border-[1px] shadow-md space-y-4">
        <div className="w-full h-fit p-5 space-y-5">
            <div className="w-full flex items-center justify-between">
                <h1 className="font-bold text-lg">
                    {cardFor === "workLocations" ? data?.workLocationName :
                    cardFor === "organisationProfile" ? data?.name :  ""}
                </h1>
                <div className="flex items-center justify-center space-x-2">
                    <button onClick={() => {
                        handleEdit(data?.uuid)
                    }} className="h-9 w-9 flex items-center justify-center rounded-full bg-[#F5F5F5]">
                        <Pencil className="text-base" />
                    </button>
                    <div className="relative" ref={menuRef}>
                        {/* <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="h-9 w-9 flex items-center justify-center rounded-full bg-[#F5F5F5]"
                        >
                            <DotsThree className="text-lg" />
                        </button> */}

                        {/* Dropdown menu */}
                        {menuOpen && (
                            <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-md border z-50">
                                <button
                                    onClick={() => handleAction(data?.uuid, true)}
                                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-blue-600"
                                >
                                    Delete
                                </button>
                                <button
                                    onClick={() => handleAction(data?.uuid)}
                                    className="w-full text-left px-4 py-2 hover:bg-gray-100"
                                >
                                    Mark as Inactive
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
           {cardFor === "workLocations" ? (
                <> 
                    {data && (
                        <div className="w-full flex flex-col space-y-3">        
                            <p className="text-sm font-normal">{data?.addressLine1}</p>
                            <p className="text-sm font-normal">{data?.addressLine2}</p>
                            <div className="w-full flex items-center justify-start space-x-2">
                                <p className="text-sm font-normal">{data?.City?.name}</p>
                                <p className="text-sm font-normal">{data?.State?.name}</p>
                                <p className="text-sm font-normal">{data?.postalCode}</p>
                            </div>
                        </div>
                    )}
                </>
                ) : cardFor === "organisationProfile" ? (
                <> 
                    {data && (
                        <div className="w-full flex flex-col space-y-3">        
                            <p className="text-sm font-normal">{data?.addressLine1}</p>
                            <p className="text-sm font-normal">{data?.addressLine2}</p>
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
        {(cardFor !== "organisationProfile") && (
            <div className="w-full flex items-center justify-between ps-5 relative">
                <div className="flex items-center justify-center space-x-2 pb-2">
                    <User />
                    <p>{data?.totalEmployee}</p>
                    <p>Employees</p>
                </div>
                {data?.isAddressFilled && (
                    <div className="absolute bottom-0 right-0 py-1 px-4 bg-teal-500 text-white text-sm rounded-tl-lg">Filing Address</div>
                )}
            </div>
        )}
    </div>
  );
}

export default CardSetting;
  