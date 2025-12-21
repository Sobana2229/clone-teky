const { Op } = require("sequelize")
const { 
  sequelize, 
  SalaryDetail, 
  SalaryDetailComponent, 
  SalaryComponentReimbursement, 
  ReimbursementEmployeePortal,
  ReimbursementEmployeePortalBill,
  Employee
} = require('../database/models')
const { List, Throw } = require('../../helper/response')
const path = require("path");
const fs = require("fs");
const dayjs = require('dayjs');

class ServiceEmployeePortal {
  static async get(organizationUuid, uuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const data = await SalaryDetail.findOne({
        where: {
          employeeUuid: uuid,
          organizationUuid: organizationUuid,
        },
        attributes: ["uuid"],
        include: [
          {
            model: SalaryDetailComponent,
            where: {
              type: { [Op.iLike]: "Reimbursements" },
            },
            include: [
              {
                model: SalaryComponentReimbursement,
              },
            ],
          },
        ],
        transaction,
      })

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async getOne(organizationUuid, employeeUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const parentClaim = await ReimbursementEmployeePortal.findByPk(uuid, {
        include: [{
          model: ReimbursementEmployeePortalBill,
          as: 'bills',
          include: [{ 
            model: SalaryDetailComponent,
            include: [{ model: SalaryComponentReimbursement }]
          }]
        }, {
          model: Employee,
          attributes: ['uuid', 'firstName', 'employeeId']
        }],
        transaction,
      });
      
      if (!parentClaim) {
        throw new Throw()
          .customCode(404)
          .customMessage(`Reimbursement claim not found`)
          .build();
      }

      const billsWithAttachments = [];
      for (const bill of parentClaim.bills) {
        const attachments = await this.getAttachmentsForBill(employeeUuid, bill.uuid);
        billsWithAttachments.push({
          ...bill.toJSON(),
          attachments
        });
      }

      await transaction.commit();
      
      return {
        uuid: parentClaim.uuid,
        employeeUuid: parentClaim.employeeUuid,
        employee: parentClaim.Employee,
        claimNumber: parentClaim.claimNumber,
        claimDate: parentClaim.claimDate,
        status: parentClaim.status,
        totalAmount: parentClaim.totalAmount,
        approvedAmount: parentClaim.approvedAmount,
        bills: billsWithAttachments
      };
      
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getAttachmentsForBill(employeeUuid, billUuid) {
    const attachmentDirPath = path.join(
      __dirname, 
      "../../public/uploads/reimbursementEmployeePortal", 
      employeeUuid, 
      billUuid
    );
    
    const extensions = ['.png', '.jpg', '.jpeg', '.gif', '.pdf', '.doc', '.docx'];
    const attachments = [];
    
    if (fs.existsSync(attachmentDirPath)) {
      const files = fs.readdirSync(attachmentDirPath);
      
      files.forEach(file => {
        const fileExt = path.extname(file).toLowerCase();
        if (extensions.includes(fileExt)) {
          const filePath = `/uploads/reimbursementEmployeePortal/${employeeUuid}/${billUuid}/${file}`;
          attachments.push({
            filename: file,
            url: filePath,
            extension: fileExt
          });
        }
      });
    }
    
    return attachments;
  }

  static async list(organizationUuid, uuid, pagination, type, period = null) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const whereClause = {
        organizationUuid,
      };

      // ✅ FIX: Only filter by employeeUuid if provided (for employee portal)
      // For admin portal without specific employee, show all reimbursements for the organization
      if (uuid) {
        // Check if uuid is actually an employee (not a user/admin)
        const isEmployee = await Employee.findOne({
          where: { uuid, organizationUuid },
          transaction
        });
        
        if (isEmployee) {
          whereClause.employeeUuid = uuid;
        }
        // If not an employee (admin), don't filter by employeeUuid - show all
      }

      // Filter by period if provided (format: YYYY-MM)
      if (period) {
        const startDate = dayjs(period).startOf('month').format('YYYY-MM-DD');
        const endDate = dayjs(period).endOf('month').format('YYYY-MM-DD');
        whereClause.claimDate = {
          [Op.between]: [startDate, endDate]
        };
      }

      const options = {
        where: whereClause,
        include: [{
          model: ReimbursementEmployeePortalBill,
          as: 'bills',
          include: [{ 
            model: SalaryDetailComponent,
            include: [{ model: SalaryComponentReimbursement }]
          }]
        }],
        order: [['updatedAt', 'DESC']],
        transaction
      };
      
      const totalData = await ReimbursementEmployeePortal.count({
        where: options.where,
        transaction
      });
      
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      const data = await ReimbursementEmployeePortal.findAll({
        ...options,
        offset,
        limit
      });

      await transaction.commit();
      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async create(input, organizationUuid, uuid, req) {
    const transaction = await sequelize.transaction();
    try {
      const { claimDate, bills } = input;
      
      // ✅ Check if claimDate falls in a month with existing payrun
      const { checkPayrunForMonth } = require('../../helper/globalHalper');
      const payrunCheck = await checkPayrunForMonth(organizationUuid, claimDate, transaction);

      if (payrunCheck.hasPayrun) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot create reimbursement for ${payrunCheck.periodMonth}. Payrun already exists with status: ${payrunCheck.payrunStatus}`)
          .build();
      }
      const groupedFiles = {};
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          const fieldName = file.fieldname;
          const billIndex = fieldName.split('_')[1];
          if (billIndex !== undefined) {
            if (!groupedFiles[billIndex]) {
              groupedFiles[billIndex] = [];
            }
            groupedFiles[billIndex].push(file);
          } 
        });
      }
      // ✅ Generate claimNumber with auto increment (base 6 digit, auto expand to 7 if >= 999999)
      const prefix = "CLAIM-";
      const baseLength = 6;
      
      // Get max claim number for this organization using MAX() to get highest number
      const maxClaimResult = await sequelize.query(`
        SELECT MAX(CAST(REPLACE("claimNumber", :prefix, '') AS INTEGER)) as "maxNum"
        FROM "ReimbursementEmployeePortals"
        WHERE "organizationUuid" = :organizationUuid
        AND "claimNumber" LIKE :pattern
      `, {
        replacements: {
          prefix: prefix,
          organizationUuid: organizationUuid,
          pattern: `${prefix}%`
        },
        type: sequelize.QueryTypes.SELECT,
        transaction
      });
      
      let nextNumber = 1;
      let currentLength = baseLength;
      const maxNum = maxClaimResult[0]?.maxNum;
      
      if (maxNum && !isNaN(maxNum)) {
        // If reached 999999, expand to 7 digits and reset to 1
        if (maxNum >= 999999) {
          nextNumber = 1;
          currentLength = 7;
        } else {
          nextNumber = maxNum + 1;
          currentLength = baseLength;
        }
      }
      
      const claimNumber = `${prefix}${String(nextNumber).padStart(currentLength, '0')}`;
      let totalAmount = 0;
      bills.forEach(bill => {
        totalAmount += parseFloat(bill.billAmount);
      });
      const parentClaim = await ReimbursementEmployeePortal.create({
        employeeUuid: uuid,
        organizationUuid,
        claimNumber,
        claimDate,
        status: bills[0].status || 'submitted',
        totalAmount,
        approvedAmount: 0
      }, { transaction });

      const billsData = [];
      for (let i = 0; i < bills.length; i++) {
        const bill = bills[i];
        const existingReimbursements = await ReimbursementEmployeePortalBill.findAll({
          include: [{
            model: ReimbursementEmployeePortal,
            where: {
              organizationUuid,
              employeeUuid: uuid,
              status: { [Op.in]: ['approve', 'submitted'] }
            }
          }],
          where: {
            salaryDetailComponentUuid: bill.reimbursementUuid,
          },
          attributes: ['billAmount'],
          transaction
        });

        const usedAmount = existingReimbursements.reduce((total, item) => {
          return total + parseFloat(item.billAmount);
        }, 0);
        
        const availableComponent = await SalaryDetailComponent.findByPk(bill.reimbursementUuid, {
          transaction
        });
        
        if (!availableComponent) {
          throw new Throw()
            .customCode(404)
            .customMessage(`Salary component not found`)
            .build();
        }
        
        const totalAfterThisBill = usedAmount + parseFloat(bill.billAmount);
        if (totalAfterThisBill > parseFloat(availableComponent.amount)) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Insufficient balance. Available: ${availableComponent.amount}, Used: ${usedAmount}, Requested: ${bill.billAmount}`)
            .build();
        }
        
        billsData.push({
          reimbursementEmployeePortalUuid: parentClaim.uuid,
          salaryDetailComponentUuid: bill.reimbursementUuid,
          billDate: bill.billDate,
          billNo: bill.billNo,
          billAmount: parseFloat(bill.billAmount),
          remarks: bill.remarks
        });
      }
      
      const createdBills = await ReimbursementEmployeePortalBill.bulkCreate(billsData, {
        validate: true,
        returning: true,
        transaction
      });

      for (let i = 0; i < createdBills.length; i++) {
        const billUuid = createdBills[i].uuid;
        const billIndex = i.toString();
        const files = groupedFiles[billIndex];
        if (files && files.length > 0) {
          const billFolderPath = path.join(
            __dirname, 
            "../../public/uploads/reimbursementEmployeePortal", 
            uuid, 
            billUuid
          );
          if (!fs.existsSync(billFolderPath)) {
            fs.mkdirSync(billFolderPath, { recursive: true });
          }
          files.forEach((file, fileIndex) => {
            const oldPath = file.path;
            const newFilePath = path.join(billFolderPath, file.filename);
            try {
              fs.renameSync(oldPath, newFilePath);
            } catch (error) {
              console.error(`❌ Error moving file ${file.filename}:`, error.message);
            }
          });
        }
      }

      await transaction.commit();
      return 'Reimbursement claim created successfully';
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modify(input, organizationUuid, employeeUuid, type, uuid, req) {
    const transaction = await sequelize.transaction();
    try {
      // Parse payload from FormData if needed
      let { claimDate, bills, deletedFiles = [] } = input;
      if (typeof bills === 'string') {
        try { bills = JSON.parse(bills); } catch (e) { bills = []; }
      }
      if (typeof deletedFiles === 'string') {
        try { deletedFiles = JSON.parse(deletedFiles); } catch (e) { deletedFiles = []; }
      }

      if (type === "delete-reimbursement") {
        const recordToDelete = await ReimbursementEmployeePortal.findByPk(uuid, {
          include: [{ model: ReimbursementEmployeePortalBill, as: 'bills' }],
          transaction
        });
        if (!recordToDelete) {
          throw new Throw().customCode(404).customMessage(`Reimbursement claim not found`).build();
        }
        if (recordToDelete.employeeUuid !== employeeUuid || recordToDelete.organizationUuid !== organizationUuid) {
          throw new Throw().customCode(403).customMessage(`Not authorized to delete this record`).build();
        }

        for (const bill of recordToDelete.bills) {
          const billFolderPath = path.join(__dirname, "../../public/uploads/reimbursementEmployeePortal", employeeUuid, bill.uuid);
          if (fs.existsSync(billFolderPath)) {
            fs.rmSync(billFolderPath, { recursive: true, force: true });
          }
        }
        const oldFolderPath = path.join(__dirname, "../../public/uploads/reimbursementEmployeePortal", employeeUuid, uuid);
        if (fs.existsSync(oldFolderPath)) {
          fs.rmSync(oldFolderPath, { recursive: true, force: true });
        }
        await ReimbursementEmployeePortalBill.destroy({ where: { reimbursementEmployeePortalUuid: uuid }, transaction });
        await ReimbursementEmployeePortal.destroy({ where: { uuid, employeeUuid, organizationUuid }, transaction });
        await transaction.commit();
        return 'Reimbursement claim deleted successfully';
      }

      if (!bills || bills.length === 0) {
        throw new Throw().customCode(400).customMessage(`Bills data is required`).build();
      }

      const existingClaim = await ReimbursementEmployeePortal.findByPk(uuid, {
        include: [{ model: ReimbursementEmployeePortalBill, as: 'bills' }],
        transaction
      });
      if (!existingClaim) {
        throw new Throw().customCode(404).customMessage(`Reimbursement claim not found`).build();
      }

      const groupedFiles = {};
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          const fieldName = file.fieldname;
          const billIndex = fieldName.split('_')[1];
          if (billIndex !== undefined) {
            if (!groupedFiles[billIndex]) groupedFiles[billIndex] = [];
            groupedFiles[billIndex].push(file);
          }
        });
      }

