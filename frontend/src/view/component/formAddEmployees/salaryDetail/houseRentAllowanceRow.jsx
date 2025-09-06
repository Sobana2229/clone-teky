import { useEffect } from "react";
import { getComponentsByKeySalaryDetail } from "../../../../../service/salaryEmployeeDetail/salaryCalculations";

const HouseRentAllowanceRow = ({ 
  salaryComponent, 
  selectedHouseRentAllowanceComponent, 
  setSelectedHouseRentAllowanceComponent, 
  formData, 
  setFormData, 
  calculations 
}) => {
  useEffect(() => {
    const hraComponents = getComponentsByKeySalaryDetail(salaryComponent, "houseRentAllowance");
    if (hraComponents.length > 0 && !selectedHouseRentAllowanceComponent) {
      handleHraComponentChange(hraComponents[0]);
    }
  }, [salaryComponent]);
  
  const handleHraComponentChange = (component) => {
    setSelectedHouseRentAllowanceComponent(component);
    if (component?.calculationType === 'Percentage of CTC') {
      setFormData(prev => ({
        ...prev,
        hraAmount: '',
        hraPercentage: component.amount || '50'
      }));
    } else if (component?.calculationType === 'Percentage of Basic') {
      setFormData(prev => ({
        ...prev,
        hraAmount: '',
        hraPercentage: component.amount || '50'
      }));
    } else if (component?.calculationType === 'Flat Amount') {
      setFormData(prev => ({
        ...prev,
        hraPercentage: '',
        hraAmount: component.amount || ''
      }));
    }
  };
  
  const renderCalculationInput = () => {
    if (!selectedHouseRentAllowanceComponent) {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.hraPercentage}
            onChange={(e) => setFormData({...formData, hraPercentage: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of Basic
          </div>
        </div>
      );
    }
    
    if (selectedHouseRentAllowanceComponent?.calculationType === 'Percentage of CTC') {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.hraPercentage}
            onChange={(e) => setFormData({...formData, hraPercentage: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of CTC
          </div>
        </div>
      );
    } else if (selectedHouseRentAllowanceComponent?.calculationType === 'Percentage of Basic') {
      return (
        <div className="flex items-center justify-start">
          <input 
            type="text" 
            placeholder="0" 
            value={formData.hraPercentage}
            onChange={(e) => setFormData({...formData, hraPercentage: e.target.value})}
            className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
          />
          <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
            % of Basic
          </div>
        </div>
      );
    } else if (selectedHouseRentAllowanceComponent?.calculationType === 'Flat Amount') {
      return (
        <div className="flex items-center justify-center">
          <span className="mr-1">$</span>
          <input 
            type="text" 
            placeholder="0" 
            value={formData.hraAmount}
            onChange={(e) => setFormData({...formData, hraAmount: e.target.value})}
            className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
          />
        </div>
      );
    }
    
    return <span>Fixed amount</span>;
  };
  
  const hraComponents = getComponentsByKeySalaryDetail(salaryComponent, "houseRentAllowance");
  
  return (
    <tr className="">
      <td className="px-6 py-2">
        <div className="relative">
          <select 
            className="w-full px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm border-2 rounded-md appearance-none cursor-pointer"
            value={selectedHouseRentAllowanceComponent?.uuid || ''}
            onChange={(e) => {
              const component = hraComponents.find(comp => comp.uuid === e.target.value);
              handleHraComponentChange(component);
            }}
          >
            {hraComponents.map((component) => (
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
      {selectedHouseRentAllowanceComponent?.calculationType === 'Flat Amount' ? (
        <td className="px-6 py-2 text-left">Fixed amount</td>
      ) : (
        <td className="px-6 py-2">
          {renderCalculationInput()}
        </td>
      )}
      <td className="px-6 py-2">
        {selectedHouseRentAllowanceComponent?.calculationType === 'Percentage of Basic' ? (
          <div className="text-center font-medium">${calculations.hra.monthly}</div>
        ) : selectedHouseRentAllowanceComponent?.calculationType === 'Percentage of CTC' ? (
          <div className="text-center font-medium">${calculations.hra.monthly}</div>
        ) : (
          renderCalculationInput()
        )}
      </td>
      <td className="px-6 py-2 text-center font-medium">${calculations.hra.annual}</td>
    </tr>
  );
};

export default HouseRentAllowanceRow;