import ButtonReusable from "../buttonReusable";

function BasicDetails({submit, cancel}) {
  return (
    <>
      <div className="w-[60%] h-fit flex flex-col items-center justify-center pt-10 space-y-10">
        <div className="w-full space-y-3">
            <label htmlFor="">Employee Name<span className="text-red-500">*</span></label>
            <div className="w-full flex items-center justify-start space-x-3">
                <input type="text" placeholder="first name" className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                <input type="text" placeholder="middle name" className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                <input type="text" placeholder="last name" className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
        </div>
        <div className="w-full flex items-center justify-center space-x-3">
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Employee ID<span className="text-red-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Date of Joining<span className="text-red-500">*</span></label>
                <input type="date" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
        </div>
        <div className="w-full flex items-center justify-center space-x-3">
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Work Email<span className="text-red-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Mobile Number<span className="text-red-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
        </div>
        <div className="w-full flex items-center justify-center space-x-3">
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Gender<span className="text-red-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Work Location<span className="text-red-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
        </div>
        <div className="w-full flex items-center justify-center space-x-3">
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Designation<span className="text-red-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Department<span className="text-red-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
        </div>
        
        <div className="pt-5 border-t w-full flex items-center justify-start space-x-3 pb-10">
            <ButtonReusable title={"save"} action={submit} />
            <ButtonReusable title={"cancel"} action={cancel} isBLue={false} />
        </div>
      </div>
    </>
  );
}

export default BasicDetails;