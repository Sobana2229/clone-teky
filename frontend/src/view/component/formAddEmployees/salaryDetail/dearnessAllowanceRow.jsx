import { useEffect } from "react";
import { getComponentsByKeySalaryDetail } from "../../../../../service/salaryEmployeeDetail/salaryCalculations";

const DearnessAllowanceRow = ({ 
  salaryComponent, 
  selectedDearnessAllowanceComponent, 
  setSelectedDearnessAllowanceComponent, 
  formData, 
  setFormData, 
  calculations 
}) => {
  useEffect(() => {
    const dearnessComponents = getComponentsByKeySalaryDetail(salaryComponent, "dearnessAllowance");
    if (dearnessComponents.length > 0 && !selectedDearnessAllowanceComponent) {
      handleDearnessComponentChange(dearnessComponents[0]);
    }
  }, [salaryComponent]);
  
  const handleDearnessComponentChange = (component) => {
    setSelectedDearnessAllowanceComponent(component);
    if (component?.calculationType === 'Percentage of CTC') {
      setFormData(prev => ({
        ...prev,
        dearnessAllowanceAmount: '',
        dearnessAllowancePercentage: component.amount || '50'
      }));
    } else if (component?.calculationType === 'Percentage of Basic') {
      setFormData(prev => ({
        ...prev,
        dearnessAllowanceAmount: '',
        dearnessAllowancePercentage: component.amount || '50'
      }));
    } else if (component?.calculationType === 'Flat Amount') {
      setFormData(prev => ({
        ...prev,
        dearnessAllowancePercentage: '',
        dearnessAllowanceAmount: component.amount || ''
      }));
    }
  };
  
  const renderCalculationInput = () => {
    if (!selectedDearnessAllowanceComponent) {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.dearnessAllowancePercentage}
            onChange={(e) => setFormData({...formData, dearnessAllowancePercentage: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of Basic
          </div>
        </div>
      );
    }
    
    if (selectedDearnessAllowanceComponent?.calculationType === 'Percentage of CTC') {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.dearnessAllowancePercentage}
            onChange={(e) => setFormData({...formData, dearnessAllowancePercentage: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of CTC
          </div>
        </div>
      );
    } else if (selectedDearnessAllowanceComponent?.calculationType === 'Percentage of Basic') {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.dearnessAllowancePercentage}
            onChange={(e) => setFormData({...formData, dearnessAllowancePercentage: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of Basic
          </div>
        </div>
      );
    } else if (selectedDearnessAllowanceComponent?.calculationType === 'Flat Amount') {
      return (
        <div className="flex items-center justify-center">
          <span className="mr-1">$</span>
          <input 
            type="text" 
            placeholder="0" 
            value={formData.dearnessAllowanceAmount}
            onChange={(e) => setFormData({...formData, dearnessAllowanceAmount: e.target.value})}
            className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
          />
        </div>
      );
    }
    
    return <span>Fixed amount</span>;
  };
  
  const dearnessComponents = getComponentsByKeySalaryDetail(salaryComponent, "dearnessAllowance");
  
  return (
    <tr className="">
      <td className="px-6 py-2">
        <div className="relative">
          <select 
            className="w-full px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm border-2 rounded-md appearance-none cursor-pointer"
            value={selectedDearnessAllowanceComponent?.uuid || ''}
            onChange={(e) => {
              const component = dearnessComponents.find(comp => comp.uuid === e.target.value);
              handleDearnessComponentChange(component);
            }}
          >
            {dearnessComponents.map((component) => (
              <option key={component.uuid} value={component.uuid}>
                {component.earningName}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </td>
      {selectedDearnessAllowanceComponent?.calculationType === 'Flat Amount' ? (
        <td className="px-6 py-2 text-left">Fixed amount</td>
      ) : (
        <td className="px-6 py-2">
          {renderCalculationInput()}
        </td>
      )}
      <td className="px-6 py-2">
        {selectedDearnessAllowanceComponent?.calculationType === 'Percentage of Basic' ? (
          <div className="text-center font-medium">${calculations.dearnessAllowance.monthly}</div>
        ) : selectedDearnessAllowanceComponent?.calculationType === 'Percentage of CTC' ? (
          <div className="text-center font-medium">${calculations.dearnessAllowance.monthly}</div>
        ) : (
          renderCalculationInput()
        )}
      </td>
      <td className="px-6 py-2 text-center font-medium">${calculations.dearnessAllowance.annual}</td>
    </tr>
  );
};

export default DearnessAllowanceRow;