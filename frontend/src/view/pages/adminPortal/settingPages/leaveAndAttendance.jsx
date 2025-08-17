import { useState } from 'react';
import GuideLeaveAndAttendance from '../../../component/leaveAndAttendance/guideLeaveAndAttendance';
import HeaderLeaveAndAttendance from '../../../component/leaveAndAttendance/headerLeaveAndAttendance';

function LeaveAndAttendance() {
    const [sectionActive, setSectionActive] = useState("");
    const handleConfiguration = (section) => {
        if(section === sectionActive) {
            setSectionActive("")
            return;
        }
        setSectionActive(section)
    }
    return (
        <div className={`w-full h-full flex-col flex items-center ${sectionActive ? "justify-start" : "justify-center"}`}>
            {!sectionActive ? (
                <GuideLeaveAndAttendance handleConfiguration={handleConfiguration} />
            ) : (
                <HeaderLeaveAndAttendance section={sectionActive} handleConfiguration={handleConfiguration} />
            )}
        </div>
    );
}

export default LeaveAndAttendance;