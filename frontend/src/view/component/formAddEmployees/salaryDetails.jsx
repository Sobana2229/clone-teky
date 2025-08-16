import ButtonReusable from "../buttonReusable";

function SalaryDetails({submit, cancel}) {
  return (
    <>
      <div className="w-[80%] h-fit flex flex-col items-center justify-center pt-10 space-y-10">
        <div className="w-full flex flex-col justify-center items-center border-2 shadow-lg rounded-lg p-5">
            <div className="w-full flex items-center justify-start">
                <div className="w-[70%] flex items-center justify-between">
                    <label htmlFor="">Annual CTC<span className="text-blue-500">*</span></label>
                    <div className="flex items-center justify-center">
                        <div className="flex items-center justify-center">
                            <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-y-2 border-l-2">
                                $
                            </div>
                            <input type="text" placeholder="0" className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-2" />
                        </div>
                        <p>per years</p>
                    </div>
                </div>
            </div>
            <div class="relative overflow-x-auto w-full mt-10">
                <table class="w-full text-sm text-left rtl:text-right text-gray-500">
                    <thead class="text-xs text-gray-700 uppercase border-b-2">
                        <tr>
                            <th scope="col" class="px-6 py-3">
                                Salary Components
                            </th>
                            <th scope="col" class="px-6 py-3">
                                Calculation Type
                            </th>
                            <th scope="col" class="px-6 py-3">
                                Monthly Amount	
                            </th>
                            <th scope="col" class="px-6 py-3">
                            Annual Amount
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr class="">
                            <td className="py-5 text-lg font-medium text-black">Earnings</td>
                        </tr>
                        <tr class="">
                            <td>Basic</td>
                            <td>
                                <div className="flex items-center justify-start">
                                    <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-y-2 border-l-2">
                                        $
                                    </div>
                                    <input type="text" placeholder="0" className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-2" />
                                </div>
                            </td>
                            <td>
                                <input type="text" placeholder="0" className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                            </td>
                            <td className="text-center">0</td>
                        </tr>
                        <tr class="">
                            <td>House Rent Allowance</td>
                            <td>
                                <div className="flex items-center justify-start">
                                    <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-y-2 border-l-2">
                                        $
                                    </div>
                                    <input type="text" placeholder="0" className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-2" />
                                </div>
                            </td>
                            <td>
                                <input type="text" placeholder="0" className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                            </td>
                            <td className="text-center">0</td>
                        </tr>
                        <tr class="">
                            <td>Conveyance Allowance</td>
                            <td>
                                Fixed amount
                            </td>
                            <td>
                                <input type="text" placeholder="0" className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                            </td>
                            <td className="text-center">0</td>
                        </tr>
                        <tr class="">
                            <td>
                                Fixed Allowance
                            </td>
                            <td>
                                Fixed amount
                            </td>
                            <td>
                                <input type="text" placeholder="0" className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" />
                            </td>
                            <td className="text-center">0</td>
                        </tr>
                        <tr class="">
                            <td>
                            Monthly CTC - Sum of all other components
                            </td>
                        </tr>
                        <tr class="bg-[#F5F8FE] h-10">
                            <td>
                                Cost to Company
                            </td>
                            <td></td>
                            <td className="text-center">0</td>
                            <td className="text-center">0</td>
                        </tr>
                    </tbody>
                </table>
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

export default SalaryDetails;