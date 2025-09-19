import { PencilLine, X } from "@phosphor-icons/react";
import ButtonReusable from "./buttonReusable";
import { useState } from "react";

function SimpleModalMessage({message, showModal, setShowModal, handleConfirm, isDelete=false, title, tempUuid, isInput=false}) {
    const [inputUser, setInputUser] = useState('');
    return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="w-1/3 bg-white py-5 rounded-md shadow-md">
                {isDelete && (
                    <div className="w-full flex items-center justify-start border-b px-5 pb-2 space-x-2">
                        <PencilLine />
                        <h1 className="text-lg font-light capitalize">Delete {title}</h1> 
                    </div>
                )}
                <div className="text-sm space-y-5 px-5 py-5">
                    <p className="w-[80%] text-left">
                        {message}
                    </p>
                    {isInput && (
                        <input 
                            onChange={(e) => setInputUser(e.target.value)}
                            type="text" 
                            className="w-full border-[1px] px-2 py-2 rounded-md" 
                        />
                    )}
                    <div className="w-full flex items-center justify-start space-x-2">
                        <ButtonReusable title={"save"} action={() => handleConfirm(tempUuid, true, inputUser)} />
                        <ButtonReusable title={"cancel"} action={() => setShowModal(!showModal)} isBLue={false} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SimpleModalMessage;