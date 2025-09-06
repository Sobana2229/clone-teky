import { useEffect } from "react";
import { getComponentsByKeySalaryDetail } from "../../../../../service/salaryEmployeeDetail/salaryCalculations";

const BasicRow = ({ 
  salaryComponent, 
  selectedBasicComponent, 
  setSelectedBasicComponent, 
  formData, 
  setFormData, 
  calculations 
}) => {
  useEffect(() => {
    const basicComponents = getComponentsByKeySalaryDetail(salaryComponent, "basic");
    if (basicComponents.length > 0 && !selectedBasicComponent) {
      handleBasicComponentChange(basicComponents[0]);
    }
  }, [salaryComponent]);
  
  const handleBasicComponentChange = (component) => {
    setSelectedBasicComponent(component);
    if (component?.calculationType === 'Percentage of CTC') {
      setFormData(prev => ({
        ...prev,
        basicAmount: '',
        basicPercentage: component.amount || '50'
      }));
    } else if (component?.calculationType === 'Flat Amount') {
      setFormData(prev => ({
        ...prev,
        basicPercentage: '',
        basicAmount: component.amount || ''
      }));
    }
  };
  
  const renderCalculationInput = () => {
    if (!selectedBasicComponent) {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.basicPercentage}
            onChange={(e) => setFormData({...formData, basicPercentage: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of CTC
          </div>
        </div>
      );
    }
    
    if (selectedBasicComponent?.calculationType === 'Percentage of CTC') {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.basicPercentage}
            onChange={(e) => setFormData({...formData, basicPercentage: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of CTC
          </div>
        </div>
      );
    } else if (selectedBasicComponent?.calculationType === 'Flat Amount') {
      return (
        <div className="flex items-center justify-center">
          <span className="mr-1">$</span>
          <input 
            type="text" 
            placeholder="0" 
            value={formData.basicAmount}
            onChange={(e) => setFormData({...formData, basicAmount: e.target.value})}
            className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
          />
        </div>
      );
    }
    
    return <span>Fixed amount</span>;
  };
  
  const basicComponents = getComponentsByKeySalaryDetail(salaryComponent, "basic");
  
  return (
    <tr className="">
      <td className="px-6 py-2">
        <div className="relative">
          <select 
            className="w-full px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm border-2 rounded-md appearance-none cursor-pointer"
            value={selectedBasicComponent?.uuid || ''}
            onChange={(e) => {
              const component = basicComponents.find(comp => comp.uuid === e.target.value);
              handleBasicComponentChange(component);
            }}
          >
            {basicComponents.map((component) => (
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
      {selectedBasicComponent?.calculationType === 'Percentage of CTC' ? (
        <td className="px-6 py-2">
          {renderCalculationInput()}
        </td>  
      ) : (
        <td className="px-6 py-2 text-left">Fixed amount</td>
      )}
      {selectedBasicComponent?.calculationType === 'Percentage of CTC' ? (
        <td className="px-6 py-2 text-center font-medium">${calculations.basic.monthly}</td>
      ) : (
        <td className="px-6 py-2">
          {renderCalculationInput()}
        </td>  
      )}
      <td className="px-6 py-2 text-center font-medium">${calculations.basic.annual}</td>
    </tr>
  );
};

export default BasicRow;