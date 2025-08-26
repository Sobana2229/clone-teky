import React, { useState, useEffect } from 'react';

function ButtonReusable({ title, action, isBLue = true }) {
  return (
    <button
      onClick={action}
      className={`px-6 py-2 rounded-md font-medium ${
        isBLue 
          ? 'bg-blue-500 text-white hover:bg-blue-600' 
          : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
      }`}
    >
      {title}
    </button>
  );
}

function SalaryDetails({ submit = () => {}, cancel = () => {} }) {
  const [annualCTC, setAnnualCTC] = useState('');
  const [basicPercentage, setBasicPercentage] = useState('50');
  const [hraPercentage, setHraPercentage] = useState('50');
  const [conveyanceAmount, setConveyanceAmount] = useState('');
  
  // Calculated values
  const [calculations, setCalculations] = useState({
    basic: { monthly: 0, annual: 0 },
    hra: { monthly: 0, annual: 0 },
    conveyance: { monthly: 0, annual: 0 },
    fixedAllowance: { monthly: 0, annual: 0 },
    total: { monthly: 0, annual: 0 }
  });

  useEffect(() => {
    const ctc = parseFloat(annualCTC) || 0;
    const basicPct = parseFloat(basicPercentage) || 0;
    const hraPct = parseFloat(hraPercentage) || 0;
    const conveyance = parseFloat(conveyanceAmount) || 0;

    // Calculate Basic (percentage of CTC)
    const basicAnnual = (ctc * basicPct) / 100;
    const basicMonthly = basicAnnual / 12;

    // Calculate HRA (percentage of Basic)
    const hraAnnual = (basicAnnual * hraPct) / 100;
    const hraMonthly = hraAnnual / 12;

    // Conveyance is monthly amount
    const conveyanceAnnual = conveyance * 12;

    // Fixed Allowance = Remaining amount to reach CTC
    const fixedAllowanceAnnual = Math.max(0, ctc - basicAnnual - hraAnnual - conveyanceAnnual);
    const fixedAllowanceMonthly = fixedAllowanceAnnual / 12;

    // Total should equal CTC
    const totalAnnual = ctc;
    const totalMonthly = totalAnnual / 12;

    setCalculations({
      basic: { monthly: Math.round(basicMonthly), annual: Math.round(basicAnnual) },
      hra: { monthly: Math.round(hraMonthly), annual: Math.round(hraAnnual) },
      conveyance: { monthly: conveyance, annual: conveyanceAnnual },
      fixedAllowance: { monthly: Math.round(fixedAllowanceMonthly), annual: Math.round(fixedAllowanceAnnual) },
      total: { monthly: Math.round(totalMonthly), annual: Math.round(totalAnnual) }
    });
  }, [annualCTC, basicPercentage, hraPercentage, conveyanceAmount]);

  return (
    <>
      <div className="w-[80%] h-fit flex flex-col items-center justify-center pt-10 space-y-10">
        <div className="w-full flex flex-col justify-center items-center border-2 shadow-lg rounded-lg p-5">
          <div className="w-full flex items-center justify-start">
            <div className="w-[70%] flex items-center justify-between">
              <label htmlFor="">Annual CTC<span className="text-blue-500">*</span></label>
              <div className="flex items-center justify-center">
                <div className="flex items-center justify-center">
                  <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-y-2 border-l-2">
                    $
                  </div>
                  <input 
                    type="text" 
                    placeholder="0" 
                    value={annualCTC}
                    onChange={(e) => setAnnualCTC(e.target.value)}
                    className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-2" 
                  />
                </div>
                <p className="ml-2">per year</p>
              </div>
            </div>
          </div>
          
          <div className="relative overflow-x-auto w-full mt-10">
            <table className="w-full text-sm text-left rtl:text-right text-gray-500">
              <thead className="text-xs text-gray-700 uppercase border-b-2">
                <tr>
                  <th scope="col" className="px-6 py-3">Salary Components</th>
                  <th scope="col" className="px-6 py-3">Calculation Type</th>
                  <th scope="col" className="px-6 py-3">Monthly Amount</th>
                  <th scope="col" className="px-6 py-3">Annual Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="">
                  <td className="py-5 text-lg font-medium text-black">Earnings</td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                
                {/* Basic */}
                <tr className="">
                  <td className="px-6 py-2">Basic</td>
                  <td className="px-6 py-2">
                    <div className="flex items-center justify-start">
                      <input 
                        type="text" 
                        placeholder="0" 
                        value={basicPercentage}
                        onChange={(e) => setBasicPercentage(e.target.value)}
                        className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
                      />
                      <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
                        % of CTC
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-2 text-center font-medium">${calculations.basic.monthly}</td>
                  <td className="px-6 py-2 text-center font-medium">${calculations.basic.annual}</td>
                </tr>
                
                {/* HRA */}
                <tr className="">
                  <td className="px-6 py-2">House Rent Allowance</td>
                  <td className="px-6 py-2">
                    <div className="flex items-center justify-start">
                      <input 
                        type="text" 
                        placeholder="0" 
                        value={hraPercentage}
                        onChange={(e) => setHraPercentage(e.target.value)}
                        className="w-16 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-2" 
                      />
                      <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-y-2 border-r-2">
                        % of Basic
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-2 text-center font-medium">${calculations.hra.monthly}</td>
                  <td className="px-6 py-2 text-center font-medium">${calculations.hra.annual}</td>
                </tr>
                
                {/* Conveyance */}
                <tr className="">
                  <td className="px-6 py-2">Conveyance Allowance</td>
                  <td className="px-6 py-2">Fixed amount</td>
                  <td className="px-6 py-2">
                    <div className="flex items-center justify-center">
                      <span className="mr-1">$</span>
                      <input 
                        type="text" 
                        placeholder="0" 
                        value={conveyanceAmount}
                        onChange={(e) => setConveyanceAmount(e.target.value)}
                        className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
                      />
                    </div>
                  </td>
                  <td className="px-6 py-2 text-center font-medium">${calculations.conveyance.annual}</td>
                </tr>
                
                {/* Fixed Allowance */}
                <tr className="">
                  <td className="px-6 py-2 flex flex-col">
                    <p className='text-base'>Fixed Allowance</p>
                    <span className='text-xs text-light'>Monthly CTC - Sum of all other components</span>
                  </td>
                  <td className="px-6 py-2">Auto calculated</td>
                  <td className="px-6 py-2 text-center font-medium">${calculations.fixedAllowance.monthly}</td>
                  <td className="px-6 py-2 text-center font-medium">${calculations.fixedAllowance.annual}</td>
                </tr>
                
                {/* Total */}
                <tr className="bg-[#F5F8FE] h-12 border-t-2">
                  <td className="px-6 py-2 font-semibold text-black">Cost to Company</td>
                  <td className="px-6 py-2"></td>
                  <td className="px-6 py-2 text-center font-bold text-lg">${calculations.total.monthly}</td>
                  <td className="px-6 py-2 text-center font-bold text-lg">${calculations.total.annual}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="pt-5 border-t w-full flex items-center justify-start space-x-3 pb-10">
          <ButtonReusable title={"Save"} action={submit} />
          <ButtonReusable title={"Cancel"} action={cancel} isBLue={false} />
        </div>
      </div>
    </>
  );
}

export default SalaryDetails;