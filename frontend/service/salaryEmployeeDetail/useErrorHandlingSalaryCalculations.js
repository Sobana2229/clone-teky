import { useEffect, useState } from 'react';
import { toast } from "react-toastify";

export const useErrorHandling = (calculations, formData, isDataLoaded, calculationMode) => {
    const [hasCalculationError, setHasCalculationError] = useState(false);
    const [errorShown, setErrorShown] = useState(false);
    
    useEffect(() => {
        let hasError = false;
        
        if (calculationMode === 'annual') {
            // Annual mode: Check if calculated CTC matches input CTC
            const ctc = parseFloat(formData.annualCTC) || 0;
            hasError = ctc > 0 && Math.abs(calculations.ctcCalculated - ctc) > 1;
        } else {
            // Monthly mode: No error! Bottom-up calculation
            hasError = false;
        }
        
        setHasCalculationError(hasError);
        
        if (hasError && isDataLoaded && !errorShown) {
            setErrorShown(true);
        }
        
        if (!hasError && errorShown) {
            setErrorShown(false);
        }
    }, [calculations.ctcCalculated, formData.annualCTC, isDataLoaded, errorShown, calculationMode]);

    return { hasCalculationError, errorShown };
};