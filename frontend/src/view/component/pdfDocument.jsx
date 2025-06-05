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

const PdfDocument = () => {
  return (
    <>
      {/* regularPayslips */}
      {/* <ElegantTemplate /> */}
      {/* <StandardTemplate /> */}
      {/* <MiniTemplate /> */}
      {/* <SimpleTemplate /> */}
      {/* <LiteTemplate /> */}
      {/* <SimpleSpreadsheetTemplate /> */}
      {/* <ProfessionalTemplate /> */}

      {/* Final Settlement Payslip */}
      {/* <FinalSettlementTemplate /> */}

      {/* Salary Certificate */}
      {/* <SalaryCertificateTamplates /> */}

      {/* Salary Revision Letter */}
      {/* <SalaryRevisionLetter /> */}

      {/* Bonus Letter */}
      <BonusLetterTamplates />
    </>
  );
};

export default PdfDocument;