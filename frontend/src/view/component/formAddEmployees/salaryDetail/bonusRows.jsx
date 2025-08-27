import React from 'react';

const BonusRows = ({ 
  salaryComponent, 
  bonuses, 
  setBonuses,
  calculations
}) => {
  const getBonusComponents = () => {    
    if (!salaryComponent?.earning?.[2]?.bonus) return [];
    const allBonuses = salaryComponent?.earning[2].bonus;
    const activeOnes = allBonuses.filter(item => item.isActive);
    return activeOnes;
  };
  
  const handleBonusChange = (componentUuid, field, value) => {
    setBonuses(prev => ({
      ...prev,
      [componentUuid]: {
        ...prev[componentUuid],
        [field]: value
      }
    }));
  };
  
  const bonusComponents = getBonusComponents();
  
  if (bonusComponents.length === 0) {
    return null;
  }
  
  return (
    <>
      <tr className="">
        <td className="py-5 text-lg font-medium text-black flex items-center justify-start space-x-2">
          <p>One Time Earnings </p>
          <div className="bg-gray-50 border rounded-md text-sm px-2 text-gray-500">Year</div></td>
        <td></td>
        <td></td>
        <td></td>
      </tr>
      {bonusComponents.map((component) => {
        const currentBonus = bonuses[component.uuid] || { amount: component.amount || '', payoutDate: '' };
        return (
          <tr key={component.uuid} className="">
            <td className="px-6 py-4">
              <div className="flex flex-col space-y-2">
                <p className="font-medium">{component.earningName}</p>
                <input 
                  type="date" 
                  value={currentBonus.payoutDate}
                  onChange={(e) => handleBonusChange(component.uuid, 'payoutDate', e.target.value)}
                  className="px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2 w-fit" 
                  placeholder="dd/mm/yyyy"
                />
              </div>
            </td>
            <td className="px-6 py-4 text-center">Fixed amount</td>
            <td className="px-6 py-4 text-center text-gray-400">-</td>
            <td className="px-6 py-4">
              <div className="flex items-center justify-center">
                <span className="mr-1">$</span>
                <input 
                  type="text" 
                  placeholder="0" 
                  value={currentBonus.amount}
                  onChange={(e) => handleBonusChange(component.uuid, 'amount', e.target.value)}
                  className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
                />
              </div>
            </td>
          </tr>
        );
      })}
      <tr>
        <td colSpan={4}>
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <div className="w-full flex items-center justify-between">
              <p className="text-sm text-blue-800">Fixed CTC (Annual CTC - One Time Earnings)</p>
              <p className="font-medium">${calculations?.fixedCTC || 0}</p>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Note: Earnings that are based on the Cost to Company (CTC), will be calculated using the Fixed CTC.
            </p>
          </div>
        </td>
      </tr>
    </>
  );
};

export default BonusRows;