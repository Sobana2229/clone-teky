import { Eye, Pencil } from "@phosphor-icons/react";
import { templateRegularPayslipsList } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";
import { Link } from "react-router-dom";

function RegularPayslips() {
    return (
        <div className="w-full h-full flex flex-col items-start justify-start space-y-4">
            <HeaderReusable title="Regular Payslips" />
        
            <div className="w-[90%] grid grid-cols-4 gap-10 p-5">
                {templateRegularPayslipsList?.map((el, idx) => {
                    let tamplatesName = el.split(" ").join("_");
                    return (
                        <div key={idx} className="w-full h-full space-y-2">
                            <h1>{el}</h1>
                            <div className="w-full h-[300px] rounded-md shadow-md overflow-hidden relative group">
                                <img
                                    className="w-full h-full object-cover duration-300 ease-in-out transition-all group-hover:scale-110 group-hover:blur-sm"
                                    src={idx === 0 ?`../../../../../public/settingTamplates/` + `${tamplatesName}.png` : "https://images.unsplash.com/photo-1746059876602-c9eb82b99332?q=80&w=3387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"}
                                    alt="thumbnail"
                                />

                                <div className="absolute bottom-[-50px] group-hover:bottom-0 left-0 w-full h-12 flex items-center justify-center space-x-4 z-10 bg-black bg-opacity-70 transition-all duration-300 ease-in-out">
                                    <button className="p-2 rounded-md bg-white text-black font-medium"><Eye/></button>
                                    <Link to={"/tamplates/" + `${tamplatesName}-${idx}`} className="p-2 rounded-md bg-white text-black font-medium"><Pencil/></Link>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>        
        </div>
    );
}

export default RegularPayslips;
  