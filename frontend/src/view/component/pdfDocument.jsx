import ElegantTemplate from "./pdfTamplates/elegantTemplate";
import LiteTemplate from "./pdfTamplates/liteTemplate";
import MiniTemplate from "./pdfTamplates/miniTemplate";
import ProfessionalTemplate from "./pdfTamplates/professionalTemplate";
import SimpleSpreadsheetTemplate from "./pdfTamplates/simpleSpreadsheetTemplate";
import SimpleTemplate from "./pdfTamplates/simpleTemplate";
import StandardTemplate from "./pdfTamplates/standardTemplate";

const PdfDocument = () => {
  return (
    <>
      {/* <ElegantTemplate /> */}
      {/* <StandardTemplate /> */}
      {/* <MiniTemplate /> */}
      {/* <SimpleTemplate /> */}
      {/* <LiteTemplate /> */}
      {/* <SimpleSpreadsheetTemplate /> */}
      <ProfessionalTemplate />
    </>
  );
};

export default PdfDocument;