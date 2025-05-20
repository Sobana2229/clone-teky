import { DotsThree, Lock, Pencil, Triangle } from "@phosphor-icons/react";

function TableReusable({ dataHeaders = [], dataTable = [], tableFor }) {
  return (
    <div className="w-full overflow-x-auto">
        {tableFor === "Departments" ? (
            <table className="w-full table-auto">
                <thead>
                    <tr>
                        {dataHeaders?.map((el, idx) => (
                        <th
                            key={idx}
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider border-b-[1px]"
                        >
                            {el}
                        </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                {dataTable?.map((el, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                            {el?.DepartmentName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px]">
                            {el?.DepartmentCode}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px]">
                            {el?.Description}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px]">
                            {el?.TotalEmployees}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap flex items-center justify-end text-sm text-black border-b-[1px]">
                            <button className="h-5 w-5 rounded-full border-[1px] flex items-center justify-center">
                                <DotsThree className="text-xl" />
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        ) : tableFor === "Designations" ? (
            <table className="w-full table-auto">
                <thead>
                    <tr>
                        {dataHeaders?.map((el, idx) => (
                        <th
                            key={idx}
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider border-b-[1px]"
                        >
                            {el}
                        </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                {dataTable?.map((el, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                            {el?.DepartmentName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px]">
                            {el?.TotalEmployees}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap flex items-center justify-end text-sm text-black border-b-[1px]">
                            <button className="h-5 w-5 rounded-full border-[1px] flex items-center justify-center">
                                <DotsThree className="text-xl" />
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        ) : tableFor === "UserSettings" ? (
            <table className="w-full table-auto">
                <thead>
                    <tr>
                        {dataHeaders?.map((el, idx) => (
                        <th
                            key={idx}
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider border-b-[1px]"
                        >
                            <div className="flex items-center justify-start space-x-3">
                                <p>{el}</p>
                                <Triangle weight="fill" className="text-[10px]" />
                            </div>
                        </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                {dataTable?.map((el, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px] flex items-center justify-start space-x-4">
                            <div className="w-14 h-14 rounded-full object-cover overflow-hidden">
                                <img className="w-full h-full" src={el?.userDetails?.img} alt="user_profiles" />
                            </div>
                            <div className="flex flex-col items-start justify-start space-y-2">
                                <h1 className="text-blue-500 text-lg font-normal">{el?.userDetails?.name}</h1>
                                <p className="text-black text-sm font-normal">{el?.userDetails?.email}</p>
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px] capitalize">
                            {el?.role}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-green-500 border-b-[1px] uppercase">
                            {el?.status}
                        </td>
                        <td className="text-sm text-black border-b-[1px]">
                            <button className="h-5 w-5 rounded-full border-[1px] flex items-center justify-center">
                                <DotsThree className="text-xl" />
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        ) : tableFor === "RoleSettings" ? (
            <table className="w-full table-auto">
                <thead>
                    <tr>
                        {dataHeaders?.map((el, idx) => (
                        <th
                            key={idx}
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider border-b-[1px]"
                        >
                            <div className="flex items-center justify-start space-x-3">
                                <p>{el}</p>
                                <Triangle weight="fill" className="text-[10px]" />
                            </div>
                        </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                {dataTable?.map((el, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px] capitalize flex items-center justify-start space-x-2">
                            <p className="text-blue-500">
                                {el?.role}
                            </p>
                            <Lock className="text-lg" weight="fill" />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-green-500 border-b-[1px] uppercase">
                            {el?.des}
                        </td>
                        <td className="text-sm text-black border-b-[1px]">
                            <button className="h-5 w-5 rounded-full border-[1px] flex items-center justify-center">
                                <DotsThree className="text-xl" />
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        ) : tableFor === "EmailTemplates" ? (
            <table className="w-full table-auto">
                <thead>
                    <tr>
                        {dataHeaders?.map((el, idx) => (
                        <th
                            key={idx}
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider border-b-[1px]"
                        >
                            {el}
                        </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                {dataTable?.map((el, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                            <div className="flex flex-col items-start justify-start space-y-2">
                                <h1 className="text-blue-500 text-lg font-normal">{el?.type?.title}</h1>
                                <p className="text-black text-sm font-normal">{el?.type?.des}</p>
                            </div>
                        </td>
                        <td className="text-black border-b-[1px]">
                            <button className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50">
                                <Pencil className="text-sm" />
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        ) : (
            <h1>What's table for?</h1>
        )}
    </div>
  );
}

export default TableReusable;
