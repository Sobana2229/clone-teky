import { Lock } from "@phosphor-icons/react";
import { flexibleBenefitComponents } from "../../../../../data/dummy";

const ReimbursementFbpRows = ({ 
  salaryComponent, 
  reimbursements, 
  setReimbursements 
}) => {
  return (
    <>
      <tr className="">
        <td className="py-5 text-xl font-medium text-blue-td-500 px-6">
          Flexible Benefit Plan Components
        </td>
        <td></td>
        <td></td>
        <td></td>
      </tr>
      
      {flexibleBenefitComponents.map((component) => (
        <tr key={component.id} className="">
          <td className="px-6 py-4">
            <div className="flex items-start space-x-3">
              <input 
                type="checkbox"
                id={`benefit-${component.id}`}
                className="mt-2 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="text-left text-lg text-gray-td-400 font-normal mb-1">
                  {component.name}
                </div>
                <div className="text-xs text-gray-500">
                  Max Amount: <span className="font-medium">₹{component.maxAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </td>
          
          <td className="px-6 py-4">
            <div className="space-y-1">
              <div className="text-sm text-gray-500">
                Max Amount: <span className="font-medium">₹{component.maxAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Lock size={14} />
                <span className="text-xs text-gray-td-400 underline">Restricted Component</span>
              </div>
            </div>
          </td>
          
          <td className="px-6 py-4">
            <div className="flex justify-center">
              <input 
                type="text"
                placeholder="0"
                className="w-full px-4 py-2 text-lg border-y-2 bg-transparent focus:ring-0 outline-none rounded-md border-2 text-right" 
              />
            </div>
          </td>
          
          <td className="text-right text-xl text-black font-medium pe-10">0</td>
        </tr>
      ))}
    </>
  );
};

export default ReimbursementFbpRows;