import { useEffect } from "react";

const ReimbursementRows = ({ 
  salaryComponent, 
  reimbursements, 
  setReimbursements 
}) => {
  const getReimbursementComponents = () => {    
    if (!salaryComponent?.reimbursement) return [];
    const allReimbursements = salaryComponent.reimbursement;
    const activeNonFbpOnes = allReimbursements.filter(item => 
      item.markAsActive && !item.includeFlexibleBenefit
    );
    return activeNonFbpOnes;
  };

  useEffect(() => {
    const reimbursementComponents = getReimbursementComponents();
    if (reimbursementComponents.length > 0) {
      const initialReimbursements = {};
      reimbursementComponents.forEach(component => {
        if (!reimbursements.hasOwnProperty(component.uuid)) {
          initialReimbursements[component.uuid] = component.amount || '';
        }
      });
      
      if (Object.keys(initialReimbursements).length > 0) {
        setReimbursements(prev => ({
          ...prev,
          ...initialReimbursements
        }));
      }
    }
  }, [salaryComponent, reimbursements, setReimbursements]);
  
  const calculateAmount = (component, inputValue) => {
    const value = parseFloat(inputValue) || 0;
    return {
      monthly: value,
      annual: value * 12
    };
  };
  
  const handleReimbursementChange = (componentUuid, value, maxAmount) => {
    const numericValue = parseFloat(value) || 0;
    const maxNumericAmount = parseFloat(maxAmount) || 0;
    if (numericValue > maxNumericAmount) {
      return;
    }
    
    setReimbursements(prev => ({
      ...prev,
      [componentUuid]: value
    }));
  };
  
  const renderCalculationInput = (component) => {
    const currentValue = reimbursements.hasOwnProperty(component.uuid) 
      ? reimbursements[component.uuid] 
      : (component.amount || '');
    
    return (
      <div className="flex items-center justify-center">
        <input 
          type="text" 
          placeholder="0" 
          value={currentValue}
          max={component.amount}
          onChange={(e) => handleReimbursementChange(component.uuid, e.target.value, component.amount)}
          className="w-full px-4 py-2 text-lg border-y-2 bg-transparent focus:ring-0 outline-none rounded-md border-2 text-right" 
        />
      </div>
    );
  };
  
  const reimbursementComponents = getReimbursementComponents();
  
  if (reimbursementComponents.length === 0) {
    return null;
  }
  
  return (
    <>
      {/* Reimbursements Header */}
      <tr className="">
        <td className="py-5 text-xl font-medium text-blue-td-500 flex items-center justify-start space-x-2 px-6">
          Reimbursements
        </td>
        <td></td>
        <td></td>
        <td></td>
      </tr>
      
      {reimbursementComponents.map((component) => {
        const valueToCalculate = reimbursements.hasOwnProperty(component.uuid) 
          ? reimbursements[component.uuid] 
          : component.amount;
        const calculations = calculateAmount(component, valueToCalculate);
        
        return (
          <tr key={component.uuid} className="">
            <td className="px-6 py-2">
              <div className="flex flex-col">
                <span className="text-left text-lg text-black capitalize font-normal">{component.nameInPayslip}</span>
                <span className="text-xs text-gray-400">
                  Amount: ${component.amount}
                </span>
              </div>
            </td>
            <td className="px-6 py-2 text-left text-lg text-black capitalize font-normal">Fixed amount</td>
            <td className="px-6 py-2">
              {renderCalculationInput(component)}
            </td>
            <td className="text-right text-xl text-black font-medium pe-10">{calculations.annual}</td>
          </tr>
        );
      })}
    </>
  );
};

export default ReimbursementRows;