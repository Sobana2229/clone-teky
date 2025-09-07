import React from 'react';
import { getComponentsByKeySalaryDetail } from '../../../../../service/salaryEmployeeDetail/salaryCalculations';

const OneTimeEarningsRows = ({ 
  salaryComponent, 
  bonuses, 
  setBonuses,
  commissions,
  setCommissions,
  calculations,
}) => {
  const handleBonusChange = (componentUuid, field, value) => {
    setBonuses(prev => ({
      ...prev,
      [componentUuid]: {
        ...prev[componentUuid],
        [field]: value
      }
    }));
  };

  const handleCommissionChange = (componentUuid, field, value) => {
    setCommissions(prev => ({
      ...prev,
      [componentUuid]: {
        ...prev[componentUuid],
        [field]: value
      }
    }));
  };

  const bonusComponents = getComponentsByKeySalaryDetail(salaryComponent, "bonus");
  const commissionComponents = getComponentsByKeySalaryDetail(salaryComponent, "commission");
  
  const allOneTimeEarnings = [
    ...bonusComponents.map(comp => ({ ...comp, type: 'bonus' })),
    ...commissionComponents.map(comp => ({ ...comp, type: 'commission' }))
  ];
  
  if (allOneTimeEarnings.length === 0) {
    return null;
  }
  
  return (
    <>
      <tr>
        <td className="py-5 text-lg font-medium text-black flex items-center justify-start space-x-2">
          <p>One Time Earnings </p>
          <div className="bg-gray-50 border rounded-md text-sm px-2 text-gray-500">Year</div>
        </td>
        <td></td>
        <td></td>
        <td></td>
      </tr>
      {allOneTimeEarnings.map((component) => {
        const isBonus = component.type === 'bonus';
        const data = isBonus 
          ? bonuses[component.uuid] || { amount: component.amount || '', payoutDate: '' }
          : commissions[component.uuid] || { amount: component.amount || '', payoutDate: '' };
        const handleChange = isBonus ? handleBonusChange : handleCommissionChange;
        return (
          <tr key={component.uuid}>
            <td className="px-6 py-4">
              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <p className="font-medium">{component.earningName}</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    isBonus 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {isBonus ? 'Bonus' : 'Commission'}
                  </span>
                </div>
                <input 
                  type="date" 
                  value={data.payoutDate}
                  onChange={(e) => handleChange(component.uuid, 'payoutDate', e.target.value)}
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
                  value={data.amount}
                  onChange={(e) => handleChange(component.uuid, 'amount', e.target.value)}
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

export default OneTimeEarningsRows;