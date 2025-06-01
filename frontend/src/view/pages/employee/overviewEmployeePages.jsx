import { CalendarBlank, DeviceMobile, DotsThree, EnvelopeSimple, MapPin, TreeStructure, User } from "@phosphor-icons/react";
import ToggleAction from "../../component/toggle";
import { useState } from "react";

function OverviewEmployeePages() {
  const [isProfessionalTaxEnabled, setIsProfessionalTaxEnabled] = useState(true);
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start pt-12`}>
      <div className="w-full p-5 flex space-x-4">
        <div className="w-[40%] rounded-lg border-[1px] shadow-sm overflow-hidden">
          <div className="w-full py-10 flex flex-col items-center justify-center space-y-4">
            <div className="h-[100px] w-[100px] rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
              <p className="text-5xl">P</p>
            </div>
            <div className="w-full flex flex-col items-center justify-center space-y-1">
              <h1 className="text-lg">udiasdasdasdadasn</h1>
              <p>bamab</p>
            </div>
          </div>
          <div className="w-full p-5">
            <div className="flex flex-col px-4 space-y-2 border-y-[1px] py-4">
              <p className="font-light">Basic Information</p>
              <div className="flex items-center justify-start space-x-2">
                <EnvelopeSimple />
                <p className="font-normal">udin@mail.com</p>
              </div>
              <div className="flex items-center justify-start space-x-2">
                <DeviceMobile />
                <p className="font-normal">Others</p>
              </div>
              <div className="flex items-center justify-start space-x-2">
                <User />
                <p className="font-normal">198233123</p>
              </div>
              <div className="flex items-center justify-start space-x-2">
                <CalendarBlank />
                <p className="font-normal">30/11/1999 (Date of Joining)</p>
              </div>
              <div className="flex items-center justify-start space-x-2">
                <TreeStructure className="rotate-90" />
                <p className="font-normal">software developer</p>
              </div>
              <div className="flex items-center justify-start space-x-2">
                <MapPin />
                <p className="font-normal">Head Office</p>
              </div>
            </div>
            <div className="flex flex-col p-4 space-y-3">
              <div className="w-full flex items-center justify-between">
                <p>Professional Tax</p>
                <ToggleAction setAction={setIsProfessionalTaxEnabled} Action={isProfessionalTaxEnabled} />
              </div>
              <div className="w-full flex items-center justify-between">
                <p>Professional Tax</p>
                <p>Professional Tax</p>
              </div>
            </div>
          </div>
        </div>
        <div className="w-[40%] space-y-4">
          <div className="w-full p-5 rounded-lg border-[1px] shadow-sm overflow-hidden space-y-3">
            <h1 className="font-bold">Personal Information</h1>
            <table className="w-[60%] table-auto">
              <tbody>
                <tr className="">
                  <td className="py-1">First Name</td>
                  <td className="py-1">-</td>
                </tr>
                <tr className="">
                  <td className="py-1">Father's Name</td>
                  <td className="py-1">-</td>
                </tr>
                <tr className="">
                  <td className="py-1">PAN</td>
                  <td className="py-1">-</td>
                </tr>
                <tr className="">
                  <td className="py-1">Personal Email Address</td>
                  <td className="py-1">-</td>
                </tr>
                <tr className="">
                  <td className="py-1">Residential Address</td>
                  <td className="py-1">-</td>
                </tr>
                <tr className="">
                  <td className="py-1">Differently Abled Type</td>
                  <td className="py-1">None</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div className="w-full p-5 rounded-lg border-[1px] shadow-sm overflow-hidden space-y-3">
            <h1 className="font-bold">Payment Information</h1>
            <table className="w-[60%] table-auto">
              <tbody>
                <tr className="">
                  <td className="py-1">First Name</td>
                  <td className="py-1">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OverviewEmployeePages;