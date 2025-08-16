import ButtonReusable from "../buttonReusable";

function PersonalDetails({submit, cancel}) {
  return (
    <>
      <div className="w-[60%] h-fit flex flex-col items-center justify-center pt-10 space-y-10">
        <div className="w-full flex items-center justify-center space-x-3">
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Date of Birth<span className="text-blue-500">*</span></label>
                <input type="date" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Age<span className="text-blue-500">*</span></label>
                <input type="date" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
        </div>
        <div className="w-full flex items-center justify-center space-x-3">
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Father's Name<span className="text-blue-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">PAN<span className="text-blue-500">*</span></label>
                <input type="date" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
        </div>
        <div className="w-full flex items-center justify-center space-x-3">
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Differently Abled Type<span className="text-blue-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
            <div className="w-1/2 flex flex-col items-start justify-center">
                <label htmlFor="">Personal Email Address<span className="text-blue-500">*</span></label>
                <input type="date" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
            </div>
        </div>
        <div className="w-full flex items-center justify-center space-x-3">
            <div className="w-full flex flex-col items-start justify-center space-y-2">
                <label htmlFor="">Residential Address<span className="text-blue-500">*</span></label>
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                <input type="text" placeholder="first name" className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                <div className="w-full flex items-center justify-start space-x-3">
                    <input type="text" placeholder="first name" className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                    <input type="text" placeholder="middle name" className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                    <input type="text" placeholder="last name" className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                </div>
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

export default PersonalDetails;