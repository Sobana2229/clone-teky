import { useEffect, useState } from 'react';
import { toast } from "react-toastify";

export const useErrorHandling = (calculations, formData, isDataLoaded, calculationMode) => {
    const [hasCalculationError, setHasCalculationError] = useState(false);
    const [errorShown, setErrorShown] = useState(false);
    
    useEffect(() => {
        if (!calculations) {
            setHasCalculationError(false);
            return;
        }
        
        let hasError = false;
        
        if (calculationMode === 'annual') {
            const ctc = parseFloat(formData.annualCTC) || 0;
            const fixedCTC = calculations.fixedCTC || 0;
            const calculatedCTC = calculations.ctcCalculated || 0;
            const fixedCTCNegative = fixedCTC < 0;
            const invalidZeroCTC = ctc === 0 && calculatedCTC > 0;
            const ctcMismatch = ctc > 0 && Math.abs(calculatedCTC - ctc) > 1;    
            hasError = fixedCTCNegative || invalidZeroCTC || ctcMismatch;
        }else {
            hasError = false;
        }
        
        setHasCalculationError(hasError);
        
        if (hasError && isDataLoaded && !errorShown) {
            setErrorShown(true);
        }
        
        if (!hasError && errorShown) {
            setErrorShown(false);
        }
    }, [calculations, formData.annualCTC, isDataLoaded, errorShown, calculationMode]);

    return { hasCalculationError, errorShown };
};