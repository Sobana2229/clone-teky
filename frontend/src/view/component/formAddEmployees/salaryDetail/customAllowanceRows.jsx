import { getComponentsByKeySalaryDetail } from "../../../../../service/salaryEmployeeDetail/salaryCalculations";

const CustomAllowanceRows = ({ 
  salaryComponent, 
  customAllowances, 
  setCustomAllowances, 
  basicAmount 
}) => {
  const calculateAmount = (component, inputValue) => {
    const value = parseFloat(inputValue) || 0;
    
    if (component.calculationType === 'Flat Amount') {
      return {
        monthly: value,
        annual: value * 12
      };
    } else if (component.calculationType === 'Percentage of Basic') {
      const basicMonthly = parseFloat(basicAmount) || 0;
      const monthly = (basicMonthly * value) / 100;
      return {
        monthly: Math.round(monthly),
        annual: Math.round(monthly * 12)
      };
    } else if (component.calculationType === 'Custom Formula') {
      return {
        monthly: 0,
        annual: 0
      };
    }
    
    return { monthly: 0, annual: 0 };
  };
  
  const handleCustomAllowanceChange = (componentUuid, value) => {
    setCustomAllowances(prev => ({
      ...prev,
      [componentUuid]: value
    }));
  };
  
  const renderCalculationInput = (component) => {
    const currentValue = customAllowances.hasOwnProperty(component.uuid) 
      ? customAllowances[component.uuid] 
      : (component.amount || '');
    
    if (component.calculationType === 'Flat Amount') {
      return (
        <div className="flex items-center justify-center">
          <input 
            type="text" 
            placeholder="0" 
            value={currentValue}
            onChange={(e) => handleCustomAllowanceChange(component.uuid, e.target.value)}
            className="w-full px-4 py-2 text-lg border-y-2 bg-transparent focus:ring-0 outline-none rounded-md border-2 text-right" 
          />
        </div>
      );
    } else if (component.calculationType === 'Percentage of Basic') {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={currentValue}
            onChange={(e) => handleCustomAllowanceChange(component.uuid, e.target.value)}
            className="w-full px-4 py-2 text-lg border-y-2 bg-transparent focus:ring-0 outline-none rounded-s-md border-2 text-left" 
          />
          <div className="w-[30%] text-center px-4 py-3 bg-gray-td-50 focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2 capitalize">
            % of Basic
          </div>
        </div>
      );
    } else if (component.calculationType === 'Custom Formula') {
      return <span className="text-gray-500">Custom Formula</span>;
    }
    
    return <span>-</span>;
  };
  
  const customComponents = getComponentsByKeySalaryDetail(salaryComponent, "customAllowance");
  
  if (customComponents.length === 0) {
    return null;
  }
  
  return (
    <>
      {customComponents.map((component) => {
        const valueToCalculate = customAllowances.hasOwnProperty(component.uuid) 
          ? customAllowances[component.uuid] 
          : component.amount;
        const calculations = calculateAmount(component, valueToCalculate);
        
        return (
          <tr key={component.uuid} className="">
            <td className="px-6 py-2 text-left text-lg text-black capitalize font-normal">{component.earningName}</td>
            <td className="px-6 py-2 text-left text-lg text-black capitalize font-normal">
              {
                component.calculationType === 'Flat Amount' ? 'Fixed amount' :
                component.calculationType === 'Percentage of Basic' ? 
                  renderCalculationInput(component) :
                component.calculationType === 'Custom Formula' ? 'Custom Formula' : 
                component.calculationType
              }
            </td>
            <td className="px-6 py-2">
              {component.calculationType === 'Percentage of Basic' ? (
                <div className="text-right text-xl text-black capitalize font-medium pe-4">{calculations.monthly}</div>
              ) : (
                renderCalculationInput(component)
              )}
            </td>
            <td className="pe-10 py-2 text-right text-xl text-black capitalize font-medium">{calculations.annual}</td>
          </tr>
        );
      })}
    </>
  );
};

export default CustomAllowanceRows;