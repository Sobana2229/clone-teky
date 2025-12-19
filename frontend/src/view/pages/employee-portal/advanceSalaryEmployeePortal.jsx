import authStoreManagements from "../../../store/tdPayroll/auth";
import { checkPermission } from "../../../../helper/globalHelper";
import LoanListEmployeePortal from "../../component/loan/loanListEmployeePortal";

function AdvanceSalaryEmployeePortal({ employeeUuid = null }) {
    const { user } = authStoreManagements();

    return (
        <div
            className="w-full h-full flex-col flex items-start justify-start"
        >
            {checkPermission(user, "Loan Summary", "View") ? (
                <div className="h-full w-full bg-gray-td-100">
                    <LoanListEmployeePortal
                        isAdvance={true}
                        employeeUuid={employeeUuid}
                    />
                </div>
            ) : (
                <p>No data available</p>
            )}
        </div>
    );
}

export default AdvanceSalaryEmployeePortal;