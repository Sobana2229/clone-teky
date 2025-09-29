import { useEffect, useState } from 'react';
import { toast } from "react-toastify";

export const useErrorHandling = (calculations, formData, isDataLoaded) => {
    const [hasCalculationError, setHasCalculationError] = useState(false);
    const [errorShown, setErrorShown] = useState(false);
    useEffect(() => {
        const ctc = parseFloat(formData.annualCTC) || 0;
        const hasError = ctc > 0 && Math.abs(calculations.ctcCalculated - ctc) > 1;
        setHasCalculationError(hasError);
        if (hasError && isDataLoaded && !errorShown) {
            // toast.error(
            //     `Total calculated CTC ($${Math.round(calculations.ctcCalculated)}) does not match Annual CTC ($${ctc}). Please adjust the salary components.`,
            //     {
            //         autoClose: 4000,
            //         closeButton: false,
            //         hideProgressBar: true,
            //         position: "top-center",
            //         theme: "colored"
            //     }
            // );
            setErrorShown(true);
        }
        
        if (!hasError && errorShown) {
            setErrorShown(false);
        }
    }, [calculations.ctcCalculated, formData.annualCTC, isDataLoaded, errorShown]);

    return { hasCalculationError, errorShown };
};