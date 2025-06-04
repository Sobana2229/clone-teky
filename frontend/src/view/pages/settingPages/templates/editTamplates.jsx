import { Link, useParams } from "react-router-dom";
import { templateRegularPayslipsEdit, templateRegularPayslipsList } from "../../../../../data/dummy";
import PdfDocument from "../../../component/pdfDocument";

function EditTamplates() {
  const { id } = useParams();
  return (
    <div className="w-full h-screen flex overflow-hidden">
      {/* Sidebar */}
      <div className="w-[20%] h-full bg-red-400 p-5 space-y-5 border-r overflow-y-auto relative">
        <div className="w-full border-b pb-5 flex items-center justify-start text-xl font-medium">
          {templateRegularPayslipsList[id]}
        </div>

        <div className="w-full">
          <div className="rounded-md border w-full h-[250px] overflow-hidden">
            <img 
              className="w-full h-full object-cover" 
              src="https://images.unsplash.com/photo-1746059876602-c9eb82b99332?q=80&w=3387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              alt="thumbnail" 
            />
          </div>

          <p className="text-sm font-light mt-2 mb-6">
            Note : The resized logo will be displayed in all PDF files.
          </p>

          <div className="w-full flex space-x-2 items-center justify-start mb-10">
            <input
              id="use-logo"
              type="checkbox"
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded"
            />
            <label htmlFor="use-logo" className="text-sm text-gray-700">
              Use this logo in PDF
            </label>
          </div>

          <div className="w-full flex-col flex space-y-2">
            <h1 className="font-medium">Payslip Preferences</h1>
            {templateRegularPayslipsEdit?.map((el, idx) => (
              <div key={idx} className="w-full flex space-x-2 items-center justify-start">
                <input
                  id={`payslip-pref-${idx}`}
                  type="checkbox"
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded"
                />
                <label htmlFor={`payslip-pref-${idx}`} className="text-sm text-gray-700">
                  {el}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full flex items-center justify-start space-x-3 pt-5 absolute bottom-5 left-5">
          <Link to="/setting?tab=Templates" className="rounded-lg bg-blue-500 text-white px-4 py-1.5">Save</Link>
          <button className="rounded-lg bg-white text-black border-2 px-4 py-1">Preview</button>
        </div>
      </div>

      {/* Main content (PDF preview) */}
      <div className="flex-1 h-full p-20 bg-gray-100 overflow-y-auto">
        <PdfDocument />
      </div>
    </div>

  );
}

export default EditTamplates;