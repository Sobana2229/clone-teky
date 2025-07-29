require('dotenv').config({path: ['../.env']})
const { generateSignatureHcp } = require('../helper/generateSignatureHcp');
const { formatToOrgDate } = require('../helper/globalHalper');
const { Token } = require('../src/database/models');
const axios = require("axios");
const dayjs = require('dayjs');
const cron = require('node-cron');
const { BASE_URL_ZOHO_URL } = process.env;

const formatAttendanceData = (records, startDate, endDate) => {
    const mapped = records
        .map((record) => {
        const id = record.personInfo.personCode;
        const dateObj = new Date(record.date);
        const date = [
            String(dateObj.getDate()).padStart(2, "0"),
            String(dateObj.getMonth() + 1).padStart(2, "0"),
            dateObj.getFullYear(),
        ].join("/");

        const checkInRaw = record.attendanceBaseInfo.beginTime;
        const checkOutRaw = record.attendanceBaseInfo.endTime;
        if (!checkInRaw || !checkOutRaw) {
            return null;
        }
        console.log('id', record.personInfo.personCode, 'checkInRaw', checkInRaw, 'checkOutRaw', checkOutRaw);

        const formatTime = (iso) => {
            const date = new Date(iso);
            return date.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Brunei', // Brunei Darussalam Time (BNT) = UTC+08:00
            });
        };
        return {
            id,
            date,
            checkIn: formatTime(checkInRaw),
            checkOut: formatTime(checkOutRaw),
        };
        })
        .filter((e) => e !== null);

    const seen = new Set();
    const employee = [];
    for (const entry of mapped) {
        if (!seen.has(entry.id)) {
        seen.add(entry.id);
        employee.push(entry);
        }
    }

    const parseDate = (dateStr) => {
        if (dateStr.includes('T')) {
        const cleanDate = dateStr.split('T')[0];
        return new Date(cleanDate + 'T00:00:00');
        } else {
        return new Date(dateStr);
        }
    };

    const formattedStart = parseDate(startDate).toLocaleDateString("en-GB");
    const formattedEnd = parseDate(endDate).toLocaleDateString("en-GB");
    return {
        employee,
        periodType: "daily",
        startDate: formattedStart,
        endDate: formattedEnd,
    };
};

const getAccessTokenFromRefreshToken = async ()  => {
    const token = await Token.findOne({
        order: [["createdAt", "DESC"]],
    });
    const { ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_URL } = process.env;

    if (!token?.refresh_token) {
        throw new Error("Missing refresh token in database.");
    }

    const refreshRes = await axios.post(`${ZOHO_URL}/oauth/v2/token`, null, {
    params: {
            grant_type: "refresh_token",
            client_id: ZOHO_CLIENT_ID,
            client_secret: ZOHO_CLIENT_SECRET,
            refresh_token: token.refresh_token,
        },
    });

    return refreshRes.data.access_token;
}

const fetchEmployeesByIdWithAttandance = async (body, authorization) => {
    const { employee, periodType, startDate, endDate } = body;  
    let accessToken;
    if (authorization) {
        const parts = authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
    }
    if (!accessToken) {
        console.log("Missing access token in Authorization header.");
        return;
    }
    if (!Array.isArray(employee) || employee.length === 0) {
        console.log("Please provide at least one employee record.");
        return;
    }
    const invalidRecords = employee.filter(emp => !emp.id || !emp.date || !emp.checkIn);
    if (invalidRecords.length > 0) {
        console.log("All employee records must have id, date, and checkIn fields.");
        return;
    }
    try {
        const result = [];
        console.log(`📊 Processing ${employee.length} employee records`);
        console.log(`📅 Period: ${periodType || 'multi-date'} (${startDate || 'various'} - ${endDate || 'dates'})`);

        for (const item of employee) {
            const dataFormatting = { employee: {}, attandance: {} };
            console.log(`👤 Processing ${item.id} for date ${item.date}`);

            try {
                // 1) Fetch data employee
                const { data: dataRes } = await axios.get(
                    `${BASE_URL_ZOHO_URL}/api/forms/employee/getRecords`,
                    {
                        headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
                        params: { searchColumn: "EMPLOYEEID", searchValue: item.id },
                    }
                );
                const objy = dataRes?.response?.result?.[0];
                const key = Object.keys(objy)[0];
                
                if (!objy[key] || objy[key].length === 0) {
                    console.warn(`⚠️ Employee data not found for ID: ${item.id}`);
                    dataFormatting.employee = {
                        errorcode: "EMPLOYEE_NOT_FOUND",
                        message: `Data Not Found for employee ID: ${item.id}`,
                    };
                } else if (objy[key][0]?.errorcode === 7042) {
                    console.warn(`🚫 Skipping ID ${item.id} due to invalid search value (errorcode 7042)`);
                    continue; 
                }
                else {
                    dataFormatting.employee = objy[key][0];
                }

                // 2) Create attendance
                const rawDate = item.date;
                const checkInDateTime = `${rawDate} ${item.checkIn}:00`;
                const checkOutDateTime = `${rawDate} ${item.checkOut}:00`;
                try {
                    console.log({
                        dateFormat: "dd/MM/yyyy HH:mm:ss",
                        checkIn: checkInDateTime,
                        checkOut: checkOutDateTime,
                        empId: item.id,
                    });

                    const {data: attandance} = await axios.post(
                    `${BASE_URL_ZOHO_URL}/people/api/attendance`,
                        {},
                        {
                            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
                            params: {
                                dateFormat: "dd/MM/yyyy HH:mm:ss",
                                checkIn: checkInDateTime,
                                checkOut: checkOutDateTime,
                                empId: item.id,
                            },
                        }
                    );
                    console.log(attandance[0]);

                    if(attandance[0]?.error == "differentTimeZone"){
                        console.log("Resend for differentTimeZone: ", attandance[0]?.prevEntryTimeZone);
                        console.log({
                            dateFormat: "dd/MM/yyyy HH:mm:ss",
                            checkIn: checkInDateTime,
                            checkOut: checkOutDateTime,
                            empId: item.id,
                            timeZone: attandance[0]?.prevEntryTimeZone
                        });

                        const {data: attandanceResend} = await axios.post(
                            `${BASE_URL_ZOHO_URL}/people/api/attendance`,
                            {},
                            {
                                headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
                                params: {
                                    dateFormat: "dd/MM/yyyy HH:mm:ss",
                                    checkIn: checkInDateTime,
                                    checkOut: checkOutDateTime,
                                    empId: item.id,
                                    timeZone: attandance[0]?.prevEntryTimeZone
                                },
                            }
                        );
                        console.log(attandanceResend);
                    }
                    console.log(`✅ Attendance added for ${item.id} on ${item.date}`);
                } catch (addError) {
                    console.warn(`⚠️ Failed to add attendance for ${item.id} on ${item.date}:`, addError.message);
                }

                // 3) Fetch attendance report
                const [day, month, year] = item.date.split("/");
                const dateKey = `${year}-${month}-${day}`;
                const formattedDate = formatToOrgDate(item.date);
                const { data: attandaceRes } = await axios.get(
                    `${BASE_URL_ZOHO_URL}/people/api/attendance/getUserReport`,
                    {
                        headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
                        params: {
                            sdate: formattedDate,
                            edate: formattedDate,
                            empId: item.id,
                        },
                    }
                );
                dataFormatting.attandance = attandaceRes[dateKey] || {};

            } catch (error) {
                // HENTIKAN looping jika 401 Unauthorized
                if (error.response?.status === 401) {
                    console.log(error?.response);
                    return;
                }
                // Untuk error lain, simpan di response dan lanjutkan loop
                console.warn(`⚠️ Error processing ${item.id} on ${item.date}:`, error.message);
                dataFormatting.attandance = {
                    errorcode: "FETCH_ATTENDANCE_ERROR",
                    message: error.message,
                };
            }

            result.push(dataFormatting);
        }
        console.log(result);
        return;
    } catch (error) {
        console.error('❌ General error in fetchEmployeesByIdWithAttandance:', error);
        console.log(error?.response);
        return;
    }
}

const updateEmployeeSeatingLocation = async (body, authorization) => {
    const { employee, periodType, startDate, endDate } = body;
    let accessToken;
    if (authorization) {
        const parts = authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
    }

    if (!accessToken) {
        console.log("Missing access token in Authorization header.");
    }
    if (!Array.isArray(employee) || employee.length === 0) {
        console.log("Please provide at least one employee record.");
        return;
    }
    const invalidRecords = employee.filter(emp => !emp.checkPoint);
    if (invalidRecords.length > 0) {
        console.log("All employee records must have id, date, and checkIn fields.");
        return;
    }
    try {
        const result = [];
        console.log(`📊 Processing ${employee.length} employee records`);
        console.log(`📅 Period: ${periodType || 'multi-date'} (${startDate || 'various'} - ${endDate || 'dates'})`);

        for (const item of employee) {
            const dataFormatting = { result: {} };
            console.log(`👤 Processing ${item.id} for date ${item.date}`);

            try {
                // 1) Fetch data employee
                const { data: dataRes } = await axios.get(
                    `${BASE_URL_ZOHO_URL}/people/api/forms/P_EmployeeView/records`,
                    {
                        headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
                        params: { searchColumn: "EMPLOYEEID", searchValue: item.id },
                    }
                );
                
                if (!dataRes || dataRes.length === 0) {
                    console.warn(`⚠️ Employee data not found for ID: ${item.id}`);
                    continue;
                } else if (dataRes[0]?.errorcode === 7042) {
                    console.warn(`🚫 Skipping ID ${item.id} due to invalid search value (errorcode 7042)`);
                    continue; 
                }
                const formData = new URLSearchParams();
                formData.append('recordId', dataRes[0]?.recordId);
                formData.append('inputData', JSON.stringify({ Work_location: item?.checkPoint }));
                console.log("formData: ", formData.toString());

                try {
                    const {data: responseUpdate} = await axios.post(
                    `${BASE_URL_ZOHO_URL}/api/forms/json/employee/updateRecord`,
                        formData,
                        {
                            headers: { 
                                Authorization: `Zoho-oauthtoken ${accessToken}`,
                                'Content-Type': 'application/x-www-form-urlencoded'
                            }
                        }
                    );
                    console.log(responseUpdate); // Seharusnya: { status: 0, message: "Data updated successfully" }
                    const checkingSuccess = responseUpdate?.response?.message.includes("updated successfully");
                    console.log("checkingSuccess: ", checkingSuccess);
                    
                    if(checkingSuccess){
                        dataFormatting.result = {
                            "First Name": dataRes[0]["First Name"],
                            "Employee ID": dataRes[0]["Employee ID"],
                            pkId: responseUpdate?.response?.result?.pkId,
                            message: responseUpdate?.response?.result?.message,
                        }
                    }
                } catch (addError) {
                    console.warn(`⚠️ Error: `, addError?.response?.data?.response);
                }
            } catch (error) {
                // HENTIKAN looping jika 401 Unauthorized
            if (error.response?.status === 401) {
                console.log(error?.response);
                return;
            }
            // Untuk error lain, simpan di response dan lanjutkan loop
            console.warn(`⚠️ Error processing ${item.id} on ${item.date}:`, error.message);
                dataFormatting.attandance = {
                    errorcode: "FETCH_ATTENDANCE_ERROR",
                    message: error.message,
                };
            }
            result.push(dataFormatting);
        }
        console.log(result);
        return;
    } catch (error) {
        console.error('❌ General error in fetchEmployeesByIdWithAttandance:', error);
        console.log(error?.response);
        return;
    }
}

