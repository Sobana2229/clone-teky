import { reportSections } from "../../../../data/dummy";
import HeaderReusable from "../../component/setting/headerReusable";
import AttandancePage from "./attandancePage";

function ReportPages() {
  return (
    <>
      {/* <AttandancePage /> */}
      {/* dibawah sini */}

    <div className="w-full h-full overflow-y-auto flex-col flex items-start justify-start bg-white rounded-xl">
        <HeaderReusable title="Report" />
        <div className="w-full p-5">
          <div className="grid grid-cols-3 gap-8">
            {reportSections.map((section, idx) => (
              <div key={idx}>
                <h3 className="text-base font-semibold text-slate-900 mb-4">{section.title}</h3>
                <ul className="space-y-2">
                  {section.items.map((item, itemIdx) => (
                    <li key={itemIdx}>
                      <a href="#" className="text-sm text-blue-600 hover:text-blue-800 hover:underline">
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default ReportPages;