      // remove old bill folders
      for (const bill of existingClaim.bills) {
        const billFolderPath = path.join(__dirname, "../../public/uploads/reimbursementEmployeePortal", employeeUuid, bill.uuid);
        if (fs.existsSync(billFolderPath)) {
          fs.rmSync(billFolderPath, { recursive: true, force: true });
        }
      }

      let newTotalAmount = 0;
      bills.forEach(bill => { newTotalAmount += parseFloat(bill.billAmount); });

      await existingClaim.update({
        claimDate,
        totalAmount: newTotalAmount,
        status: bills[0].status || existingClaim.status
      }, { transaction });

      await ReimbursementEmployeePortalBill.destroy({
        where: { reimbursementEmployeePortalUuid: uuid },
        transaction
      });

      const billsData = bills.map(bill => ({
        reimbursementEmployeePortalUuid: uuid,
        salaryDetailComponentUuid: bill.reimbursementUuid,
        billDate: bill.billDate,
        billNo: bill.billNo,
        billAmount: parseFloat(bill.billAmount),
        remarks: bill.remarks
      }));

      const newBills = await ReimbursementEmployeePortalBill.bulkCreate(billsData, {
        validate: true,
        returning: true,
        transaction
      });

      // move new files
      for (let i = 0; i < newBills.length; i++) {
        const newBillUuid = newBills[i].uuid;
        const newBillFolderPath = path.join(__dirname, "../../public/uploads/reimbursementEmployeePortal", employeeUuid, newBillUuid);
        if (!fs.existsSync(newBillFolderPath)) {
          fs.mkdirSync(newBillFolderPath, { recursive: true });
        }
        const newFiles = groupedFiles[i.toString()];
        if (newFiles && newFiles.length > 0) {
          newFiles.forEach(file => {
            const finalPath = path.join(newBillFolderPath, file.filename);
            try { fs.renameSync(file.path, finalPath); } catch (error) { console.error(`❌ Error adding new file:`, error); }
          });
        }
      }

      await transaction.commit();
      return 'Reimbursement claim updated successfully';
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceEmployeePortal