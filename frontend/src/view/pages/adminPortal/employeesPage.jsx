import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ButtonReusable from "../../component/buttonReusable";
import { ArrowDown, DotsThree, Funnel, Info, WarningCircle, X } from "@phosphor-icons/react";
import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import LoadingIcon from "../../component/loadingIcon";
import Modal from "react-modal";
import SimpleModalMessage from "../../component/simpleModalMessage";
import { modalRestrictionEmployee, tableHeadEmployee } from "../../../../data/dummy";
import { formatFullDateAndHours } from "../../../../helper/globalHelper";
import employeeStoreManagements from "../../../store/tdPayroll/employee";
import PaginationPages from "../../component/paginations";

function EmployeesPage() {
  const navigate = useNavigate();
  const {pathname} = useLocation();
  const { dataEmployees, loading, fetchEmployeeList, totalPage } = employeeStoreManagements();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (dataEmployees?.length === 0) {
      const token = localStorage.getItem("accessToken");
      fetchEmployeeList(token);
    }
  }, [pathname]);

  useEffect(() => {
    const params = {
      search,
      limit: 10, 
      page: currentPage,
    };
    const token = localStorage.getItem("accessToken");
    fetchEmployeeList(token, params);
  }, [search, currentPage]);

  const addEmployees = () => {
    navigate("/add-employees");
  }
  return (
    <div className={`w-full h-screen flex items-start justify-center pt-12`}>
      {loading ? 
        <div className="w-full h-screen flex items-center justify-center">
          <div className="w-20 h-20">
            <LoadingIcon color="blue" /> 
          </div>
        </div>
        : 
        dataEmployees?.length  <= 0 ? (
          <div className="flex h-full items-center justify-center space-x-5">
            <ButtonReusable title={"add data"} action={addEmployees} />
            <ButtonReusable title={"import data"} isBLue={false} />
          </div>
        ) : (
          <div className="w-full">
            <div className="w-full bg-white border-b pt-2 border-gray-200">
              <div className="flex items-center justify-between p-4">
                {/* filter old */}
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-medium text-gray-800">Active Employees</h2>
                  <CaretDown weight="fill" className="text-lg" />
                </div>
                
                <div className="flex items-center space-x-5">
                  <div className="flex items-center text-orange-500 space-x-3">
                    <WarningCircle className="text-lg" />
                    <span>You have 1 incomplete employees.</span>
                    <button className="text-blue-600 hover:underline">View</button>
                  </div>

                  <div className="flex items-center justify-center space-x-3">
                    <div className="flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 relative rounded-md">
                      <button onClick={
                        ()=> {
                          addEmployees()
                        }}
                        className="px-4 py-2"
                      >
                        <p>Add Employee</p>
                      </button>
                    </div>
                    
                    <button className="text-gray-500 hover:bg-gray-100 p-1 rounded-md border">
                      <DotsThree className="text-3xl" />
                    </button>
                    
                    <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-md border">
                      <Funnel className="text-xl" />
                    </button>
                  </div>
                </div>
              </div>
              {/* filter old */}
              <div className="flex items-center p-4 border-t border-gray-200">
                <span className="text-sm text-gray-500 mr-4">FILTER BY :</span>
                
                <div className="flex space-x-4">
                  <div className="relative flex items-center text-gray-600 border border-gray-300 rounded px-3 py-1">
                    <span>Select Work Location</span>
                    <ArrowDown className="ml-2 h-4 w-4" />
                  </div>
                  
                  <div className="relative flex items-center text-gray-600 border border-gray-300 rounded px-3 py-1">
                    <span>Select Department</span>
                    <ArrowDown className="ml-2 h-4 w-4" />
                  </div>
                  
                  <div className="relative flex items-center text-gray-600 border border-gray-300 rounded px-3 py-1">
                    <span>Select Designation</span>
                    <ArrowDown className="ml-2 h-4 w-4" />
                  </div>
                  
                  <div className="relative flex items-center text-blue-600">
                    <span>More Filters</span>
                  </div>
                </div>
                
                <div className="ml-auto">
                  <button className="text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
            {loading ? (
              <div className="w-full h-[500px] flex items-center justify-center">
                <div className="h-20 w-20">
                  <LoadingIcon color="#3F8DFB" />
                </div>
              </div>
            ) : (
              <div className="w-full bg-white">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {tableHeadEmployee?.map((el, idx) =>
                        el === "action" ? (
                          <th
                            key={`head-${idx}`}
                            scope="col"
                            className="px-6 py-3 w-8"
                          >
                            <input
                              type="checkbox"
                              className="h-4 w-4 rounded border-gray-300"
                            />
                          </th>
                        ) : (
                          <th
                            key={`head-${idx}`}
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {el}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dataEmployees?.map((employee) => (
                      <tr key={employee["uuid"]} onClick={() => navigate(`/employees/${employee["uuid"]}`)} className="cursor-pointer">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input type="checkbox" className="h-4 w-4 rounded border-gray-300" />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 overflow-hidden">
                                {/* img */}
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-blue-600">
                                {employee["firstName"]} {employee["middleName"]} {employee["lastName"]} - {employee["employeeId"]}
                              </div>
                              <div className="text-sm text-gray-500">{employee["Designation"]["name"]}</div>
                            </div>
                          </div>
                        </td>
                        {employee["stepComplated"] === 4 ? (
                          <>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{employee["email"] || '-'}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{employee["Designation"]["name"]}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-green-500">{employee["status"]}</span>
                            </td>
                          </>
                        ) : (
                          <td className="px-6 py-4 whitespace-nowrap" colSpan={3}>
                            <div className="flex bg-[#FFFAF5] px-2 py-3 items-center justify-center">
                              <div className="flex items-center text-orange-500 text-sm space-x-3">
                                <Info weight="fill" className="text-lg" />
                                <span>This employee's profile is incomplete.</span>
                                <button className="text-blue-600 hover:underline">Complete now</button>
                              </div>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="w-full h-10 flex items-center justify-end absolute bottom-5 right-5">
                  <PaginationPages totalPages={totalPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
}

export default EmployeesPage;