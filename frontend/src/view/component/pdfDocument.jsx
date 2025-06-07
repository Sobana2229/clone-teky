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

const PdfDocument = ({name = ""}) => {
  return (
    <>
      {/* regularPayslips */}
      {name === "Elegant Template" && ( <ElegantTemplate />)}
      {name === "Standard Template" && ( <StandardTemplate />)}
      {name === "Mini Template" && ( <MiniTemplate />)}
      {name === "Simple Template" && ( <SimpleTemplate />)}
      {name === "Lite Template" && ( <LiteTemplate />)}
      {name === "Simple Spreadsheet Template" && ( <SimpleSpreadsheetTemplate />)}
      {name === "Professional Template" && ( <ProfessionalTemplate />)}

      {/* Final Settlement Payslip */}
      {/* <FinalSettlementTemplate /> */}

      {/* Salary Certificate */}
      {/* <SalaryCertificateTamplates /> */}

      {/* Salary Revision Letter */}
      {/* <SalaryRevisionLetter /> */}

      {/* Bonus Letter */}
      {/* <BonusLetterTamplates /> */}
    </>
  );
};

export default PdfDocument;