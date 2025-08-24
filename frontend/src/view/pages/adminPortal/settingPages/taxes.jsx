import { useEffect, useState } from "react";
import HeaderReusable from "../../../component/setting/headerReusable";
import CompanyForm from "../../../component/setting/tax/companyForm";
import IndividualForm from "../../../component/setting/tax/individualForm";
import taxStoreManagements from "../../../../store/tdPayroll/setting/tax";

function Taxes() {
    const { fetchTax, taxCompanyData, taxIndividualData } = taxStoreManagements()
    const [activeTax, setActiveTax] = useState("company");
    useEffect(() => {
            if (taxIndividualData && taxCompanyData) {
                setActiveTax("company");
            } else if (taxIndividualData && !taxCompanyData){
                 setActiveTax("individual");
            } else if (!taxIndividualData && taxCompanyData){
                 setActiveTax("company");
            } else {
                const access_token = localStorage.getItem("accessToken");
                fetchTax(access_token, "individual");
            }
        }, [taxIndividualData]);
    
    return (
        <div className="w-full h-full overflow-y-scroll flex-col flex items-start justify-start">
            <HeaderReusable title="Tax Details" />
            
            <div className="w-[700px] flex items-start justify-start">
                 <div className="w-full p-5 space-y-5">
                    <h2 className="text-lg font-semibold mb-5 text-gray-800">
                        Organisation Tax Details
                    </h2>

                    {/* Organization Type */}
                    <div className="mb-5">
                        <div className="flex space-x-6">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="organizationType"
                                    value="company"
                                    checked={activeTax === "company"}
                                    onChange={(e) => setActiveTax(e.target.value)}
                                    className="mr-2 text-blue-600"
                                />
                                Company
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="organizationType"
                                    value="individual"
                                    checked={activeTax === "individual"}
                                    onChange={(e) => setActiveTax(e.target.value)}
                                    className="mr-2 text-blue-600"
                                />
                                Individual Employee
                            </label>
                        </div>
                    </div>

                    {activeTax === "company" ? <CompanyForm /> : <IndividualForm />}
                </div>
            </div>
        </div>
    );
}

export default Taxes;
