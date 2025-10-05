import React from 'react';
import { getComponentsByKeySalaryDetail } from '../../../../../service/salaryEmployeeDetail/salaryCalculations';
import { useState } from 'react';
import { CalendarDots } from '@phosphor-icons/react';

const OneTimeEarningsRows = ({ 
  salaryComponent, 
  bonuses, 
  setBonuses,
  commissions,
  setCommissions,
  giftCoupons,
  setGiftCoupons,
  calculations,
}) => {
  const [showSchedule, setShowSchedule] = useState({});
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

  const handleGiftCouponChange = (componentUuid, field, value) => {
    setGiftCoupons(prev => ({
      ...prev,
      [componentUuid]: {
        ...prev[componentUuid],
        [field]: value
      }
    }));
  };

  const bonusComponents = getComponentsByKeySalaryDetail(salaryComponent, "bonus");
  const commissionComponents = getComponentsByKeySalaryDetail(salaryComponent, "commission");
  const giftCouponComponents = getComponentsByKeySalaryDetail(salaryComponent, "giftCoupon");
  
  const allOneTimeEarnings = [
    ...bonusComponents.map(comp => ({ ...comp, type: 'bonus' })),
    ...commissionComponents.map(comp => ({ ...comp, type: 'commission' })),
    ...giftCouponComponents.map(comp => ({ ...comp, type: 'giftCoupon' }))
  ];
  
  if (allOneTimeEarnings.length === 0) {
    return null;
  }

  const getComponentData = (component) => {
    switch (component.type) {
      case 'bonus':
        return bonuses[component.uuid] || { amount: component.amount || '', payoutDate: '' };
      case 'commission':
        return commissions[component.uuid] || { amount: component.amount || '', payoutDate: '' };
      case 'giftCoupon':
        return giftCoupons[component.uuid] || { amount: component.amount || '', payoutDate: '' };
      default:
        return { amount: '', payoutDate: '' };
    }
  };

  const getHandleChange = (type) => {
    switch (type) {
      case 'bonus':
        return handleBonusChange;
      case 'commission':
        return handleCommissionChange;
      case 'giftCoupon':
        return handleGiftCouponChange;
      default:
        return () => {};
    }
  };

  const getTypeStyle = (type) => {
    switch (type) {
      case 'bonus':
        return 'bg-blue-100 text-blue-800';
      case 'commission':
        return 'bg-green-100 text-green-800';
      case 'giftCoupon':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'bonus':
        return 'Bonus';
      case 'commission':
        return 'Commission';
      case 'giftCoupon':
        return 'Gift Coupon';
      default:
        return type;
    }
  };

  const toggleSchedule = (componentUuid) => {
    setShowSchedule(prev => ({
      ...prev,
      [componentUuid]: !prev[componentUuid]
    }));
  };
  
  return (
    <>
      <tr>
        <td className="py-5 text-lg font-medium text-black flex items-center justify-start space-x-2 px-6">
          <p>One Time Earnings </p>
          <div className="bg-gray-50 border-l-2 border-l-gray-td-400 rounded-sm text-xs px-2 text-gray-500">Year</div>
        </td>
        <td></td>
        <td></td>
        <td></td>
      </tr>
      {allOneTimeEarnings.map((component) => {
        const data = getComponentData(component);
        const handleChange = getHandleChange(component.type);
        
        return (
          <tr key={component.uuid}>
            <td className="px-6 py-4">
              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <p className="text-lg text-black capitalize font-normal">{component.type}</p>
                </div>
                <button 
                  className='flex items-center justify-start space-x-2 text-blue-td-500 hover:text-blue-td-600 transition-colors' 
                  onClick={() => toggleSchedule(component.uuid)}
                >
                  <CalendarDots size={19} />
                  <p className='text-base'>Schedule Payment</p>
                </button>
                
                {(showSchedule[component.uuid] || data.payoutDate) && (
                  <input 
                    type="date" 
                    value={data.payoutDate}
                    onChange={(e) => handleChange(component.uuid, 'payoutDate', e.target.value)}
                    className="px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2 w-fit focus:border-blue-td-500" 
                    placeholder="dd/mm/yyyy"
                  />
                )}
              </div>
            </td>
            <td className="px-6 py-4 text-left text-lg text-black capitalize font-normal">Fixed amount</td>
            <td className="px-6 py-4 text-center text-gray-400">-</td>
            <td className="px-6 py-4">
              <div className="flex items-center justify-center">
                <input 
                  type="text" 
                  placeholder="0" 
                  value={data.amount}
                  onChange={(e) => handleChange(component.uuid, 'amount', e.target.value)}
                  className="w-full px-4 py-2 text-lg border-y-2 bg-transparent focus:ring-0 outline-none rounded-md border-2 text-right" 
                />
              </div>
            </td>
          </tr>
        );
      })}
      <tr>
        <td colSpan={4} className="px-6 py-4">
          <div className="bg-blue-td-50 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="text-base font-semibold text-blue-td-900 mb-1">
                  Fixed CTC (Annual CTC - One Time Earnings)
                </h4>
                <p className="text-sm leading-relaxed border-l-4 border-l-blue-td-200 ps-2">
                  Note: Earnings that are based on the Cost to Company (CTC), will be calculated using the Fixed CTC.
                </p>
              </div>
            </div>
          </div>
        </td>
      </tr>
    </>
  );
};

export default OneTimeEarningsRows;