import {
  Outlet,
  useLocation,
} from "react-router-dom";
import SubSideBar from "./component/subSideBar";

// this sublayout is for handling sub side bar  (e.g. admin reimbursement page)
const SubLayout = () => {
    const location = useLocation();

    return (
        <div className="flex w-full h-full">
            <SubSideBar currentPath={location.pathname} />
            <div className="flex-1 overflow-y-auto">
                <Outlet />
            </div>
        </div>
    );
};

export default SubLayout;