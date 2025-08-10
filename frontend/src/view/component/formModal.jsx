import { X } from "@phosphor-icons/react"
import LoadingIcon from "./loadingIcon"
import { useState } from "react";

function FormModal({setShowModal, message, submit, isLoading=false, subMessage}) {
  const [inputUser, setInputUser] = useState('');
  return (
    <>
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-[600px] bg-white rounded-lg shadow-lg space-y-5">
          {!isLoading &&
            <div className="w-full h-16 flex items-center justify-between border-b px-5">
              <button onClick={() => setShowModal(false)}>
                <X size={18} className="text-[#E00038]" />
              </button>
            </div>
          }
          <div className="w-full flex flex-col items-center justify-center px-10">
            <h1 className="text-xl font-medium w-full break-words text-center">{message}</h1>
            {isLoading && 
              <div className="h-[200px] w-[200px] mt-10">
                <LoadingIcon color="red" />
              </div>
            }
            {subMessage && 
              <h1 className="text-sm font-medium w-full break-words text-center mt-5">{subMessage}</h1>
            }
          </div>
          <div className="w-full flex flex-col items-center justify-center px-10">
            <input
              type="text"
              className="px-3 w-1/3 h-10 border rounded-md focus:outline-none focus:ring-1 focus:ring-[#E00038]"
              value={inputUser}
              onChange={(e) => setInputUser(e.target.value)}
            />
          </div>
          {submit && 
            <div className="w-full flex items-center justify-center pb-10">
              <button 
                className="px-5 py-2 bg-[#E00038] text-white rounded-md flex items-center justify-center"
                onClick={() => submit(inputUser)}
              >
                Submit
              </button>
            </div>
          }
        </div>
      </div>
    </>
  )
}
  
export default FormModal    