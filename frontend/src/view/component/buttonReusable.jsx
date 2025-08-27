import LoadingIcon from "./loadingIcon";

function ButtonReusable({title, action, isBLue = true, isLoading=false, disabled=false}) {
    return (
        <button 
            onClick={action} 
            disabled={isLoading || disabled}
            className={`capitalize px-5 py-2 ${isBLue ? "bg-[#3F8DFB] text-white border-2 border-[#3F8DFB]" : "bg-white text-black border-2 border-black"} rounded-md`}>
                {isLoading ? 
                    <div className="w-5 h-5">
                        <LoadingIcon color="white" /> 
                    </div>
                    : 
                    title
                }
        </button>
    );
}

export default ButtonReusable;