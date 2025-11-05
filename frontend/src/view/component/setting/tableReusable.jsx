import { CheckCircle, CheckFat, DoorOpen, DotsThree, DotsThreeOutlineVertical, Download, Eye, Lock, NotePencil, Pencil, PenIcon, Prohibit, Trash, TrashIcon, Triangle, WarningCircleIcon, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
const baseUrl = import.meta.env.VITE_BASEURL;
const token = localStorage.getItem("zoho_access_token");
import dayjs from "dayjs";
import { statusShowGlobal } from "../../../../data/dummy";
import ReuseableInput from "../reuseableInput";
import { useLocation } from "react-router-dom";

function TableReusable({ dataHeaders = [], dataTable = [], tableFor, handleEdit, handleDelete, handleChangeActiveStatus, handleView, resened, loading, role }) {    
    const [openMenu, setOpenMenu] = useState(null);
    const menuRef = useRef(null);
    const {pathname} = useLocation();
    const [approveAmount, setApproveAmount] = useState({});
    const [hoveredRow, setHoveredRow] = useState(null);
    const [hoveredColumn, setHoveredColumn] = useState(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
        if (menuRef.current && !menuRef.current.contains(event.target)) {
            setOpenMenu(null);
        }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleInputChange = (e, uuid) => {
        const { name, value } = e.target;
        setApproveAmount((prev) => ({
            ...prev,
            [uuid]: {
            ...prev[uuid],
            [name]: value,
            },
        }));
    };

    return (
        <div className="w-full overflow-x-auto overflow-y-auto h-[85%]">
            {tableFor === "Departments" ? (
                <table className="w-full table-auto">
                    <thead>
                        <tr>
                            {dataHeaders?.map((el, idx) => (
                            <th
                                key={idx}
                                scope="col"
                                className="px-6 py-5 bg-blue-td-50 text-left text-base font-medium text-blue-td-600 uppercase tracking-wider border-b-[1px]"
                            >
                                {el}
                            </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr key={el?.uuid} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-blue-td-500 border-b-[1px]">
                                {el?.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black border-b-[1px]">
                                {el?.departmentCode}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black border-b-[1px]">
                                {el?.totalEmployee}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black border-b-[1px]">
                                {/* {el?.description} */}
                                <div 
                                    key={idx}
                                    className="h-8 w-8 text-lg flex items-center justify-center rounded-md text-gray-td-600 duration-300 ease-in-out transition-all relative"
                                    onMouseEnter={() => setOpenMenu(idx)}
                                    onMouseLeave={() => setOpenMenu(null)}
                                >
                                    <Eye weight="fill" />
                                    {openMenu === idx && (
                                        <div className="absolute w-[300px] h-fit -top-4 right-[200%] bg-black text-white font-light p-2 rounded-md shadow-lg space-y-2">
                                            <h1 className="text-sm font-medium">Description</h1>
                                            <p className="text-xs w-full whitespace-normal">
                                                Designs, develops, and maintains software applications to solve business problems 
                                                and improve user experiences.
                                            </p>
                                            <div className="absolute w-3 h-3 rotate-45 bg-black top-5 -translate-y-1/2 -right-1"></div>
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px] flex items-center space-x-2">
                                <button
                                    className="h-8 w-8 text-lg flex items-center justify-center rounded-md bg-gray-td-100 text-gray-td-600 duration-300 ease-in-out transition-all hover:bg-blue-100 hover:text-blue-td-600"
                                    onClick={() =>{
                                        handleEdit(el?.uuid);
                                        setOpenMenu(null);
                                    }}
                                >
                                    <NotePencil weight="fill" />
                                </button>
                                <button
                                    className="h-8 w-8 text-lg flex items-center justify-center rounded-md bg-gray-td-100 text-gray-td-600 duration-300 ease-in-out transition-all hover:bg-red-100 hover:text-red-td-600"
                                    onClick={() => {
                                        handleDelete(el?.uuid);
                                        setOpenMenu(null);
                                    }}
                                >
                                    <Trash weight="fill" />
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
                                className="px-6 py-5 bg-blue-td-50 text-left text-base font-medium text-blue-td-600 uppercase tracking-wider border-b-[1px]"
                            >
                                {el}
                            </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-blue-td-500 border-b-[1px]">
                                {el?.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black border-b-[1px]">
                                {el?.totalEmployee}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black border-b-[1px] flex items-center space-x-2">
                                <button
                                    className="h-8 w-8 text-lg flex items-center justify-center rounded-md bg-gray-td-100 text-gray-td-600 duration-300 ease-in-out transition-all hover:bg-blue-100 hover:text-blue-td-600"
                                    onClick={() =>{
                                        handleEdit(el?.uuid);
                                        setOpenMenu(null);
                                    }}
                                >
                                    <NotePencil weight="fill" />
                                </button>
                                <button
                                    className="h-8 w-8 text-lg flex items-center justify-center rounded-md bg-gray-td-100 text-gray-td-600 duration-300 ease-in-out transition-all hover:bg-red-100 hover:text-red-td-600"
                                    onClick={() => {
                                        handleDelete(el?.uuid);
                                        setOpenMenu(null);
                                    }}
                                >
                                    <Trash weight="fill" />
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
                                    {el && (
                                        <Triangle weight="fill" className="text-[10px]" />
                                    )}
                                </div>
                            </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px] flex items-center justify-start space-x-4">
                                <div className="w-14 h-14 bg-blue-td-100 rounded-full flex items-center justify-center overflow-hidden">
                                    <h1 className="text-[40px] -mt-[10%]">{el?.email?.[0]}</h1>
                                </div>
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <h1 className="text-blue-500 text-lg font-normal">{el?.name}</h1>
                                    <p className="text-black text-sm font-normal">{el?.email}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px] capitalize">
                                {el?.Role?.name}
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-left text-sm ${el?.status == "active" ? "text-green-500" : "text-gray-400"} border-b-[1px] uppercase`}>
                                {el?.status}
                            </td>
                            {/* Actions */}
                            <td className="text-black flex items-center justify-end pe-10 py-[10%] border-b-[1px]">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                        onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                        className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid, true);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                {el?.status == "active" ? "Inactive" : "Active"}
                                            </button>
                                        </div>
                                    )}
                                </div>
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
                                    {el && (
                                        <Triangle weight="fill" className="text-[10px]" />
                                    )}
                                </div>
                            </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr key={el?.uuid} className="hover:bg-gray-50">
                            {/* Role Name */}
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px] capitalize">
                                <div className="flex items-center gap-2">
                                    <span className="text-blue-500">{el?.name}</span>
                                </div>
                            </td>
                            {/* Description */}
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-black border-b-[1px]">
                                <div className="flex items-center gap-2">
                                    <p>{el?.description}</p>
                                </div>
                            </td>
                            {/* Actions */}
                            <td className="text-black flex items-center justify-end pe-10 py-[5%] border-b-[1px]">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                        onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                        className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid, true);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                {el?.status == "active" ? "Inactive" : "Activate"}
                                            </button>
                                        </div>
                                    )}
                                </div>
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
            ) : tableFor === "holiday" ? (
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
                                    <p className="text-black text-sm font-normal">{el?.holidayName}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{dayjs(el?.startDate).format('DD/MM/YYYY')}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.description}</p>
                                </div>
                            </td>
                            <td className="text-black border-b-[1px]">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                    onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-32 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "Earnings" ? (
                <table className="w-full table-auto">
                    <thead>
                        <tr>
                            {dataHeaders?.map((el, idx) => (
                                <th
                                    key={idx}
                                    scope="col"
                                    className={`px-6 py-4 bg-blue-td-50 text-blue-td-500 ${el == "Consider for SPK" ? "text-center" : "text-left"} text-lg font-medium uppercase tracking-wider border-b-[1px]`}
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
                                    <p className="text-lg font-normal">{el?.earningName}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-lg text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black sm font-normal">{el?.earningName}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-lg text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black font-normal">{el?.payType && `${el?.payType};`} {el?.calculationType}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-lg text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-center justify-center space-y-2">
                                    {el?.considerSpk ? 
                                    (
                                        <CheckCircle size={20} className={`text-green-td-500`} />
                                    )
                                    : (
                                        <Prohibit size={20} className={`text-gray-td-500`} />
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-lg text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <div className={`flex items-center justify-center px-4 py-1 ${el?.isActive ? "bg-green-td-50" : "bg-gray-td-50"} rounded-full`}>
                                        <p className={`${el?.isActive ? "text-green-td-600" : "text-gray-td-600"} text-sm font-normal`}>{el?.isActive ? "Active" : "Inactive"}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="text-black border-b-[1px]">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                    onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                    className="h-6 w-6 rounded-full border-[2px] flex items-center justify-center border-gray-td-500"
                                    >
                                        <DotsThreeOutlineVertical size={16} className="text-gray-td-500" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-16 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-50 font-medium overflow-hidden">
                                            <button
                                                onClick={() => handleDelete(el?.uuid, "Earnings", "earning", "delete")}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-td-700 hover:bg-blue-50 hover:border-l-4 hover:border-blue-td-500 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid, "Earnings", "earning");
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-td-700 hover:bg-blue-50 hover:border-l-4 hover:border-blue-td-500 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleChangeActiveStatus(el?.uuid, "Earnings", "earning")
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-td-700 hover:bg-blue-50 hover:border-l-4 hover:border-blue-td-500 flex items-center gap-2"
                                            >
                                                Mark as {el?.isActive ? "Inactive" : "Active"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "Reimbursements" ? (
                <table className="w-full table-auto">
                    <thead>
                        <tr>
                            {dataHeaders?.map((el, idx) => (
                                <th
                                    key={idx}
                                    scope="col"
                                    className={`px-6 py-4 bg-blue-td-50 text-blue-td-500 ${el == "Consider for SPK" ? "text-center" : "text-left"} text-lg font-medium uppercase tracking-wider border-b-[1px]`}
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
                                <div className="flex items-center justify-start space-x-2">
                                    <p className="text-lg font-normal">{el?.nameInPayslip}</p>
                                    {el?.includeFlexibleBenefit && (
                                        <div className="bg-orange-50 text-orange-500 border-l-2 border-orange-500 flex items-center justify-center px-2">
                                            <p className="text-xs font-normal">FBP</p>
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-lg text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black font-normal">{el?.ReimbursementType?.name}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-lg text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black font-normal">{el?.amount} per month</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-lg text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <div className={`flex items-center justify-center px-4 py-1 ${el?.markAsActive ? "bg-green-td-50" : "bg-gray-td-50"} rounded-full`}>
                                        <p className={`${el?.markAsActive ? "text-green-td-600" : "text-gray-td-600"} text-sm font-normal`}>{el?.markAsActive ? "Active" : "Inactive"}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="text-black border-b-[1px]">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                    onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                    className="h-6 w-6 rounded-full border-[2px] flex items-center justify-center border-gray-td-500"
                                    >
                                        <DotsThreeOutlineVertical size={16} className="text-gray-td-500" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-16 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-50 font-medium overflow-hidden">
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid, "Reimbursements", "reimbursement");
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-td-700 hover:bg-blue-50 hover:border-l-4 hover:border-blue-td-500 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleChangeActiveStatus(el?.uuid, "Reimbursements", "reimbursement")
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-td-700 hover:bg-blue-50 hover:border-l-4 hover:border-blue-td-500 flex items-center gap-2"
                                            >
                                                Mark as {el?.isActive ? "Inactive" : "Active"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "loans" ? (
                <table className="w-full table-auto">
                    <thead>
                        <tr>
                            {dataHeaders?.map((el, idx) => (
                            <th
                                key={idx}
                                scope="col"
                                className="px-6 py-5 bg-blue-td-50 text-left text-base font-medium text-blue-td-600 uppercase tracking-wider border-b-[1px]"
                            >
                                {el}
                            </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr onClick={() => handleView(el?.uuid, "Loans", "loan")} key={idx} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-blue-td-500 border-b-[1px]">
                                {el?.Employee?.firstName} {el?.Employee?.middleName} {el?.Employee?.lastName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black border-b-[1px]">
                                {el?.loanNumber}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black border-b-[1px] capitalize">
                                {el?.LoanName?.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <div className={
                                        `py-0.5 px-3 capitalize rounded-full
                                        ${el?.loanAmount - el?.amountRepaid !== 0 ? "bg-blue-td-50 text-blue-td-500" :
                                            "bg-gray-200 text-gray-500"
                                        }`
                                    }>{el?.loanAmount - el?.amountRepaid === 0 ? "Close" : "Open"}</div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right pe-[4.5%] text-base text-black border-b-[1px]">
                                ${el?.amountRepaid}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right pe-[4.5%] text-base text-black border-b-[1px]">
                                ${el?.amountRepaid}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right pe-[5%] text-base text-black border-b-[1px]">
                                ${Math.abs(el?.loanAmount - el?.amountRepaid)}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "loanDetails" ? (
                <table className="w-full table-auto">
                    <thead>
                        <tr>
                            {dataHeaders?.map((el, idx) => (
                            <th
                                key={idx}
                                scope="col"
                                className="px-6 py-3 text-left text-base font-normal text-blue-td-500 uppercase tracking-wider border-b-[1px]"
                            >
                                {el}
                            </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr key={idx} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black flex items-center justify-center relative">
                                <div className={`flex-col h-9 w-9 rounded-full ${el?.status === "paid" ? "bg-blue-td-500" : "bg-white border border-black"} space-y-2 flex items-center justify-center z-20`}>
                                    {el?.status === "paid" ? (
                                    <CheckFat className="text-white text-lg" weight="fill" />
                                    ) : (
                                    <h1 className="text-xl">{idx + 1}</h1>
                                    )}
                                </div>

                                {idx !== dataTable?.length - 1 && (
                                    <div className="w-0.5 h-16 absolute -bottom-[70%] left-1/2 -translate-x-1/2 bg-blue-td-500 z-10"></div>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-base text-black">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p>{dayjs(el?.date).format("DD/MM/YYYY")}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 pe-[4%] whitespace-nowrap text-left text-base text-black">
                                <div className="flex flex-col items-end justify-center space-y-2">
                                    <p>
                                        {el?.status === "paid" 
                                            ? `$${el?.amountRepaid?.toLocaleString("en-US")}` 
                                            : `$${el?.expectedAmount?.toLocaleString("en-US")}`
                                        }
                                    </p>
                                </div>
                            </td>
                            <td className="px-6 py-4 pe-[4%] whitespace-nowrap text-left text-base text-black">
                                <div className="flex flex-col items-end justify-center space-y-2">
                                    <p>${
                                            idx == dataTable?.length - 1  ? `${el?.expectedAmount?.toLocaleString("en-US")}` : 
                                            el?.totalAmountRepaid?.toLocaleString("en-US")
                                        }
                                    </p>
                                </div>
                            </td>
                            <td className="px-6 pe-[4%] py-4 whitespace-nowrap text-right text-base text-red-td-400">
                                <div className="flex flex-col items-end justify-center space-y-2">
                                    <p>${el?.remainingAmount?.toLocaleString("en-US")}</p>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "shift" ? (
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
                        <tr key={el?.uuid} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex items-center justify-start space-x-2">
                                    <div
                                        className="h-5 w-5"
                                        style={{ backgroundColor: el?.color }}
                                    ></div>
                                    <p className="text-black text-sm font-normal">{el?.shiftName}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.fromTime} - {el?.toTime}</p>
                                </div>
                            </td>
                            <td className="text-black flex items-center justify-center border-b-[1px] py-2">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                        onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                        className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "attendance-break" ? (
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
                        <tr key={el?.uuid} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex items-center justify-start space-x-2">
                                    <div
                                        className="h-5 w-5"
                                        style={{ backgroundColor: el?.color }}
                                    ></div>
                                    <p className="text-black text-sm font-normal">{el?.name}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">
                                        {dayjs(el?.fromTime, "HH:mm:ss").format("HH:mm")} - {dayjs(el?.toTime, "HH:mm:ss").format("HH:mm")}
                                    </p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.type}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className={`${el?.isActive ? "text-green-500" : "text-red-500"} text-sm font-normal`}>{el?.isActive ? "Active" : "Inactive"}</p>
                                </div>
                            </td>
                            <td className="text-black flex items-center justify-center border-b-[1px] py-2">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                        onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                        className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleChangeActiveStatus(el?.uuid, "AttendanceBreak", "attendance-break")}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Mark as {el?.isActive ? "Inactive" : "Active"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "attendance" ? (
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
                        <tr key={el?.uuid} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.settingsName}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.applicableTo}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.workingHoursCalculation !== "every-valid-check" ? "First check-in and last check-out" : "Every valid check-in and check-out"}</p>
                                </div>
                            </td>
                            <td className="text-black flex items-center justify-center border-b-[1px] py-[20%]">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                        onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                        className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "leave-types" ? (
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
                                    <p className="text-black text-sm font-normal">{el?.leaveName}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.selectType}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.leaveAllocation !== "Select" && "Days"}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className={`${el?.isActive ? "text-green-500" : "text-red-500"} text-sm font-normal`}>{el?.isActive ? "Active" : "Inactive"}</p>
                                </div>
                            </td>
                            <td className="text-black border-b-[1px]">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                    onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-32 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleChangeActiveStatus(el?.uuid, "leave-types", "leave-types")}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Mark as {el?.isActive ? "Inactive" : "Active"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "leave-type-holiday" ? (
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
                                    <p className="text-black text-sm font-normal">{el?.name}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.date}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.organizationDetail?.Country?.name}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.applicableFor?.map((el, idx) => (
                                        <p className="text-black text-sm font-normal">{el?.shift?.shiftName}</p>
                                    ))}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.classification}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.description}</p>
                                </div>
                            </td>
                            <td className="text-black border-b-[1px]">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                    onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-32 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "senderEmailSetting" ? (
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
                        <tr key={el?.uuid} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm border-b">
                                <div className="flex items-center justify-start space-x-2">
                                    <p className="text-black text-sm font-normal">{el?.name}</p>
                                    {el?.isPrimary && (
                                        <div className="px-2 py-0.5 flex items-center justify-center bg-green-500">
                                            <p className="text-white text-xs font-medium">Primary</p>
                                        </div>
                                    )}
                                    
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.email}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm border-b">
                                <div className="flex items-center justify-start space-x-2">
                                    {!el?.isVerified && (
                                        <WarningCircleIcon className="text-orange-500" />
                                    )}
                                    <p
                                        className={`text-sm font-medium ${
                                            el?.isVerified ? "text-green-600" : "text-orange-500"
                                        }`}
                                    >
                                        {el?.isVerified ? "Verified" : "Unverified"}
                                    </p>
                                    {!el?.isVerified && (
                                        <button
                                            disabled={loading}
                                            onClick={() => {
                                                resened(el?.uuid);
                                            }}
                                            className="text-blue-500"
                                        >
                                            {loading ? "processing..." : "(Resend Invitation)"}
                                        </button>
                                    )}
                                </div>
                            </td>
                            <td className="text-black flex items-center justify-center border-b-[1px] py-2.5">
                                <div className="relative" ref={openMenu === el?.uuid ? menuRef : null}>
                                    <button 
                                        onClick={() => setOpenMenu(openMenu === el?.uuid ? null : el?.uuid)}
                                        className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <Pencil size={16} className="text-gray-600" />
                                    </button>

                                    {openMenu === el?.uuid && (
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                            <button
                                                onClick={() => handleDelete(el?.uuid)}
                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                            >
                                                Delete
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleEdit(el?.uuid);
                                                    setOpenMenu(null);
                                                }}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "payrollHistory" ? (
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
                        <tr onClick={() => handleView(el?.uuid, "Loans", "loan")} key={idx} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.paymentDate}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.type}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.detail}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.status && <div className={
                                        `py-0.5 px-3 rounded-sm capitalize
                                        ${el?.status == "paymentDue" ? "bg-orange-200 text-orange-500" :
                                            el?.status == "paid" ? "bg-green-200 text-green-500" :  
                                            "bg-gray-200 text-gray-500"
                                        }`
                                    }>{statusShowGlobal[el?.status]}</div>}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "employeeSummary" ? (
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
                    {dataTable?.listEmployees?.map((el, idx) => (
                        <tr onClick={() => handleView(el?.employeeUuid, el?.employeeName)} key={idx} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex items-center justify-start space-x-2">
                                    <p className="text-black text-sm font-normal">{el?.employeeName}</p>
                                    {el?.status && (
                                        <div className={`flex items-center justify-center px-2 ${el?.status?.status == "salary hold" ? "bg-red-td-500 text-white" : "bg-blue-td-500 text-white"} relative`}>
                                            <h1>{el?.status?.status}</h1>
                                            <div 
                                                key={idx}
                                                className="h-8 w-8 text-lg flex items-center justify-center rounded-md text-gray-td-600 duration-300 ease-in-out transition-all relative"
                                                onMouseEnter={() => setOpenMenu(idx)}
                                                onMouseLeave={() => setOpenMenu(null)}
                                            >
                                                <Eye weight="fill" className="text-white"/>
                                                {openMenu === idx && (
                                                    <div className="absolute w-[200px] h-fit -top-10 -left-[250%] bg-black text-white font-light p-2 rounded-md shadow-lg space-y-2">
                                                        <p className="text-xs w-full whitespace-normal">
                                                            {el?.status?.reason}
                                                        </p>
                                                        <div className="absolute w-3 h-3 rotate-45 bg-black top-4 left-1/2 -translate-x-1/2"></div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.paidDays?.toLocaleString("en-US")}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.status?.status != "skipped" && (
                                        <p className="text-black text-sm font-normal">${el?.monthlyCtc?.toLocaleString("en-US")}</p>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.status?.status != "skipped" && (
                                        <p className="text-black text-sm font-normal">${el?.earnings?.toLocaleString("en-US")}</p>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.status?.status != "skipped" && (
                                        <p className="text-black text-sm font-normal">${el?.reimbursements?.toLocaleString("en-US")}</p>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.status?.status != "skipped" && (
                                        <p className="text-black text-sm font-normal">${el?.grossPay?.toLocaleString("en-US")}</p>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.status?.status != "skipped" && (
                                        <p className="text-black text-sm font-normal">${el?.deductions?.toLocaleString("en-US")}</p>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.status?.status != "skipped" && (
                                        <p className="text-black text-sm font-normal">${el?.benefits?.toLocaleString("en-US")}</p>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    {el?.status?.status != "skipped" && (
                                        <p className="text-black text-sm font-normal">${el?.netPay?.toLocaleString("en-US")}</p>
                                    )}
                                </div>
                            </td>
                            <td className="text-black flex items-center justify-center border-b-[1px] py-2.5">
                                {dataTable?.checkPayrun?.status == 'draft' && (
                                        <div className="relative" ref={openMenu === el?.employeeUuid ? menuRef : null}>
                                            {el?.status?.status == "skipped" ? (
                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEdit(el?.employeeUuid, "delete", el?.employeeName);
                                                        setOpenMenu(null);
                                                    }}
                                                    className="w-full h-full flex items-center justify-center py-2.5"
                                                >
                                                    add to payroll
                                                </button>
                                            ) : (
                                                <>
                                                    <button 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setOpenMenu(openMenu === el?.employeeUuid ? null : el?.employeeUuid);
                                                        }}
                                                        className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                                    >
                                                        <Pencil size={16} className="text-gray-600" />
                                                    </button>

                                                    {openMenu === el?.employeeUuid && (
                                                        <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                                            {/* <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDelete(el?.employeeUuid);
                                                                }}
                                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                                            >
                                                                Delete
                                                            </button> */}

                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEdit(el?.employeeUuid, el?.status?.status == "salary hold" ? "delete" : "Withhold Salary", el?.employeeName);
                                                                    setOpenMenu(null);
                                                                }}
                                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                            >
                                                                {el?.status?.status == "salary hold" ? "Revert Salary Withhold" : "Withhold Salary"}
                                                            </button>

                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEdit(el?.employeeUuid, "Skip Payroll", el?.employeeName);
                                                                    setOpenMenu(null);
                                                                }}
                                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                            >
                                                                Skip from this payroll
                                                            </button>

                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEdit(el?.employeeUuid, "salaryDetail");
                                                                    setOpenMenu(null);
                                                                }}
                                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                            >
                                                                Revise Salary
                                                            </button>

                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEdit(el?.employeeUuid, 'initiateExit');
                                                                    setOpenMenu(null);
                                                                }}
                                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                            >
                                                                Initiate Exit Process
                                                            </button>

                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEdit(el?.employeeUuid, "employeeDetail");
                                                                    setOpenMenu(null);
                                                                }}
                                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                            >
                                                                View Employee Details
                                                            </button>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "reimbursementEmployeePortal" ? (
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
                        <tr key={idx} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.claimNumber}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.claimDate?.toLocaleString("en-US")}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">${el?.totalAmount?.toLocaleString("en-US")}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">
                                        ${el?.status === "approve" ? el?.approvedAmount?.toLocaleString("en-US") : 0}
                                    </p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.status}</p>
                                </div>
                            </td>
                            <td className="text-black flex items-center justify-center border-b-[1px] py-2.5 space-x-2">
                                {el?.status !== "approve" && (
                                    el?.status == 'recalled' ? (
                                        <>
                                            <button 
                                                onClick={() => handleEdit(el?.uuid)}
                                                className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                            >
                                                <Pencil size={16} className="text-gray-600" />
                                            </button>

                                            <button 
                                                className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                                onClick={() => handleDelete(el?.uuid)}
                                            >
                                                <TrashIcon size={16} className="text-gray-600" />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button 
                                                onClick={() => handleEdit(el?.uuid, 'status')}
                                                className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                            >
                                                <DoorOpen size={16} className="text-gray-600" />
                                            </button>
                                        </>
                                    )
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "reimbursementEmployeeApproval" ? (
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
                        <tr key={idx} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.claimNumber}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.claimDate?.toLocaleString("en-US")}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.status}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">${el?.totalAmount}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">${el?.approvedAmount}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm border-b-[1px]">
                                {(el?.status != "approve" && el?.status != "reject") && (
                                    <ReuseableInput
                                        id={`approveAmount-${el.uuid}`}
                                        name="approveAmount"
                                        placeholder="Approve Amount..."
                                        value={approveAmount[el.uuid]?.approveAmount || ""}
                                        onChange={(e) => handleInputChange(e, el.uuid)}
                                        type="number"
                                    />
                                )}
                            </td>
                            <td className="text-black flex items-center justify-center border-b-[1px] py-2.5 space-x-2">
                                {(el?.status != "approve" && el?.status != "reject") ? (
                                    <>
                                        <button
                                            onClick={() => handleEdit(el.uuid, "approve", approveAmount[el.uuid]?.approveAmount || "")}
                                            className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                        >
                                            <CheckFat  size={16} className="text-gray-600" />
                                        </button>
                                        <button
                                            onClick={() => handleEdit(el.uuid, "reject")}
                                            className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                        >
                                            <X  size={16} className="text-gray-600" />
                                        </button>
                                    </>
                                ) : (
                                    <div className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500">
                                        <button
                                            onClick={() => handleEdit(el.uuid, "edit")}
                                            className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                        >
                                            <PenIcon size={16} className="text-gray-600" />
                                        </button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "employeePortalRegulation" ? (
                <table className="w-full table-auto">
                    <thead>
                        <tr>
                            {dataHeaders?.map((el, idx) =>
                                // idx !== dataHeaders?.length - 1 && (
                                    <th
                                        key={idx}
                                        scope="col"
                                        className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider border-b-[1px]"
                                    >
                                        {el}
                                    </th>
                                // )
                            )}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr key={idx} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.dateFrom}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.dateTo}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.reason}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.status}</p>
                                </div>
                            </td>

                            {!pathname?.includes("employee-portal") ? (
                                <td className={`text-black flex items-center justify-center ${(el?.status !== "pending" || el?.status !== "draft") && "border-b-[1px]"} py-2.5 space-x-2`}>
                                    <>
                                        {(el?.status === "pending" || el?.status === "draft") ? (
                                            <>
                                                <button
                                                    onClick={() => handleEdit(el.uuid, "approved")}
                                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                                >
                                                    <CheckFat  size={16} className="text-gray-600" />
                                                </button>
                                                <button
                                                    onClick={() => handleEdit(el.uuid, "rejected")}
                                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                                >
                                                    <X  size={16} className="text-gray-600" />
                                                </button>
                                            </>
                                        ) : (
                                            <div className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500">
                                                <button
                                                    onClick={() => handleEdit(el.uuid, "edit")}
                                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                                >
                                                    <PenIcon size={16} className="text-gray-600" />
                                                </button>
                                            </div>
                                        )}
                                    </>
                                </td>
                            ) : (
                                <td className="px-6 py-4 whitespace-nowrap text-left border-b-[1px]">
                                    {(el?.status === "pending" || el?.status === "draft") && (
                                        <button
                                            onClick={() => handleEdit(el.uuid, "canceled")}
                                            className="rounded-full border-[1px] px-3 py-1 flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "employeePortalLeave" ? (
                <table className="w-full table-auto">
                    <thead>
                        <tr>
                            {dataHeaders?.map((el, idx) =>
                                // idx !== dataHeaders?.length - 1 && (
                                    <th
                                        key={idx}
                                        scope="col"
                                        className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider border-b-[1px]"
                                    >
                                        {el}
                                    </th>
                                // )
                            )}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr key={idx} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.LeaveType?.leaveName}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.dateFrom}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.dateTo}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.dayCount}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.reason}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.status}</p>
                                </div>
                            </td>

                            {!pathname?.includes("employee-portal") ? (
                                <td className={`text-black flex items-center justify-center ${(el?.status !== "pending" || el?.status !== "draft") && "border-b-[1px]"} py-2.5 space-x-2`}>
                                    <>
                                        {(el?.status === "pending" || el?.status === "draft") ? (
                                            <>
                                                <button
                                                    onClick={() => handleEdit(el.uuid, "approved")}
                                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                                >
                                                    <CheckFat  size={16} className="text-gray-600" />
                                                </button>
                                                <button
                                                    onClick={() => handleEdit(el.uuid, "rejected")}
                                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                                >
                                                    <X  size={16} className="text-gray-600" />
                                                </button>
                                            </>
                                        ) : (
                                            <div className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500">
                                                <button
                                                    onClick={() => handleEdit(el.uuid, "edit")}
                                                    className="h-8 w-8 rounded-full border-[1px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                                >
                                                    <PenIcon size={16} className="text-gray-600" />
                                                </button>
                                            </div>
                                        )}
                                    </>
                                </td>
                            ) : (
                                <td className="px-6 py-4 whitespace-nowrap text-left border-b-[1px]">
                                    {(el?.status === "pending" || el?.status === "draft") && (
                                        <button
                                            onClick={() => handleEdit(el.uuid, "canceled")}
                                            className="rounded-full border-[1px] px-3 py-1 flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : tableFor === "payslipEmployeePortal" ? (
                <table className="w-full table-auto">
                    <thead>
                        <tr>
                            {dataHeaders?.map((el, idx) =>
                               <th
                                    key={idx}
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider border-b-[1px]"
                                >
                                    {el}
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                    {dataTable?.map((el, idx) => (
                        <tr 
                            key={idx} 
                            className="hover:bg-gray-50 cursor-pointer"
                            onMouseEnter={() => setHoveredRow(idx)}
                            onMouseLeave={() => {
                                setHoveredRow(null);
                                setHoveredColumn(null);
                            }}
                        >
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.month}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.grossPay}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.reimbursements}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.deductions}</p>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]">
                                <div className="flex flex-col items-start justify-start space-y-2">
                                    <p className="text-black text-sm font-normal">{el?.grossPay - el?.reimbursements}</p>
                                </div>
                            </td>
                            <td 
                                className="px-6 py-4 whitespace-nowrap text-left text-sm text-blue-500 border-b-[1px]"
                                onMouseEnter={() => setHoveredColumn('payslip')}
                                onMouseLeave={() => setHoveredColumn(null)}
                            >
                                {el.hasPayslip ? (
                                    <button 
                                        onClick={() => handleEdit(el, "payslip")}
                                        className="text-blue-600 hover:text-blue-800 flex items-center space-x-1 transition-all duration-200"
                                    >
                                        <Eye size={16} />
                                        <span>View</span>
                                    </button>
                                ) : (
                                    <span className="text-gray-400">-</span>
                                )}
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
