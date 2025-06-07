import { Link, useNavigate, useParams } from "react-router-dom";
import { templateRegularPayslipsEdit, templateRegularPayslipsList } from "../../../../../data/dummy";
import PdfDocument from "../../../component/pdfDocument";
import { useEffect, useState } from "react";
import tdPayrollStoreManagementStore from "../../../../store/tdPayrollStoreManagement";
const baseUrl = import.meta.env.VITE_BASEURL;

function EditTamplates() {
  const { id } = useParams();
  const { imgTamplateSetting, loading, uploadImgTamplateSetting, fetchImgTamplateSetting } = tdPayrollStoreManagementStore();
  const [currentTamplates, setCurrentTamplates] = useState("");
  const [currentTamplatesId, setCurrentTamplatesId] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const [name, idx] = id.split("-");
    const templateName = name.split("_").join(" ");
    setCurrentTamplatesId(idx);
    setCurrentTamplates(templateName);
  }, [id]);

  useEffect(() => {
    if(!imgTamplateSetting){
      fetchImgTamplateSetting()
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      navigate("/setting?tab=Templates", { replace: true });
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnailFile(file);
    }
  };

  const submitForm = async () => {
    if (!thumbnailFile) {
      alert("Please select a thumbnail image first.");
      return;
    }

    const formData = new FormData();
    formData.append("thumbnail", thumbnailFile);
    await uploadImgTamplateSetting(formData);
    await fetchImgTamplateSetting();
  };

  return (
    <div className="w-full h-screen flex overflow-hidden">
      {/* Sidebar */}
      <div className="w-[20%] h-full bg-white p-5 space-y-5 border-r overflow-y-auto relative">
        <div className="w-full border-b pb-5 flex items-center justify-start text-xl font-medium">
          {templateRegularPayslipsList[currentTamplatesId]}
        </div>

        <div className="w-full">
          <div className="flex flex-col">
            <div className="rounded-md border w-full h-[250px] overflow-hidden">
              <img
                className="w-full h-full object-cover"
                src={baseUrl + imgTamplateSetting}
                alt="thumbnail"
              />
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="mt-2 text-sm"
            />

            <p className="text-sm font-light mt-2 mb-6">
              Note: The resized logo will be displayed in all PDF files.
            </p>
          </div>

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
          <button
            onClick={submitForm}
            className="rounded-lg bg-blue-500 text-white px-4 py-1.5"
          >
            Save
          </button>
          <button className="rounded-lg bg-white text-black border-2 px-4 py-1">
            Preview
          </button>
        </div>
      </div>

      {/* Main content (PDF preview) */}
      <div className="flex-1 h-full p-20 bg-gray-100 overflow-y-auto">
        <PdfDocument name={currentTamplates} />
      </div>
    </div>
  );
}

export default EditTamplates;