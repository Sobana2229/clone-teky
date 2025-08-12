import { X } from "@phosphor-icons/react"
import LoadingIcon from "./loadingIcon"
import { useState, useRef, useEffect } from "react";

function FormModal({setShowModal, message, submit, isLoading=false, subMessage, isResendOtp, resendOtp}) {
  const [inputUser, setInputUser] = useState(['', '', '', '', '', '']); 
  const inputRefs = useRef([]);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (isResendOtp && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setCanResend(true);
    }
  }, [countdown, isResendOtp]);
  
  const handleInputChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;
    const newInputUser = [...inputUser];
    newInputUser[index] = value.slice(-1);
    setInputUser(newInputUser);
    
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !inputUser[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newInputUser = [...inputUser];
    
    for (let i = 0; i < 6; i++) {
      newInputUser[i] = pastedData[i] || '';
    }
    setInputUser(newInputUser);
    
    const lastIndex = Math.min(pastedData.length - 1, 5);
    inputRefs.current[lastIndex]?.focus();
  };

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
                <LoadingIcon color="blue" />
              </div>
            }
            {subMessage && 
              <h1 className="text-sm font-medium w-full break-words text-center mt-5">{subMessage}</h1>
            }
          </div>
          <div className="w-full flex items-center justify-center gap-3 px-10">
            {[...Array(6)].map((_, index) => (
              <input 
                key={index}
                ref={(el) => inputRefs.current[index] = el}
                type="text" 
                className="w-12 h-12 text-center text-lg font-medium border rounded-md focus:outline-none focus:ring-2 focus:ring-[#E00038]" 
                value={inputUser[index]} 
                onChange={(e) => handleInputChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={handlePaste}
                maxLength={1}
              /> 
            ))}
          </div>
          {submit && 
            <div className="w-full flex flex-col items-center justify-center pb-10">
              <button 
                className="px-5 py-2 bg-blue-500 text-white rounded-md flex items-center justify-center"
                onClick={() => submit(inputUser.join(''))} 
              >
                Submit
              </button>
              {isResendOtp &&
                <div className="w-full flex flex-col items-center justify-center mt-5 space-y-3">
                  {!canResend ? (
                    <p className="text-sm text-gray-600">
                      Resend OTP in {countdown} seconds
                    </p>
                  ) : (
                    <button  
                      className="text-blue-500" 
                      onClick={() => {
                        resendOtp();
                        setCountdown(60);
                        setCanResend(false);
                      }} 
                    > 
                      Resend OTP 
                    </button>
                  )}
                </div>
              } 
            </div>
          }
        </div>
      </div>
    </>
  )
}
  
export default FormModal