function ButtonReusable({title, action, isBLue = true}) {
    return (
        <button onClick={action} className={`capitalize px-5 py-2 ${isBLue ? "bg-[#3F8DFB] text-white border-2 border-[#3F8DFB]" : "bg-white text-black border-2 border-black"} rounded-md`}>{title}</button>
    );
}

export default ButtonReusable;