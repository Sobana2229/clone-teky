import { Download, Plus} from "@phosphor-icons/react";
import TabNavigation from "./tabNavigation";

function HeaderReusable({title, isAddData=false, addDataTitle, isDonwload=false, needIconAddData=false, needTabs=false, tabs=[], activeTab, setActiveTab, isTabsNotTittle=false, handleShowModal, handleShowUploadForm, showUploadFile=false}) {
    return (
        <>
            {(!isTabsNotTittle && !showUploadFile) ? (
                <div className={`w-full flex ${needTabs ? " flex-col h-fit pt-3 space-y-3" : "h-16 items-center justify-between"} px-6 border-b`} style={{ minHeight: needTabs ? 64 : 64 }}>
                    <div className="w-full flex items-center justify-between">
                        <h1 className="capitalize text-xl font-normal">{title}</h1>
                        <div className="h-full flex items-center justify-center space-x-4">
                            {isAddData && (
                                <button onClick={handleShowModal} className="capitalize bg-[#3F8DFB] py-2 px-4 text-white text-base rounded-md flex space-x-2 items-center justify-center">
                                    {needIconAddData && (
                                        <Plus />
                                    )}
                                    <h1 className="text-white text-base">{addDataTitle}</h1>
                                </button>
                            )}
                            {(isDonwload && handleShowUploadForm) && (
                                <button onClick={() => {
                                    handleShowUploadForm()
                                }} className="h-10 w-10 capitalize flex items-center justify-center border-[1px] rounded-md"><Download className="text-xl" /></button>
                            )}
                        </div>
                    </div>
                    {needTabs && (
                        <TabNavigation tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
                    )}
                </div>
            ) : showUploadFile ? (
                <div className="w-full bg-white border-b py-2 border-gray-200">
                    <div className="flex items-center justify-between p-1">
                        {/* filter old */}
                        <div className="flex items-center justify-center px-5">
                            <h2 className="text-lg font-medium text-gray-800 capitalize">{showUploadFile ? `${title} - Select File` : `add ${title}`} </h2>
                        </div>
                    </div>
                </div>
            ) : (
                <div className={`w-full flex h-12 items-center justify-between px-6 border-b`}>
                    <TabNavigation tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} isTabsNotTittle={isTabsNotTittle} />
                </div>
            )}
        </>
  );
}

export default HeaderReusable;
  