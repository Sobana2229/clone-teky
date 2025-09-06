import { useEffect } from "react";
import { getComponentsByKeySalaryDetail } from "../../../../../service/salaryEmployeeDetail/salaryCalculations";

const ConveyanceAllowanceRow = ({ 
  salaryComponent, 
  selectedConveyanceAllowanceComponent, 
  setSelectedConveyanceAllowanceComponent, 
  formData, 
  setFormData, 
  calculations 
}) => {
  useEffect(() => {
    const conveyanceComponents = getComponentsByKeySalaryDetail(salaryComponent, "conveyanceAllowance");
    if (conveyanceComponents.length > 0 && !selectedConveyanceAllowanceComponent) {
      handleConveyanceComponentChange(conveyanceComponents[0]);
    }
  }, [salaryComponent]);
  
  const handleConveyanceComponentChange = (component) => {
    setSelectedConveyanceAllowanceComponent(component);
    if (component?.calculationType === 'Percentage of CTC') {
      setFormData(prev => ({
        ...prev,
        conveyanceAllowancePercentage: '',
        conveyanceAllowanceAmount: component.amount || '50'
      }));
    } else if (component?.calculationType === 'Percentage of Basic') {
      setFormData(prev => ({
        ...prev,
        conveyanceAllowancePercentage: '',
        conveyanceAllowanceAmount: component.amount || '50'
      }));
    } else if (component?.calculationType === 'Flat Amount') {
      setFormData(prev => ({
        ...prev,
        conveyanceAllowanceAmount: '',
        conveyanceAllowancePercentage: component.amount || ''
      }));
    }
  };
  
  const renderCalculationInput = () => {
    if (!selectedConveyanceAllowanceComponent) {
      return (
        <div className="flex items-center justify-center">
          <span className="mr-1">$</span>
          <input 
            type="text" 
            placeholder="0" 
            value={formData.conveyanceAllowancePercentage}
            onChange={(e) => setFormData({...formData, conveyanceAllowancePercentage: e.target.value})}
            className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
          />
        </div>
      );
    }
    
    if (selectedConveyanceAllowanceComponent?.calculationType === 'Percentage of CTC') {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.conveyanceAllowanceAmount}
            onChange={(e) => setFormData({...formData, conveyanceAllowanceAmount: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of CTC
          </div>
        </div>
      );
    } else if (selectedConveyanceAllowanceComponent?.calculationType === 'Percentage of Basic') {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.conveyanceAllowanceAmount}
            onChange={(e) => setFormData({...formData, conveyanceAllowanceAmount: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of Basic
          </div>
        </div>
      );
    } else if (selectedConveyanceAllowanceComponent?.calculationType === 'Flat Amount') {
      return (
        <div className="flex items-center justify-center">
          <span className="mr-1">$</span>
          <input 
            type="text" 
            placeholder="0" 
            value={formData.conveyanceAllowancePercentage}
            onChange={(e) => setFormData({...formData, conveyanceAllowancePercentage: e.target.value})}
            className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
          />
        </div>
      );
    }
    
    return <span>Fixed amount</span>;
  };
  
  const conveyanceComponents = getComponentsByKeySalaryDetail(salaryComponent, "conveyanceAllowance");
  
  return (
    <tr className="">
      <td className="px-6 py-2">
        <div className="relative">
          <select 
            className="w-full px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm border-2 rounded-md appearance-none cursor-pointer"
            value={selectedConveyanceAllowanceComponent?.uuid || ''}
            onChange={(e) => {
              const component = conveyanceComponents.find(comp => comp.uuid === e.target.value);
              handleConveyanceComponentChange(component);
            }}
          >
            {conveyanceComponents.map((component) => (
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
      {selectedConveyanceAllowanceComponent?.calculationType === 'Flat Amount' ? (
        <td className="px-6 py-2 text-left">Fixed amount</td>
      ) : (
        <td className="px-6 py-2">
          {renderCalculationInput()}
        </td>
      )}
      <td className="px-6 py-2">
        {selectedConveyanceAllowanceComponent?.calculationType === 'Percentage of Basic' ? (
          <div className="text-center font-medium">${calculations.conveyanceAllowance.monthly}</div>
        ) : selectedConveyanceAllowanceComponent?.calculationType === 'Percentage of CTC' ? (
          <div className="text-center font-medium">${calculations.conveyanceAllowance.monthly}</div>
        ) : (
          renderCalculationInput()
        )}
      </td>
      <td className="px-6 py-2 text-center font-medium">${calculations.conveyanceAllowance.annual}</td>
    </tr>
  );
};

export default ConveyanceAllowanceRow;