import { useEffect } from "react";
import tdPayrollStoreManagementStore from "../../store/tdPayrollStoreManagement";
import BonusLetterTamplates from "./pdfTamplates/bonusLetter/salaryRevisionLetter";
import FinalSettlementTemplate from "./pdfTamplates/finalSettlementPayslip/finalSettlementTemplate";
import ElegantTemplate from "./pdfTamplates/regularPayslips/elegantTemplate";
import LiteTemplate from "./pdfTamplates/regularPayslips/liteTemplate";
import MiniTemplate from "./pdfTamplates/regularPayslips/miniTemplate";
import ProfessionalTemplate from "./pdfTamplates/regularPayslips/professionalTemplate";
import SimpleSpreadsheetTemplate from "./pdfTamplates/regularPayslips/simpleSpreadsheetTemplate";
import SimpleTemplate from "./pdfTamplates/regularPayslips/simpleTemplate";
import StandardTemplate from "./pdfTamplates/regularPayslips/standardTemplate";
import SalaryCertificateTamplates from "./pdfTamplates/salaryCertificate/finalSettlementTemplate";
import SalaryRevisionLetter from "./pdfTamplates/salaryRevisionLetter/salaryRevisionLetter";
const baseUrl = import.meta.env.VITE_BASEURL;

const PdfDocument = ({name = "", availableDetailTamplate, logoScale}) => {
  const { imgTamplateSetting, loading, uploadImgTamplateSetting, fetchImgTamplateSetting } = tdPayrollStoreManagementStore();
  useEffect(() => {
    if(!imgTamplateSetting){
      fetchImgTamplateSetting()
    }
  }, []);

  return (
    <>
      {/* regularPayslips */}
      {name === "Elegant Template" && ( <ElegantTemplate imgUrl={baseUrl + imgTamplateSetting} availableDetailTamplate={availableDetailTamplate} logoScale={logoScale} />)}
      {name === "Standard Template" && ( <StandardTemplate />)}
      {name === "Mini Template" && ( <MiniTemplate />)}
      {name === "Simple Template" && ( <SimpleTemplate />)}
      {name === "Lite Template" && ( <LiteTemplate />)}
      {name === "Simple Spreadsheet Template" && ( <SimpleSpreadsheetTemplate />)}
      {name === "Professional Template" && ( <ProfessionalTemplate />)}

      {/* Final Settlement Payslip */}
      {name === "Final Settlement Template" && ( <FinalSettlementTemplate />)}

      {/* Salary Certificate */}
      {name === "Standard Template Salary Certificate" && ( <SalaryCertificateTamplates />)}

      {/* Salary Revision Letter */}
      {name === "Standard Template Salary Revision Letter" && ( <SalaryRevisionLetter />)}

      {/* Bonus Letter */}
      {name === "Standard Template Bonus Letter" && ( <BonusLetterTamplates />)}
    </>
  );
};

export default PdfDocument;