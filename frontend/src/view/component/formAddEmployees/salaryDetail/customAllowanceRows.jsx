const CustomAllowanceRows = ({ 
  salaryComponent, 
  customAllowances, 
  setCustomAllowances, 
  basicAmount 
}) => {
  const getCustomAllowanceComponents = () => {    
    if (!salaryComponent?.earning?.[1]?.customAllowance) return [];
    const allCustomAllowances = salaryComponent?.earning[1].customAllowance;
    const activeOnes = allCustomAllowances.filter(item => item.isActive);
    return activeOnes;
  };
  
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
          <span className="mr-1">$</span>
          <input 
            type="text" 
            placeholder="0" 
            value={currentValue}
            onChange={(e) => handleCustomAllowanceChange(component.uuid, e.target.value)}
            className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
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
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of Basic
          </div>
        </div>
      );
    } else if (component.calculationType === 'Custom Formula') {
      return <span className="text-gray-500">Custom Formula</span>;
    }
    
    return <span>-</span>;
  };
  
  const customComponents = getCustomAllowanceComponents();
  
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
            <td className="px-6 py-2">{component.earningName}</td>
            <td className="px-6 py-2">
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
                <div className="text-center font-medium">${calculations.monthly}</div>
              ) : (
                renderCalculationInput(component)
              )}
            </td>
            <td className="px-6 py-2 text-center font-medium">${calculations.annual}</td>
          </tr>
        );
      })}
    </>
  );
};

export default CustomAllowanceRows;