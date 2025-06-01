function SimpleModalMessage({message, showModal, setShowModal}) {
    return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="w-1/3 bg-white px-5 py-10 rounded-md shadow-md">
                <div className="flex items-start space-x-4">
                    <div className="flex items-start justify-start">
                        <div className="w-10 h-10 flex items-center justify-center text-2xl bg-orange-400 rounded-full overflow-hidden text-white font-bold">!</div>
                    </div>
                    <div className="text-sm space-y-5">
                        <p className="w-full text-left">
                            {message}
                        </p>
                        <button onClick={() => setShowModal(!showModal)} className="px-4 py-2 bg-blue-500 text-white text-sm rounded-md hover:bg-blue-600">
                            OK
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SimpleModalMessage;