const { 
  ReimbursementEmployeePortal, 
  sequelize, 
  ReimbursementEmployeePortalBill, 
  SalaryDetailComponent,
  SalaryComponentReimbursement,
  Employee 
} = require('../database/models')
const { List, Throw } = require('../../helper/response')
const path = require("path");
const fs = require("fs");
const MiddlewareAuth = require('../middlewares/auth');
const { Op } = require('sequelize');

class ServiceApproval {
  static async get(organizationUuid, pagination, type, auth, filter = {}) {
    const transaction = await sequelize.transaction();
    try {
      const { page = 1, limit = 10, offset = 0 } = pagination;
      const { 
        employeeUuid = "", 
        period = "",
        status = ""
      } = filter;

      const where = { organizationUuid };
      if (employeeUuid) where.employeeUuid = employeeUuid;
      if (status) where.status = status;

      if (period) {
        const startDate = new Date(period); // 2025-11-01T00:00:00.000Z
        const endDate = new Date(period);
        endDate.setDate(endDate.getDate() + 1); // 2025-11-02T00:00:00.000Z

        where.claimDate = {
          [Op.gte]: startDate,
          [Op.lt]: endDate
        };
      }

      let data;
      if (type === "reimbursement") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Reimbursements',
          'View'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Apporve leave`)
            .build();
        }
        // where.status = "submitted";
        data = await ReimbursementEmployeePortal.findAll({
          where,
          include: [
            {
              model: Employee,
              attributes: ['uuid', 'firstName', 'employeeId']
            },
            {
              model: ReimbursementEmployeePortalBill,
              as: "bills",
              include: [
                {
                  model: SalaryDetailComponent,
                  include: [{ 
                    model: SalaryComponentReimbursement 
                  }]
                }
              ]
            }
          ],
          order: [["createdAt", "DESC"]],
          transaction,
        });
        const totalData = data.length;
        const totalPage = Math.ceil(totalData / limit);
        await transaction.commit();
        return new List(data)
          .customPage(page)
          .customTotalData(totalData)
          .customTotalPage(totalPage)
          .build();
      }

      throw new Throw()
        .customCode(404)
        .customMessage(`Unknown type: ${type}`)
        .build();
        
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
            extension: fileExt,
            type: fileExt === '.pdf' ? 'document' : 'image'
          });
        }
      });
    }
    
    return attachments;
  }

  static async getAvailableAmount(organizationUuid, employeeUuid, reimbursementTypeUuid) {
    const transaction = await sequelize.transaction();
    try {
      // Get the reimbursement component configuration
      const salaryComponent = await SalaryComponentReimbursement.findOne({
        where: {
          organizationUuid,
          reimbursementTypeUuid,
          markAsActive: true
        },
        transaction
      });

      if (!salaryComponent) {
        await transaction.commit();
        return {
          totalAmount: 0,
          usedAmount: 0,
          availableAmount: 0
        };
      }

      const totalAmount = parseFloat(salaryComponent.amount) || 0;

      // Get all approved reimbursements for this employee and type
      const approvedReimbursements = await ReimbursementEmployeePortal.findAll({
        where: {
          organizationUuid,
          employeeUuid,
          status: 'approve'
        },
        include: [{
          model: ReimbursementEmployeePortalBill,
          as: 'bills',
          required: true,
          include: [{
            model: SalaryDetailComponent,
            required: true,
            where: {
              salaryComponentReimbursementUuid: salaryComponent.uuid
            }
          }]
        }],
        transaction
      });

      // Sum all approved amounts for this reimbursement type
      let usedAmount = 0;
      approvedReimbursements.forEach(reimbursement => {
        usedAmount += parseFloat(reimbursement.approvedAmount) || 0;
      });

      const availableAmount = Math.max(0, totalAmount - usedAmount);

      await transaction.commit();
      return {
        totalAmount,
        usedAmount,
        availableAmount
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modify(input, organizationsUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      const {amountApproved} = input;
      const recordToUpdateStatus = await ReimbursementEmployeePortal.findByPk(uuid, {
        transaction
      });
      if (!recordToUpdateStatus) {
        throw new Throw()
          .customCode(404)
          .customMessage(`Reimbursement claim not found`)
          .build();
      }

      const hasPermission = await MiddlewareAuth.checkPermission(
        auth.roleUuid,
        'Reimbursements',
        'Edit'
      );
      
      if (!hasPermission) {
        throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to Edit Reimbursements`)
          .build();
      }
      
      // ✅ Validate approve logic
      if (type === 'approve') {
        // amountApproved harus disediakan
        if (!amountApproved && amountApproved !== 0) {
          throw new Throw()
            .customCode(400)
            .customMessage(`amountApproved is required for approval`)
            .build();
        }

        // Convert ke number buat perbandingan
        const approvedNum = parseFloat(amountApproved);
        const totalNum = parseFloat(recordToUpdateStatus.totalAmount);

        // Validasi range
        if (approvedNum < 0) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Approved amount cannot be negative`)
            .build();
        }

        if (approvedNum > totalNum) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Approved amount (${approvedNum}) cannot exceed total amount (${totalNum})`)
            .build();
        }

        recordToUpdateStatus.status = "approve";
        recordToUpdateStatus.approvedAmount = approvedNum;
      }else if(type == 'edit'){
        recordToUpdateStatus.status = "submitted";
      }else if(type == 'revoke'){
        recordToUpdateStatus.status = "submitted";
        recordToUpdateStatus.approvedAmount = null;
      }else if(type == 'cancel'){
        recordToUpdateStatus.status = "cancelled";
      }else{
        recordToUpdateStatus.status = "reject";
      }
      await recordToUpdateStatus.save({ transaction });
      await transaction.commit();
      return `Success update status to ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceApproval