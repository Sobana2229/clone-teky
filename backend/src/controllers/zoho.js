require("dotenv").config();
const axios = require("axios");
const { Token, ImageLogoOrganization } = require('../database/models');
const { parseTimeToMinutes, formatMinutes, convertTimeStringToDays, compareNetTotalDays, getIdFromUrl, formatToOrgDate, formatToISOWithOffset } = require("../../helper/globalHalper");
const { generateSignatureHcp } = require("../../helper/generateSignatureHcp");
const { BASE_URL_ZOHO_URL } = process.env;
const sharp = require("sharp");
const dayjs = require('dayjs');
const customParseFormat = require('dayjs/plugin/customParseFormat');
dayjs.extend(customParseFormat);

class ControllerZoho {
    static async auth(req, res, next) {
        try {
            const { ZOHO_CLIENT_ID, ZOHO_REDIRECT_URI, ZOHO_URL } = process.env;
            const scope = [
              "ZOHOPEOPLE.forms.ALL",  // Scope untuk forms
              "ZOHOPEOPLE.leave.ALL",  // Scope untuk leaves
              "ZOHOPEOPLE.attendance.ALL",  // Scope untuk attendance
              "ZOHOPEOPLE.timetracker.ALL",  // Scope untuk attendance
              "ZOHOPEOPLE.organization.READ", // Scope untuk organization
              "ZOHOPEOPLE.payroll.READ" // Scope untuk payperiod
            ].join(",");
            
            const url = `${ZOHO_URL}/oauth/v2/auth`
                + `?scope=${encodeURIComponent(scope)}`
                + `&client_id=${ZOHO_CLIENT_ID}`
                + `&response_type=code`
                + `&access_type=offline`
                + `&prompt=consent`
                + `&redirect_uri=${encodeURIComponent(ZOHO_REDIRECT_URI)}`;
            
            res.redirect(url);
        } catch (error) {
          next(error)
        }
    }

    static async zohoPeopleCallback(req, res, next) {
        const { code } = req.query;
        const { ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REDIRECT_URI, ZOHO_URL } = process.env;
      
        try {
          const tokenRes = await axios.post(`${ZOHO_URL}/oauth/v2/token`, null, {
            params: {
              grant_type: "authorization_code",
              client_id: ZOHO_CLIENT_ID,
              client_secret: ZOHO_CLIENT_SECRET,
              redirect_uri: ZOHO_REDIRECT_URI,
              code,
            },
          });

          const { access_token, refresh_token } = tokenRes.data;
          await Token.destroy({ where: {} });
          await Token.create({refresh_token})
          res.json({ access_token });
        } catch (error) {
          next(error)
        }
    }

    static async zohoPeopleWebhookCreateEmployee(req, res, next) {
      const body = req.body;
      console.log('Body:', body);

      const formattingBody = {
        personCode: body?.employeeID, // this one not require. but you custom userID
        personGivenName: body?.firstName,
        personFamilyName: body?.lastName,
        email: body?.email,
        orgIndexCode: "1",
      }
      console.log('formattingBody:', formattingBody);

      try {
        const timestamp = Date.now().toString();
        const appKey = process.env.OPEN_API_HCP_KEY;
        const baseUrlHcp = process.env.OPEN_API_HCP_URL;
        const pathUrl = "/artemis/api/resource/v1/person/single/add";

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
        
        // PERBAIKAN: gunakan 'headers' bukan 'headersHcp' dalam axios config
        const response = await axios.post(`${baseUrlHcp}${pathUrl}`, formattingBody, { 
          headers: headersHcp  // FIXED: 'headers' bukan 'headersHcp'
        });
        
        console.log("✅ SUCCESS:", response.data);
        return res.status(200).json({ success: true, data: response.data });
        
      } catch (error) {
        console.error('❗Error in zohoPeopleWebhook:', error);
        
        if (error.response) {
          console.error("❌ API Error Response:", error.response.data);
          console.error("❌ API Error Status:", error.response.status);
        }
        
        return res.status(500).json({ 
          success: false, 
          error: error.message,
          details: error.response?.data || null
        });
      }
    }

    static async zohoPeopleWebhookDeleteEmployee(req, res, next) {
      const body = req.body;
      console.log('Body:', body);

      const cleanID = body?.employeeID.replace(/_deleted$/, '');
      console.log(cleanID); // Output: TestWbHoks1

      const formattingBody = {
        personCode: cleanID,
      }
      console.log('formattingBody:', formattingBody);

      try {
        const timestamp = Date.now().toString();
        const appKey = process.env.OPEN_API_HCP_KEY;
        const baseUrlHcp = process.env.OPEN_API_HCP_URL;
        const pathUrl = "/artemis/api/resource/v1/person/personCode/personInfo";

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
        
        // PERBAIKAN: gunakan 'headers' bukan 'headersHcp' dalam axios config
        const response = await axios.post(`${baseUrlHcp}${pathUrl}`, formattingBody, { 
          headers: headersHcp  // FIXED: 'headers' bukan 'headersHcp'
        });
        console.log("✅ SUCCESS:", response.data);

        const personId = response?.data?.data?.personId
        console.log("personId:", personId);
        if(!personId){
          const err = new Error("personId is required");
          err.response = {
            status: 400,
            data: null
          };
          throw err;
        }
        try {
          const pathUrlDelete = "/artemis/api/resource/v1/person/single/delete";
          const signatureDelete = generateSignatureHcp(pathUrlDelete);
          console.log('🔹 Signature:', signatureDelete);

          const formattingBodyDelete = {
            personId: personId,
          }
          console.log('formattingBodyDelete:', formattingBodyDelete);
          
          const headersHcpDelete = {
            'X-Ca-Key': appKey,
            'X-Ca-Timestamp': timestamp,
            'X-Ca-Signature': signatureDelete,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          };
          console.log('🔹 Headers HCP:\n', JSON.stringify(headersHcpDelete, null, 2));

          const response = await axios.post(`${baseUrlHcp}${pathUrlDelete}`, formattingBodyDelete, { 
            headers: headersHcpDelete  // FIXED: 'headers' bukan 'headersHcp'
          });
          console.log("✅ SUCCESS:", response.data);
          return res.status(200).json({ success: true, data: response.data });
        } catch (error) {
          console.error('❗Error in zohoPeopleWebhook:', error);
        
          if (error.response) {
            console.error("❌ API Error Response:", error.response.data);
            console.error("❌ API Error Status:", error.response.status);
          }
          
          return res.status(500).json({ 
            success: false, 
            error: error.message,
            details: error.response?.data || null
          });
        }
      } catch (error) {
        console.error('❗Error in zohoPeopleWebhook:', error);
        
        if (error.response) {
          console.error("❌ API Error Response:", error.response.data);
          console.error("❌ API Error Status:", error.response.status);
        }
        
        return res.status(500).json({ 
          success: false, 
          error: error.message,
          details: error.response?.data || null
        });
      }
    }

    static async zohoPeopleWebhookUpdateEmployee(req, res, next) {
      const body = req.body;
      console.log('Body:', body);
      try {
        let orgId = "1"
        if(body?.department){
          const formattingBody = {
            orgName: body?.department,
            pageNo: 1,
            pageSize: 10
          };
          console.log('formattingBody:', formattingBody);
          const timestamp = Date.now().toString();
          const appKey = process.env.OPEN_API_HCP_KEY;
          const baseUrlHcp = process.env.OPEN_API_HCP_URL;
          const pathUrl = "/artemis/api/resource/v1/org/advance/orgList";
  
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
          
          // PERBAIKAN: gunakan 'headers' bukan 'headersHcp' dalam axios config
          const {data: orgData} = await axios.post(`${baseUrlHcp}${pathUrl}`, formattingBody, { 
            headers: headersHcp  // FIXED: 'headers' bukan 'headersHcp'
          });
          console.log("✅ SUCCESS:", orgData?.data?.list);
          const matchedOrg = orgData?.data?.list?.find(
            (item) => item.orgName === body?.department
          );
          orgId = matchedOrg ? matchedOrg.orgIndexCode : undefined;

          if(!orgId){
            try {
              const formattingBodyAddNewOrganization = {
                orgName: body?.department,
                parentIndexCode: "1"
              }
              console.log("formattingBodyAddNewOrganization: ", formattingBodyAddNewOrganization);
              
              const pathUrlAddNewOrganization = "/artemis/api/resource/v1/org/single/add";
              const signatureAddNewOrganization = generateSignatureHcp(pathUrlAddNewOrganization);
              console.log('🔹 Signature:', signatureAddNewOrganization);

              const headersHcpAddNewOrganization = {
                'X-Ca-Key': appKey,
                'X-Ca-Timestamp': timestamp,
                'X-Ca-Signature': signatureAddNewOrganization,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              };
              console.log('🔹 Headers HCP:\n', JSON.stringify(headersHcpAddNewOrganization, null, 2));
              const response = await axios.post(`${baseUrlHcp}${pathUrlAddNewOrganization}`, formattingBodyAddNewOrganization, { 
                headers: headersHcpAddNewOrganization  // FIXED: 'headers' bukan 'headersHcp'
              });
              console.log("✅ SUCCESS:", response.data);
              orgId = response.data?.data?.orgIndexCode
            } catch (error) {
              console.error('❗Error in zohoPeopleWebhook:', error);
        
              if (error.response) {
                console.error("❌ API Error Response:", error.response.data);
                console.error("❌ API Error Status:", error.response.status);
              }
              
              return res.status(500).json({ 
                success: false, 
                error: error.message,
                details: error.response?.data || null
              });
            }
          }
        }
        console.log("organizations Id:", orgId);
        
        try {
           const formattingBodyuserId = {
            personCode: body?.employeeID,
          }
          console.log('formattingBodyuserId:', formattingBodyuserId);
          const timestamp = Date.now().toString();
          const appKey = process.env.OPEN_API_HCP_KEY;
          const baseUrlHcp = process.env.OPEN_API_HCP_URL;
          const pathUrlUserId = "/artemis/api/resource/v1/person/personCode/personInfo";

          console.log('🔹 Base URL:', baseUrlHcp);
          console.log('🔹 Path URL:', pathUrlUserId);
          console.log('🔹 Timestamp:', timestamp);
          console.log('🔹 App Key:', appKey);

          const signatureUserId = generateSignatureHcp(pathUrlUserId);
          console.log('🔹 Signature:', signatureUserId);

          // Headers TANPA X-Ca-Signature-Headers (sesuai dengan code asli)
          const headersHcpUserId = {
            'X-Ca-Key': appKey,
            'X-Ca-Timestamp': timestamp,
            'X-Ca-Signature': signatureUserId,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          };
          console.log('🔹 Headers HCP:\n', JSON.stringify(headersHcpUserId, null, 2));
          
          // PERBAIKAN: gunakan 'headers' bukan 'headersHcpUserId' dalam axios config
          const response = await axios.post(`${baseUrlHcp}${pathUrlUserId}`, formattingBodyuserId, { 
            headers: headersHcpUserId  // FIXED: 'headers' bukan 'headersHcpUserId'
          });
          console.log("✅ SUCCESS:", response.data);

          const personId = response?.data?.data?.personId
          console.log("personId:", personId);
          if(!personId){
            const err = new Error("personId is required");
            err.response = {
              status: 400,
              data: null
            };
            throw err;
          }
          try {
            const formattingBodyUpdate = {
              personId: personId,
              personCode: body?.employeeID,
              personFamilyName: body?.lastName,
              personGivenName: body?.firstName,
            };

            if (orgId) {
              formattingBodyUpdate.orgIndexCode = orgId;
            }

            // Tambahkan hanya jika ada datanya
            let gender = 0;
            if (body?.gender) {
              const lowerGender = body.gender.toLowerCase();
              if (lowerGender === 'male') {
                gender = 1;
              } else if (lowerGender === 'female') {
                gender = 2;
              }
            }
            formattingBodyUpdate.gender = gender;

            if (body?.aboutMe) {
              formattingBodyUpdate.remark = body.aboutMe;
            }

            if (body?.phoneNumber) {
              formattingBodyUpdate.phoneNo = body.phoneNumber;
            }

            if (body?.email) {
              formattingBodyUpdate.email = body.email;
            }

            const isValidString = (str) => str && typeof str === 'string' && str.trim().length > 0;
            if (isValidString(body?.beginTime)) {
              formattingBodyUpdate.beginTime = formatToISOWithOffset(body?.beginTime);
            }

            if (isValidString(body?.endTime)) {
              formattingBodyUpdate.endTime = formatToISOWithOffset(body?.endTime);
            }
            console.log('formattingBodyUpdate:', formattingBodyUpdate);

            const pathUrlUpdate = "/artemis/api/resource/v1/person/single/update";
            const signatureUpdate = generateSignatureHcp(pathUrlUpdate);
            console.log('🔹 Signature:', signatureUpdate);

            const headersHcpUpdate = {
              'X-Ca-Key': appKey,
              'X-Ca-Timestamp': timestamp,
              'X-Ca-Signature': signatureUpdate,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            };
            console.log('🔹 Headers HCP:\n', JSON.stringify(headersHcpUpdate, null, 2));

            const response = await axios.post(`${baseUrlHcp}${pathUrlUpdate}`, formattingBodyUpdate, { 
              headers: headersHcpUpdate  // FIXED: 'headers' bukan 'headersHcp'
            });
            console.log("✅ SUCCESS:", response.data);

            try {
              const formattingBodyUpdateCustomInformation = {
                personId: personId,
                list: [
                    {
                        id: "1",
                        customFiledName: "Designation",
                        customFieldType: 2,
                        customFieldValue: body?.designation
                    }
                ]
              }
              console.log("formattingBodyUpdateCustomInformation: ", formattingBodyUpdateCustomInformation);
              
              const pathUrlUpdateCustomInformation = "/artemis/api/resource/v1/person/personId/customFieldsUpdate";
              const signatureUpdateCustomInformation = generateSignatureHcp(pathUrlUpdateCustomInformation);
              console.log('🔹 Signature:', signatureUpdateCustomInformation);

              const headersHcpUpdateCustomInformation = {
                'X-Ca-Key': appKey,
                'X-Ca-Timestamp': timestamp,
                'X-Ca-Signature': signatureUpdateCustomInformation,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              };
              console.log('🔹 Headers HCP:\n', JSON.stringify(headersHcpUpdateCustomInformation, null, 2));
              const response = await axios.post(`${baseUrlHcp}${pathUrlUpdateCustomInformation}`, formattingBodyUpdateCustomInformation, { 
                headers: headersHcpUpdateCustomInformation  // FIXED: 'headers' bukan 'headersHcp'
              });
              console.log("✅ SUCCESS:", response.data);            
              try {
                const accessToken = await ControllerZoho.getAccessTokenFromRefreshToken()
                const params = {
                  sIndex: 0,
                  rec_limit: 1,
                  ...(body?.employeeID
                    ? {
                        searchColumn: "EMPLOYEEID",
                        searchValue: body?.employeeID,
                      }
                    : {})
                };
                const {data: dataRes} = await axios.get(
                  `${BASE_URL_ZOHO_URL}/people/api/forms/P_EmployeeView/records`,
                  { 
                    headers: { Authorization: `Zoho-oauthtoken ${accessToken}`},
                    params: params
                  }
                );
                const {data: photoRes} = await axios.get(dataRes[0]?.Photo, {
                  responseType: "arraybuffer",
                  headers: {
                    Authorization: `Zoho-oauthtoken ${accessToken}`
                  }
                });
                const resizedBuffer = await sharp(photoRes)
                  .resize({ width: 300 })   // Ubah sesuai kebutuhan (width/height)
                  .jpeg({ quality: 80 })    // Bisa juga set kualitas agar lebih kecil
                  .toBuffer();
                console.log("📉 Resized photo. New size:", resizedBuffer.length);

                const base64Image = resizedBuffer.toString("base64");
                console.log("🔁 Converted to base64. Length:", base64Image.length);

                const formattingBodyImg = {
                  personId: personId,
                  faceData: base64Image,
                }
                console.log('formattingBodyImg:', formattingBodyImg);
                const timestampImg = Date.now().toString();
                const appKeyImg = process.env.OPEN_API_HCP_KEY;
                const baseUrlHcpImg = process.env.OPEN_API_HCP_URL;
                const pathUrlImg = "/artemis/api/resource/v1/person/face/update";

                console.log('🔹 Base URL:', baseUrlHcpImg);
                console.log('🔹 Path URL:', pathUrlImg);
                console.log('🔹 Timestamp:', timestampImg);
                console.log('🔹 App Key:', appKeyImg);

                const signatureImg = generateSignatureHcp(pathUrlImg);
                console.log('🔹 Signature:', signatureImg);

                // Headers TANPA X-Ca-Signature-Headers (sesuai dengan code asli)
                const headersHcpImg = {
                  'X-Ca-Key': appKeyImg,
                  'X-Ca-Timestamp': timestampImg,
                  'X-Ca-Signature': signatureImg,
                  'Content-Type': 'application/json',
                  'Accept': 'application/json'
                };
                console.log('🔹 Headers HCP:\n', JSON.stringify(headersHcpImg, null, 2));
                
                // PERBAIKAN: gunakan 'headers' bukan 'headersHcpImg' dalam axios config
                const {data: responseImg} = await axios.post(`${baseUrlHcpImg}${pathUrlImg}`, formattingBodyImg, { 
                  headers: headersHcpImg  // FIXED: 'headers' bukan 'headersHcpImg'
                });
                console.log("✅ SUCCESS:", {responseImg});
                return res.status(200).json({ success: true, data: {responseImg} });
              } catch (error) {
                console.error('❗Error in zohoPeopleWebhook:', error);
                if (error.response) {
                  console.error("❌ API Error Response:", error.response.data);
                  console.error("❌ API Error Status:", error.response.status);
                }
                
                return res.status(500).json({ 
                  success: false, 
                  error: error.message,
                  details: error.response?.data || null
                });
              }
            } catch (error) {
              console.error('❗Error in zohoPeopleWebhook:', error);
        
              if (error.response) {
                console.error("❌ API Error Response:", error.response.data);
                console.error("❌ API Error Status:", error.response.status);
              }
              
              return res.status(500).json({ 
                success: false, 
                error: error.message,
                details: error.response?.data || null
              });
            }
          } catch (error) {
            console.error('❗Error in zohoPeopleWebhook:', error);
        
            if (error.response) {
              console.error("❌ API Error Response:", error.response.data);
              console.error("❌ API Error Status:", error.response.status);
            }
            
            return res.status(500).json({ 
              success: false, 
              error: error.message,
              details: error.response?.data || null
            });
          }
        } catch (error) {
          console.error('❗Error in zohoPeopleWebhook:', error);
        
          if (error.response) {
            console.error("❌ API Error Response:", error.response.data);
            console.error("❌ API Error Status:", error.response.status);
          }
          
          return res.status(500).json({ 
            success: false, 
            error: error.message,
            details: error.response?.data || null
          });
        }
      } catch (error) {
        console.error('❗Error in zohoPeopleWebhook:', error);
        
        if (error.response) {
          console.error("❌ API Error Response:", error.response.data);
          console.error("❌ API Error Status:", error.response.status);
        }
        
        return res.status(500).json({ 
          success: false, 
          error: error.message,
          details: error.response?.data || null
        });
      }
    }

    static async fetchEmployees(req, res, next) {
      const { search } = req.body
        let accessToken;
        if (req.headers.authorization) {
          const parts = req.headers.authorization.split(" ");
          accessToken = parts.length > 1 ? parts[1] : parts[0];
        }
        if (!accessToken) {
          return res.status(400).send("Missing access token in Authorization header.");
        }
        
        const params = {
          sIndex: 0,
          rec_limit: 100,
          // sortColumn: "First Name",
          // sortOrder: "asc",
          ...(search
            ? {
                searchColumn: "EMPLOYEEMAILALIAS",
                searchValue: search,
              }
            : {})
        };
      
        try {
          const dataRes = await axios.get(
            `${BASE_URL_ZOHO_URL}/people/api/forms/P_EmployeeView/records`,
            { 
              headers: { Authorization: `Zoho-oauthtoken ${accessToken}`},
              params: params
            }
          );
          
          const data = dataRes.data.map((item) => ({
            ...item,
            photo: getIdFromUrl(item.Photo_downloadUrl) || "",
          }));
          res.json(data);
        } catch (error) {
          error.name = "ZohoError";
          next(error)
        }
    }

    static async fetchEmployeesByIdWithAttandance(req, res, next) {
      const { employee, periodType, startDate, endDate } = req.body;  
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }

      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }
      if (!Array.isArray(employee) || employee.length === 0) {
        return res.status(400).send("Please provide at least one employee record.");
      }
      const invalidRecords = employee.filter(emp => !emp.id || !emp.date || !emp.checkIn);
      if (invalidRecords.length > 0) {
        return res.status(400).send("All employee records must have id, date, and checkIn fields.");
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
                let newCheckInDateTime;
                let newCheckOutDateTime;
                const format = "DD/MM/YYYY HH:mm:ss";
                if(attandance[0]?.prevEntryTimeZone == "Asia/Kuching"){
                  newCheckInDateTime = dayjs(checkInDateTime, format)
                    .add(1, 'hour')
                    .format(format);

                  newCheckOutDateTime = dayjs(checkOutDateTime, format)
                    .add(1, 'hour')
                    .format(format);
                }else{
                  newCheckInDateTime = checkInDateTime;
                  newCheckOutDateTime = checkOutDateTime;
                }
                console.log({
                  dateFormat: "dd/MM/yyyy HH:mm:ss",
                  checkIn: newCheckInDateTime,
                  checkOut: newCheckOutDateTime,
                  empId: item.id,
                });

                const {data: attandanceResend} = await axios.post(
                  `${BASE_URL_ZOHO_URL}/people/api/attendance`,
                  {},
                  {
                    headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
                    params: {
                      dateFormat: "dd/MM/yyyy HH:mm:ss",
                      checkIn: newCheckInDateTime,
                      checkOut: newCheckOutDateTime,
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
              error.name = "ZohoError";
              return next(error);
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

        return res.json(result);

      } catch (error) {
        console.error('❌ General error in fetchEmployeesByIdWithAttandance:', error);
        error.name = "ZohoError";
        return next(error);
      }
    }

    static async updateEmployeeSeatingLocation(req, res, next) {
      const { employee, periodType, startDate, endDate } = req.body;
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }

      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }
      if (!Array.isArray(employee) || employee.length === 0) {
        return res.status(400).send("Please provide at least one employee record.");
      }
      const invalidRecords = employee.filter(emp => !emp.checkPoint);
      if (invalidRecords.length > 0) {
        return res.status(400).send("All employee records must have id, date, and checkPoint fields.");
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
            
            // get list labelname
            // try {
            //   const {data: responseUpdate} = await axios.get(
            //     `${BASE_URL_ZOHO_URL}/people/api/forms/employee/components`,
            //     {
            //       headers: { 
            //         Authorization: `Zoho-oauthtoken ${accessToken}`,
            //       }
            //     }
            //   );
            //   console.log(responseUpdate?.response?.result);
            // } catch (addError) {
            //   console.warn(`⚠️ Error: `, addError?.response?.data?.response);
            // }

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
              error.name = "ZohoError";
              return next(error);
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
        return res.json(result);
      } catch (error) {
        console.error('❌ General error in fetchEmployeesByIdWithAttandance:', error);
        error.name = "ZohoError";
        return next(error);
      }
    }

    static async fetchEmployeesFields(req, res, next) {
        let accessToken;
        if (req.headers.authorization) {
          const parts = req.headers.authorization.split(" ");
          accessToken = parts.length > 1 ? parts[1] : parts[0];
        }
        if (!accessToken) {
          return res.status(400).send("Missing access token in Authorization header.");
        }
      
        try {
          const dataRes = await axios.get(
            `${BASE_URL_ZOHO_URL}/people/api/forms/P_Employee/components`,
            { 
              headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
            }
          );
          res.json(dataRes.data);
        } catch (error) {
          error.name = "ZohoError";
          next(error)
        }
    }

    static async getAccessTokenFromRefreshToken() {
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

    static async refreshToken(req, res, next) {
      try {
          const access_token = await ControllerZoho.getAccessTokenFromRefreshToken();
          res.json({ access_token });
      } catch (error) {
          error.name = "refreshTokenZohoError";
          next(error);
      }
    }

    static async fetchZohoLeaves(req, res, next) {
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }
      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }
      const { startDate, endDate } = req.query; 
      try {
        const { data } = await axios.get(
          `${BASE_URL_ZOHO_URL}/api/v2/leavetracker/leaves/records`, // all data
          // `${BASE_URL_ZOHO_URL}/people/api/forms/leave/getDataByID`, // by id
          { 
            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
            // all data params
            params: {
              from: startDate,
              to: endDate,
            }
            // by id params
            // params: {
            //   recordId: "878976000000283482"
            // }
          }
        );

        const rawData = data.records;
        if (!rawData || Object.keys(rawData).length === 0) {
          res.json([]);
        }

        let response = {
          employee: {
            name: "",
            employeeId: "",
            employeePhoto: "",
          },
          casualLeave: { paid: 0, unpaid: 0 },
          earnedLeave: { paid: 0, unpaid: 0 },
          leavesWithoutPay: { paid: 0, unpaid: 0 },
          paternityLeave: { paid: 0, unpaid: 0 },
          sabbaticalLeave: { paid: 0, unpaid: 0 },
          sickLeave: { paid: 0, unpaid: 0 }
        };

        const leaveTypeMap = {
          "Casual Leave": "casualLeave",
          "Earned Leave": "earnedLeave",
          "Leaves Without Pay": "leavesWithoutPay",
          "Paternity Leave": "paternityLeave",
          "Sabbatical Leave": "sabbaticalLeave",
          "Sick Leave": "sickLeave"
        };

        for (const key in rawData) {
          const record = rawData[key];
          if (record.ApprovalStatus === "Cancelled") continue;
          const mappedLeaveType = leaveTypeMap[record.Leavetype];
          const type = record.Type.toLowerCase();
          if (mappedLeaveType && response.hasOwnProperty(mappedLeaveType)) {
            const daysObj = record.Days;
            for (const day in daysObj) {
              const leaveCount = parseFloat(daysObj[day].LeaveCount);
              response[mappedLeaveType][type] += leaveCount;
            }
          }
          response.employee.name = record.Employee.trim();
          response.employee.employeeId = record.EmployeeId.trim();
          response.employee.employeePhoto = record.EmployeePhoto.trim();
        }
        res.json([response]);
      } catch (error) {
        // console.log(error?.response?.data);
        error.name = "ZohoError";
        next(error)
      }
    }

    static async fetchZohoAttandance(req, res, next) {
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }
      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }
      const { startDate, endDate, search } = req.body;      
      const params = {
        sdate: startDate,
        edate: endDate,
        ...(search && { empId: search }),
      };

      try {
        const {data: rawResponse} = await axios.get(
          // `${BASE_URL_ZOHO_URL}/people/api/attendance/getAttendanceEntries`, // spesific date
          // `${BASE_URL_ZOHO_URL}/api/attendance/fetchLatestAttEntries`, // newest data
          `${BASE_URL_ZOHO_URL}/people/api/attendance/getUserReport`, // all report data
          { 
            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
            // getUserReport params
            params,
          }
        );
        const response = rawResponse?.result ? rawResponse : { result: [{attendanceDetails: rawResponse}] };
        if(!rawResponse?.result){
          const params = {
            ...(search
              ? {
                  searchColumn: "EMPLOYEEID",
                  searchValue: search,
                }
              : {})
          };
          const {data: dataRes} = await axios.get(
            `${BASE_URL_ZOHO_URL}/people/api/forms/P_EmployeeView/records`,
            { 
              headers: { Authorization: `Zoho-oauthtoken ${accessToken}`},
              params: params
            }
          );

          const employeeDetails = {
            "mail id": dataRes[0]["Email address"] || "",
            "first name": dataRes[0]["First Name"] || "",
            "last name": dataRes[0]["Last Name"] || "",
            "id": dataRes[0]["Employee ID"] || "",
            erecno: dataRes[0]["erecno"] || "",
          };
          response.result = response.result.map(entry => ({
            attendanceDetails: entry?.attendanceDetails || {},
            employeeDetails
          }));
        }

        let defaultWorkHour = [];
        response?.result.forEach((el, idx) => {
          const data = el.attendanceDetails;
          const foundEntry = Object.values(data).find((entry) => {
            const status = entry.Status;
            return status === 'Present' || status === "Weekend";
          });
          if (foundEntry) {
            const working = parseTimeToMinutes(foundEntry.WorkingHours);
            const deviation = foundEntry.DeviationTime ? parseTimeToMinutes(foundEntry.DeviationTime) : 0;
            defaultWorkHour.push(working + deviation);
          } else {
            defaultWorkHour.push(null);
          }
        });

        let formatingDatahour = [];
        response?.result.map((el, idx) => {
          const data = el.attendanceDetails;
          let totalWorkedMinutes = 0;
          let expectedPayableMinutes = 7 * (defaultWorkHour[idx] / 60) * 60;

          let payableWorkedMinutes = 0;
          let paidOffMinutes = 0;

          let expectedWorkingMinutes = 6 * (defaultWorkHour[idx] / 60) * 60;
          let workedPresentMinutes = 0;
          let onDutyMinutes = 0;
          let leaveMinutes = 0;
          let holidayMinutes = 0;
          let weekendMinutes = 0;
          let unpaidLeaveMinutes = 0;
          let deviationMinutes = 0;
          let overtimeWeekendMinutes = 0;
          let overtimeHolidayMinutes = 0;
          let overtimeOtherMinutes = 0;
          let paidOffLeaves = 0;
          let present = 0;
          let absent = 0;

          Object.values(data).forEach((entry) => {
            const status = entry.Status;
            const totalHours = parseTimeToMinutes(entry.TotalHours);
            const workingHours = parseTimeToMinutes(entry.WorkingHours);
            const deviationTime = parseTimeToMinutes(entry.DeviationTime);
            const overtime = parseTimeToMinutes(entry.OverTime);

            totalWorkedMinutes += totalHours;

            if (status.includes("Present")) {
              workedPresentMinutes += workingHours;
              payableWorkedMinutes += workingHours;
            }

            if (
                status != 'Casual Leave' &&
                status != 'Earned Leave' &&
                status != 'Leave Without Pay' &&
                status != 'Paternity Leave' &&
                status != 'Sabbatical Leave' &&
                status != 'Sick Leave' &&
                status.includes('Leave')
              ) {
              leaveMinutes += totalHours < defaultWorkHour[idx] ? defaultWorkHour[idx] / 2 : defaultWorkHour[idx];
              paidOffMinutes += totalHours < defaultWorkHour[idx] ? defaultWorkHour[idx] / 2 : defaultWorkHour[idx];
            }

            if (status == 'Weekend') {
              weekendMinutes += workingHours;
              paidOffMinutes += workingHours;
            }

            deviationMinutes += deviationTime;

            if (
              status == 'Casual Leave' ||
              status == 'Earned Leave' ||
              status == 'Leave Without Pay' ||
              status == 'Paternity Leave' ||
              status == 'Sabbatical Leave' ||
              status == 'Sick Leave'
            ) {
              paidOffLeaves += 1;
              paidOffMinutes += workingHours;
              leaveMinutes += workingHours;
            }

            if (
              status == 'Present' ||
              status !== 'Absent' &&
              status !== 'Weekend' &&
              status !== 'Leave' &&
              status !== 'Earned Leave' &&
              status !== 'Casual Leave' &&
              status !== 'Leave Without Pay' &&
              status !== 'Paternity Leave' &&
              status !== 'Sabbatical Leave' &&
              status !== 'Sick Leave'
            ) {
              if(workingHours < defaultWorkHour[idx]){
                present += 0.5;
              }else{
                present += 1;
              }
            }

            if (
              status == 'Absent'
            ) {
              absent += 1;
            }

            if (overtime > 0 && status !== 'Weekend' && status !== 'Holiday') {
              overtimeOtherMinutes += overtime;
            }
          });

          const unpaidTotal = deviationMinutes;
          const paidOffTotal = leaveMinutes + holidayMinutes + weekendMinutes;
          const workedTotal = workedPresentMinutes + onDutyMinutes;
          const payableTotal = payableWorkedMinutes + paidOffMinutes;
          const overtimeTotal = overtimeWeekendMinutes + overtimeHolidayMinutes + overtimeOtherMinutes;
          const netTotalOvertime = compareNetTotalDays(formatMinutes(overtimeTotal), formatMinutes(deviationMinutes));

          const hoursData = {
            user: {
              email: el?.employeeDetails["mail id"],
              firstName: el?.employeeDetails["first name"],
              lastName: el?.employeeDetails["last name"],
              id: el?.employeeDetails["id"],
              erecno: el?.employeeDetails["erecno"],
            },
            paidOffLeaves,
            present,
            absent,
            totalWorkedHours: formatMinutes(totalWorkedMinutes),
            expectedPayableHours: formatMinutes(expectedPayableMinutes),
            payableHours: {
              workedHours: formatMinutes(payableWorkedMinutes),
              paidOff: formatMinutes(paidOffMinutes),
              total: formatMinutes(payableTotal)
            },
            expectedWorkingHours: formatMinutes(expectedWorkingMinutes),
            workedHours: {
              present: formatMinutes(workedPresentMinutes),
              onDuty: formatMinutes(onDutyMinutes),
              total: formatMinutes(workedTotal),
            },
            paidOff: {
              leave: formatMinutes(leaveMinutes),
              holiday: formatMinutes(holidayMinutes),
              weekend: formatMinutes(weekendMinutes),
              total: formatMinutes(paidOffTotal),
            },
            unpaidOff: {
              leave: formatMinutes(unpaidLeaveMinutes),
              deviation: formatMinutes(deviationMinutes),
              total: formatMinutes(unpaidTotal),
            },
            overtime: {
              weekend: formatMinutes(overtimeWeekendMinutes),
              holiday: formatMinutes(overtimeHolidayMinutes),
              other: formatMinutes(overtimeOtherMinutes),
              total: formatMinutes(overtimeTotal),
            },
            overtimeOrDeviation: {
              overtime: formatMinutes(overtimeTotal),
              deviation: formatMinutes(deviationMinutes),
              netTotal: netTotalOvertime,
            }
          };

          formatingDatahour.push(hoursData);
        });

        let formatingDataDay = formatingDatahour.map((el,idx) => {
          return {
            user: el?.user,
            expectedPayableDays: convertTimeStringToDays(el.expectedPayableHours, defaultWorkHour[idx]),
            payableDays: {
              workedDays: convertTimeStringToDays(el.payableHours.workedHours, defaultWorkHour[idx]),
              paidOff: convertTimeStringToDays(el.payableHours.paidOff, defaultWorkHour[idx]),
              total: convertTimeStringToDays(el.payableHours.workedHours, defaultWorkHour[idx]) + convertTimeStringToDays(el.payableHours.paidOff, defaultWorkHour[idx])
            },
            expectedWorkingDays: convertTimeStringToDays(el.expectedWorkingHours, defaultWorkHour[idx]),
            workedDays: {
              present: convertTimeStringToDays(el.workedHours.present, defaultWorkHour[idx]),
              onDuty: convertTimeStringToDays(el.workedHours.onDuty, defaultWorkHour[idx]),
              total: convertTimeStringToDays(el.workedHours.present, defaultWorkHour[idx]) + convertTimeStringToDays(el.workedHours.onDuty, defaultWorkHour[idx]),
            },
            paidOff: {
              leave: convertTimeStringToDays(el.paidOff.leave, defaultWorkHour[idx]),
              holiday: convertTimeStringToDays(el.paidOff.holiday, defaultWorkHour[idx]),
              weekend: convertTimeStringToDays(el.paidOff.weekend, defaultWorkHour[idx]),
              total: convertTimeStringToDays(el.paidOff.total, defaultWorkHour[idx]),
            },
            unpaidOff: {
              leave: convertTimeStringToDays(el.unpaidOff.leave, defaultWorkHour[idx]),
              absent: convertTimeStringToDays(el.unpaidOff.leave, defaultWorkHour[idx]) + convertTimeStringToDays(el.unpaidOff.deviation, defaultWorkHour[idx]),
              total: convertTimeStringToDays(el.unpaidOff.total, defaultWorkHour[idx]),
            },
            overtimeOrDeviation: {
              overtime: el.overtimeOrDeviation.overtime,
              deviation: el.overtimeOrDeviation.deviation,
              netTotal: compareNetTotalDays(el.overtimeOrDeviation.overtime, el.overtimeOrDeviation.deviation),
            }
          };
        });

        let sumTotalHour = {
          totalWorkedHoursTotal: 0,
          expectedPayableHours: 0,
          payableHours: {
            workedHours: 0,
            paidOff: 0,
            total: 0
          },
          expectedWorkingHours: 0,
          workedHours: {
            present: 0,
            onDuty: 0,
            total: 0,
          },
          paidOff: {
            leave: 0,
            holiday: 0,
            weekend: 0,
            total: 0,
          },
          unpaidOff: {
            leave: 0,
            deviation: 0,
            total: 0,
          },
          overtime: {
            weekend: 0,
            holiday: 0,
            other: 0,
            total: 0,
          },
          overtimeOrDeviation: {
            overtime: 0,
            deviation: 0,
            netTotal: 0,
          }
        };
        
        formatingDatahour.map((el, idx) => {
          sumTotalHour.totalWorkedHoursTotal += parseTimeToMinutes(el?.totalWorkedHours);
          sumTotalHour.expectedPayableHours += parseTimeToMinutes(el?.expectedPayableHours);
          sumTotalHour.payableHours.workedHours += parseTimeToMinutes(el?.payableHours?.workedHours);
          sumTotalHour.payableHours.paidOff += parseTimeToMinutes(el?.payableHours?.paidOff);
          sumTotalHour.payableHours.total += parseTimeToMinutes(el?.payableHours?.total);
          sumTotalHour.expectedWorkingHours += parseTimeToMinutes(el?.expectedWorkingHours);
          sumTotalHour.workedHours.present += parseTimeToMinutes(el?.workedHours?.present);
          sumTotalHour.workedHours.onDuty += parseTimeToMinutes(el?.workedHours?.onDuty);
          sumTotalHour.workedHours.total += parseTimeToMinutes(el?.workedHours?.total);
          sumTotalHour.paidOff.leave += parseTimeToMinutes(el?.paidOff?.leave);
          sumTotalHour.paidOff.holiday += parseTimeToMinutes(el?.paidOff?.holiday);
          sumTotalHour.paidOff.weekend += parseTimeToMinutes(el?.paidOff?.weekend);
          sumTotalHour.paidOff.total += parseTimeToMinutes(el?.paidOff?.total);
          sumTotalHour.unpaidOff.leave += parseTimeToMinutes(el?.unpaidOff?.leave);
          sumTotalHour.unpaidOff.deviation += parseTimeToMinutes(el?.unpaidOff?.deviation);
          sumTotalHour.unpaidOff.total += parseTimeToMinutes(el?.unpaidOff?.total);
          sumTotalHour.overtime.weekend += parseTimeToMinutes(el?.overtime?.weekend);
          sumTotalHour.overtime.holiday += parseTimeToMinutes(el?.overtime?.holiday);
          sumTotalHour.overtime.other += parseTimeToMinutes(el?.overtime?.other);
          sumTotalHour.overtime.total += parseTimeToMinutes(el?.overtime?.total);
          sumTotalHour.overtimeOrDeviation.overtime += parseTimeToMinutes(el?.overtimeOrDeviation?.overtime);
          sumTotalHour.overtimeOrDeviation.deviation += parseTimeToMinutes(el?.overtimeOrDeviation?.deviation);
          sumTotalHour.overtimeOrDeviation.netTotal += parseTimeToMinutes(el?.overtimeOrDeviation?.netTotal?.formating);
        });

        let formatTotalSumHour = {
          totalWorkedHoursTotal: formatMinutes(sumTotalHour?.totalWorkedHoursTotal),
          expectedPayableHours: formatMinutes(sumTotalHour?.expectedPayableHours),
          payableHours: {
            workedHours: formatMinutes(sumTotalHour?.payableHours?.workedHours),
            paidOff: formatMinutes(sumTotalHour?.payableHours?.paidOff),
            total: formatMinutes(sumTotalHour?.payableHours?.total),
          },
          expectedWorkingHours: formatMinutes(sumTotalHour?.expectedWorkingHours),
          workedHours: {
            present: formatMinutes(sumTotalHour?.workedHours?.present),
            onDuty: formatMinutes(sumTotalHour?.workedHours?.onDuty),
            total: formatMinutes(sumTotalHour?.workedHours?.total),
          },
          paidOff: {
            leave: formatMinutes(sumTotalHour?.paidOff?.leave),
            holiday: formatMinutes(sumTotalHour?.paidOff?.holiday),
            weekend: formatMinutes(sumTotalHour?.paidOff?.weekend),
            total: formatMinutes(sumTotalHour?.paidOff?.total),
          },
          unpaidOff: {
            leave: formatMinutes(sumTotalHour?.unpaidOff?.leave),
            deviation: formatMinutes(sumTotalHour?.unpaidOff?.deviation),
            total: formatMinutes(sumTotalHour?.unpaidOff?.total),
          },
          overtime: {
            weekend: formatMinutes(sumTotalHour?.overtime?.weekend),
            holiday: formatMinutes(sumTotalHour?.overtime?.holiday),
            other: formatMinutes(sumTotalHour?.overtime?.other),
            total: formatMinutes(sumTotalHour?.overtime?.total),
          },
          overtimeOrDeviation: {
            overtime: formatMinutes(sumTotalHour?.overtimeOrDeviation?.overtime),
            deviation: formatMinutes(sumTotalHour?.overtimeOrDeviation?.deviation),
            netTotal: compareNetTotalDays(formatMinutes(sumTotalHour?.overtimeOrDeviation?.overtime), formatMinutes(sumTotalHour?.overtimeOrDeviation?.deviation)),
          }
        }


        let responseData = {
          formatTotalSumHour,
          formatingDataDay,
          formatingDatahour
        }
        // res.json(response?.result[0]);
        // res.json(formatingDataDay[0]);
        // res.json(formatingDatahour[0]);
        // res.json(formatTotalSumHour);
        res.json(responseData);
      } catch (error) {
        // console.log(error?.response?.data);
        error.name = "ZohoError";
        next(error)
      }
    }

    static async fetchZohoTimesheet(req, res, next) {
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }
      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }
      const { startDate, endDate, search } = req.body; 
      const params = {
        userErecNo: search ? search : "all",
        fromDate: startDate,
        toDate: endDate,
      };

      try {
        const dataRes = await axios.get(
          `${BASE_URL_ZOHO_URL}/people/api/timetracker/getpayrollreport`,
          { 
            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
            params,
          }
        );
        res.json(dataRes.data);
      } catch (error) {
        // console.log(error?.response?.data);
        error.name = "ZohoError";
        next(error)
      }
    }

    static async fetchLossOfPayDetails(req, res, next) {
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }
      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }

      const { startDate, endDate } = req.body;      
      try {
        const {data:payPeriod} = await axios.get(
          `${BASE_URL_ZOHO_URL}/people/api/payperiod/settings`,
          { 
            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
          }
        );
        const payPeriodId = payPeriod?.payperiod_settings[0]?.id;
        const params = {
          from: startDate,
          to: endDate,
          payPeriodSettingId: payPeriodId
        };

        const dataRes = await axios.get(
          `${BASE_URL_ZOHO_URL}/people/api/v2/leavetracker/reports/lop`,
          { 
            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
            params,
          }
        );
        const result = [];
        const dataReport = dataRes.data?.report;
        
        Object.entries(dataReport || {}).forEach(([key, value]) => {
          if(key !== "employees"){
            result.push({
              id: key,
              ...value
            });
          }
        });
        res.json(result);
      } catch (error) {
        // console.log(error?.response?.data, ">>>>");
        error.name = "ZohoError";
        next(error)
      }
    }

    static async fetchZohoOrganization(req, res, next) {
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }
      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }
      try {
        const dataRes = await axios.get(
          `${BASE_URL_ZOHO_URL}/api/v3/organization`,
          { 
            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
            params: {
            }
          }
        );

        const logoOrganization = await ImageLogoOrganization.findOne({
          order: [["createdAt", "DESC"]]
        })
        let responseData = {
          data: dataRes?.data,
          logoId: logoOrganization?.id

        }
        res.json(responseData);
      } catch (error) {
        // console.log(error?.response?.data);
        error.name = "ZohoError";
        next(error)
      }
    }

    static async fetchZohoCompanyStructure(req, res, next) {
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }
      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }
      try {
        const {data: response} = await axios.get(
          `${BASE_URL_ZOHO_URL}/api/forms/employee/getRecords`,
          { 
            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
            params: {
            }
          }
        );

        const flattened = response?.response?.result?.flatMap(obj => {
          const key = Object.keys(obj)[0];
          return obj[key];
        });

        const departmentMap = {};
        flattened.forEach(emp => {
          const dept = emp.Department || "Unknown";
          const deptId = emp["Department.ID"] || "Unknown";
          const key = `${dept}-${deptId}`;

          if (!departmentMap[key]) {
            departmentMap[key] = {
              Department: dept,
              "Department.ID": deptId,
              totalEmployee: 1
            };
          } else {
            departmentMap[key].totalEmployee++;
          }
        });
        const dataDepartments = Object.values(departmentMap);

        const designationMap = {};
        flattened.forEach(emp => {
          const designation = emp.Designation || "Unknown";

          if (!designationMap[designation]) {
            designationMap[designation] = {
              "Designation Name": designation,
              totalEmployee: 1
            };
          } else {
            designationMap[designation].totalEmployee++;
          }
        });
        const dataDesignations = Object.values(designationMap);

        const responseData = {
          departments: dataDepartments,
          designations: dataDesignations,
        }

        res.json(responseData);
      } catch (error) {
        // console.log(error?.response?.data);
        error.name = "ZohoError";
        next(error)
      }
    }

    static async fetchZohoUserAndRole(req, res, next) {
      let accessToken;
      if (req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        accessToken = parts.length > 1 ? parts[1] : parts[0];
      }
      if (!accessToken) {
        return res.status(400).send("Missing access token in Authorization header.");
      }
      try {
        const {data: response} = await axios.get(
          `${BASE_URL_ZOHO_URL}/api/forms/employee/getRecords`,
          { 
            headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
            params: {
            }
          }
        );

        const flattened = response?.response?.result?.flatMap(obj => {
          const key = Object.keys(obj)[0];
          return obj[key];
        });
        
        const roleMap = {};
        flattened.forEach(emp => {
          const role = emp.Role || "Unknown";
        
          if (!roleMap[role]) {
            roleMap[role] = {
              role: role,
              totalEmployee: 1
            };
          } else {
            roleMap[role].totalEmployee++;
          }
        });
        const dataRoles = Object.values(roleMap);

        const usermap = flattened.map(emp => ({
          email: emp.EmailID || "",
          firstName: emp.FirstName || "",
          photo: getIdFromUrl(emp.Photo_downloadUrl) || "",
          role: emp.Role || "",
          status: emp.Employeestatus || ""
        }));
        
        let responseData = {
          users: usermap,
          roles: dataRoles
        }
        res.json(responseData);
      } catch (error) {
        // console.log(error?.response?.data);
        error.name = "ZohoError";
        next(error)
      }
    }

    static async saveUploadImgLogoOrganizations(req, res, next) {
      try{
        if (!req.file) {
          return res.status(400).json({ message: "No file uploaded" });
        }
        const { originalname, mimetype, buffer } = req.file;
        await ImageLogoOrganization.destroy({ where: {} });
        const saved = await ImageLogoOrganization.create({
          filename: originalname,
          mimetype,
          buffer
        });
        return res.status(201).json({
          message: "Logo uploaded successfully",
        });
      } catch (error) {
        // console.log(error?.response?.data);
        error.name = "ZohoError";
        next(error)
      }
    }

    static async showLogoOrganization(req, res, next) {
      try {
        const { id } = req.params;
        if (!id || id === 'null') {
          return res.status(400).json({ message: "Invalid or missing logo ID" });
        }
        const logo = await ImageLogoOrganization.findByPk(id);
        if (!logo) {
          return res.status(404).json({ message: "Logo not found" });
        }
        res.set("Content-Type", logo.mimetype);
        res.send(logo.buffer);
      } catch (error) {
        next(error);
      }
    }

    static async fetchEmployeePhotoById(req, res, next) {
      try {
        const { id } = req.params;
        const { accessToken } = req.query;
        if (!accessToken) {
          return res.status(400).send("Missing access token in Authorization header.");
        }
        try {
          const response = await axios.get(
            `${BASE_URL_ZOHO_URL}/api/viewEmployeePhoto?filename=${id}`,
            { 
              headers: { Authorization: `Zoho-oauthtoken ${accessToken}` },
              responseType: 'arraybuffer'
            }
          );
          const contentType = response.headers['content-type'];
          res.setHeader('Content-Type', contentType);
          res.send(response.data);    
        } catch (error) {
          // console.log(error?.response?.data);
          error.name = "ZohoError";
          next(error)
        }
      } catch (error) {
        next(error);
      }
    }
};
module.exports = ControllerZoho