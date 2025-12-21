import { ArrowCounterClockwise, ArrowsClockwise, Info, PencilLine, TrashIcon, X } from "@phosphor-icons/react";
import ButtonReusable from "./buttonReusable";
import { useState } from "react";

function SimpleModalMessage({message, showModal, setShowModal, handleConfirm, isDelete=false, title, tempUuid, isInput=false, modalFor, variant = "default", description, confirmText = "Confirm", cancelText = "Cancel"}) {
    const [inputUser, setInputUser] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const onClose = () => setShowModal(false);

    if (variant === "actionConfirm") {
        const onConfirm = async () => {
            try {
                setIsLoading(true);
                const result = handleConfirm?.();
                if (result && typeof result.then === "function") {
                    await result;
                }
                setShowModal(false);
            } finally {
                setIsLoading(false);
            }
        };

        return (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
                <div className="w-1/3 bg-white rounded-md shadow-md overflow-hidden">
                    <div className="w-full flex items-center justify-between px-5 py-3 border-b border-dashed">
                        <h1 className="text-lg font-medium text-black">{title}</h1>
                        <button onClick={onClose} className="h-7 w-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-500">
                            <X size={14} />
                        </button>
                    </div>

                    <div className="w-full px-5 py-8 flex flex-col items-center justify-center">
                        {modalFor == "reimbursement" ? (
                            <div className="h-16 w-16 rounded-full bg-[#F5FAFF] flex items-center justify-center">
                                <ArrowsClockwise size={28} className="text-[#1F87FF]" />
                            </div>
                        ) : (
                            <div className="h-16 w-16 rounded-full bg-yellow-100 flex items-center justify-center">
                                <ArrowCounterClockwise size={28} className="text-yellow-td-500" />
                            </div>
                        )}

                        <div className="w-full flex flex-col items-center justify-center space-y-2 mb-10 mt-5">
                            <p className="text-lg text-center text-[#1C1C1C99]">{message}</p>
                            {description ? (
                                <p className="w-[70%] text-sm text-center text-[#1C1C1C4D]">{description}</p>
                            ) : null}
                        </div>

                        <div className="flex items-center justify-center space-x-3">
                            <ButtonReusable title={confirmText} action={onConfirm} isLoading={isLoading} />
                            <ButtonReusable title={cancelText} action={onClose} isBLue={false} disabled={isLoading} />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="w-1/3 bg-white py-5 rounded-md shadow-md">
                <div className="w-full flex items-center justify-between px-5 pb-3 border-b border-dashed">
                    <h1 className="text-xl font-normal text-[#1C1C1C]">{title}</h1>
                    <button onClick={onClose} className="h-7 w-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-500">
                        <X size={14} />
                    </button>
                </div>
                {(isDelete && modalFor != "loan") && (
                    <div className="w-full flex items-center justify-start border-b px-5 pb-2 space-x-2">
                        <PencilLine />
                        <h1 className="text-lg font-light capitalize">Delete {title}</h1> 
                        <div className="flex-1 flex items-center justify-end">
                            <button onClick={() => setShowModal(!showModal)} className="h-5 w-5 rounded-full border-2 border-blue-td-500 flex items-center justify-center text-sm text-blue-td-500">
                                X
                            </button>
                        </div>
                    </div>
                )}
                <div className="text-sm space-y-5 px-5 py-5">
                    <div className="w-full flex flex-col items-center justify-center space-y-5">
                        {isDelete && (
                            <div className="h-16 w-16 rounded-full bg-[#FFF5F5] flex items-center justify-center">
                                <TrashIcon size={28} className="text-[#DC2626]" />
                            </div>
                        )}
                        <p className="w-[90%] text-center text-lg text-[#1C1C1C99]">
                            {message}
                        </p>
                    </div>
                    {isInput && (
                        <input 
                            onChange={(e) => setInputUser(e.target.value)}
                            type="text" 
                            className="w-full border-[1px] px-2 py-2 rounded-md" 
                        />
                    )}
                </div>
                {isInput ? (
                    <div className="w-full flex items-center justify-between space-x-2 pt-5 border-t border-dashed px-5">
                        <div className="flex items-start justify-start space-x-2">
                            <ButtonReusable title={isDelete ? "delete" : "save"} action={() => handleConfirm(tempUuid, true, inputUser)} />
                            <ButtonReusable title={"cancel"} action={() => setShowModal(!showModal)} isBLue={false} />
                        </div>
                        {!isDelete && (
                            <span className="text-red-td-300 font-normal">* indicates mandatory fields</span>
                        )}
                    </div>
                ) : (
                    <div className="w-full flex items-center justify-center mt-5">
                        <div className="flex items-start justify-start space-x-2">
                            <ButtonReusable title={isDelete ? "delete" : "save"} action={() => handleConfirm(tempUuid, true, inputUser)} />
                            <ButtonReusable title={"cancel"} action={() => setShowModal(!showModal)} isBLue={false} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default SimpleModalMessage;