const zohoPeopleSeatLocations = async (formdata, startTime, endTime) => {
    try {
        const personData = [];
        if(formdata?.length > 0){
            for (const employee of formdata) {
                const timestamp = Date.now().toString();
                const appKey = process.env.OPEN_API_HCP_KEY;
                const baseUrlHcp = process.env.OPEN_API_HCP_URL;
                const pathUrl = "/artemis/api/resource/v1/person/personId/personInfo";
                const signature = generateSignatureHcp(pathUrl);

                const headersHcp = {
                    'X-Ca-Key': appKey,
                    'X-Ca-Timestamp': timestamp,
                    'X-Ca-Signature': signature,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                };

                const body = {
                    personId: employee,
                    appendInfo: [
                        6
                    ]
                };
                console.log("🔸 Request to body:", body);

                const detailEmployee = await axios.post(`${baseUrlHcp}${pathUrl}`, body, { headers: headersHcp });
                const employeeData = detailEmployee?.data?.data || null;                
                if(employeeData){
                    personData.push({personFullName: employeeData?.personName, employeeId: employeeData?.personCode});
                }
                continue;
            }
        }
        // region check HCP
        const doorList = [];
        try {
            const timestamp = Date.now().toString();
            const appKey = process.env.OPEN_API_HCP_KEY;
            const baseUrlHcp = process.env.OPEN_API_HCP_URL;
            const pathUrl = "/artemis/api/resource/v1/regions";

            console.log('🔹 Base URL:', baseUrlHcp);
            console.log('🔹 Path URL:', pathUrl);
            console.log('🔹 Timestamp:', timestamp);
            console.log('🔹 App Key:', appKey);

            const signature = generateSignatureHcp(pathUrl);
            console.log('🔹 Signature:', signature);

            const headersHcp = {
                'X-Ca-Key': appKey,
                'X-Ca-Timestamp': timestamp,
                'X-Ca-Signature': signature,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            };

            const formattingBody = {
                pageNo: 1,
                pageSize: 100
            };

            const response = await axios.post(`${baseUrlHcp}${pathUrl}`, formattingBody, { headers: headersHcp });

            console.log("✅ SUCCESS:", response?.data);
            const regionList = response?.data?.data?.list;
            for (const region of regionList) {
                const timestamp = Date.now().toString();
                const pathUrl = "/artemis/api/resource/v1/acsDoor/region/acsDoorList";
                const signature = generateSignatureHcp(pathUrl);

                const headersHcp = {
                    'X-Ca-Key': appKey,
                    'X-Ca-Timestamp': timestamp,
                    'X-Ca-Signature': signature,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                };

                const body = {
                    pageNo: 1,
                    pageSize: 100,
                    regionIndexCode: region?.indexCode
                };

                console.log("🔸 Request to region:", region?.indexCode);

                const doorResponse = await axios.post(`${baseUrlHcp}${pathUrl}`, body, { headers: headersHcp });

                const doorListInRegion = doorResponse?.data?.data?.list || [];
                for (const door of doorListInRegion) {
                    doorList.push(door?.doorIndexCode);
                }
            }
            console.log("🚪 All Door Index Codes:", doorList);
        } catch (error) {
            console.error('❗Error:', error);
        }
        console.log(personData);
        console.log(doorList);
        const formatingZohoSeatLocations = [];
        try {
            for (const element of personData) {
                const timestamp = Date.now().toString();
                const appKey = process.env.OPEN_API_HCP_KEY;
                const baseUrlHcp = process.env.OPEN_API_HCP_URL;
                const pathUrl = "/artemis/api/acs/v1/door/events";
                const signature = generateSignatureHcp(pathUrl);

                const headersHcp = {
                    'X-Ca-Key': appKey,
                    'X-Ca-Timestamp': timestamp,
                    'X-Ca-Signature': signature,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                };

                const body = {
                    startTime,
                    endTime,
                    personName: element.personFullName,
                    doorIndexCodes: doorList,
                    pageNo: 1,
                    pageSize: 100,
                    sortField: "SwipeTime",
                    orderType: 1
                };

                console.log("🔸 Request body:", body);

                const response = await axios.post(`${baseUrlHcp}${pathUrl}`, body, { headers: headersHcp });
                const employeeEvent = response?.data?.data?.list || [];
                console.log(employeeEvent);

                if (employeeEvent.length > 0) {
                    formatingZohoSeatLocations.push({
                    id: element.employeeId,
                    date: dayjs(employeeEvent[0]?.eventTime).format('DD/MM/YYYY'),
                    checkPoint: `${employeeEvent[0]?.doorName} - ${employeeEvent[0]?.readerName}`
                    });
                }
            }
            console.log("✅ Final result:", formatingZohoSeatLocations);
            return formatingZohoSeatLocations;
        } catch (error) {
            console.error('❗Error:', error?.response?.data || error.message);
        }
    } catch (error) {
        console.error('❗Error:', error);
    }
}

const zohoPeopleCreateEmployeeAttandanceAndSeatingLocations = async () => {
    try {
        const timestamp = Date.now().toString();
        const appKey = process.env.OPEN_API_HCP_KEY;
        const baseUrlHcp = process.env.OPEN_API_HCP_URL;
        const pathUrl = "/artemis/api/attendance/v1/report";

        console.log('🔹 Base URL:', baseUrlHcp);
        console.log('🔹 Path URL:', pathUrl);
        console.log('🔹 Timestamp:', timestamp);
        console.log('🔹 App Key:', appKey);

        const signature = generateSignatureHcp(pathUrl);
        console.log('🔹 Signature:', signature);

        // Headers TANPA X-Ca-Signature-Headers (sesuai dengan code asli)
        const headersHcp = {
            'X-Ca-Key': appKey,
            'X-Ca-Timestamp': timestamp,
            'X-Ca-Signature': signature,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        console.log('🔹 Headers HCP:\n', JSON.stringify(headersHcp, null, 2));

        const now = dayjs().subtract(1, 'day'); // kemarin
        const beginTime = now.format('YYYY-MM-DD') + 'T00:00:00 08:00';
        const endTime = now.format('YYYY-MM-DD') + 'T23:59:59 08:00';
        const startTimeUtc = now.format('YYYY-MM-DD') + 'T00:00:00+08:00';
        const endTimeUtc = now.format('YYYY-MM-DD') + 'T23:59:59+08:00';
        const formattingBody = {
            attendanceReportRequest: {
                pageNo: 1,
                pageSize: 100,
                queryInfo: {
                beginTime,
                endTime,
                sortInfo: {
                    sortField: 1,
                    sortType: 1,
                },
                },
            },
        };
        console.log("formattingBody: ", formattingBody);
        
        // PERBAIKAN: gunakan 'headers' bukan 'headersHcp' dalam axios config
        const response = await axios.post(`${baseUrlHcp}${pathUrl}`, formattingBody, { 
            headers: headersHcp  // FIXED: 'headers' bukan 'headersHcp'
        });
        
        console.log("✅ SUCCESS:", response?.data);
        const records = response?.data?.data?.record;
        // console.log(JSON.stringify(records, null, 2));
        let setLocationBody = [];
        records.forEach(element => {
            setLocationBody.push(element?.personInfo?.personID)
        });
        const result = formatAttendanceData(records, beginTime, endTime);
        const seatLocation = await zohoPeopleSeatLocations(setLocationBody, startTimeUtc, endTimeUtc);
        const bodyUpdateZohoSeatLocation = {
            employee: seatLocation,
            periodType: result?.periodType,
            startDate:  result?.startDate,
            endDate: result?.endDate
        }
        console.log(JSON.stringify(result, null, 2));
        console.log(JSON.stringify(bodyUpdateZohoSeatLocation, null, 2));
        
        // update seat Location
        try {
            const access_token = await getAccessTokenFromRefreshToken();
            const authorize = `Zoho-oauthtoken ${access_token}`
            try {
                await updateEmployeeSeatingLocation(bodyUpdateZohoSeatLocation, authorize)
                console.log("✅ SUCCESS UPDATE SEATING LOCATIONS ON ZOHO PEOPLE");
            } catch (error) {
                console.error('❗Error create attandance:', error);    
            }
        } catch (error) {
            console.error('❗Error fetch access token:', error);
        }
        // create attanadnce
        try {
            const access_token = await getAccessTokenFromRefreshToken();
            const authorize = `Zoho-oauthtoken ${access_token}`
            try {
                await fetchEmployeesByIdWithAttandance(result, authorize)
                console.log("✅ SUCCESS UPDATE ATTANDANCE ON ZOHO PEOPLE");
            } catch (error) {
                console.error('❗Error create attandance:', error);    
            }
        } catch (error) {
            console.error('❗Error fetch access token:', error);
        }

        console.log("COMPLATE UPDATE ATTANDANCE AND SEATING LOCATIONS ON ZOHO PEOPLE");
    } catch (error) {
        console.error('❗Error:', error);
    }
}

// scheduler
let isRunning = false;
cron.schedule('0 5 * * *', async () => { // 05:00
// cron.schedule('*/10 * * * * *', async () => { // 10 sec
    const now = dayjs();
    const formatted = now.format('DD/MM/YYYY [jam] HH:mm:ss');
    console.log('processing BFI on', formatted);
    if (isRunning) {
        console.log('⚠️ BFI still processing... skip execute.');
        return;
    }

    isRunning = true;
    try {
        await zohoPeopleCreateEmployeeAttandanceAndSeatingLocations();
    } finally {
        isRunning = false;
        const now = dayjs();
        const formatted = now.format('DD/MM/YYYY [jam] HH:mm:ss');
        console.log('COMPLATE: processing BFI on', formatted);
    }
});