const { LoanName, sequelize, Loan, Employee, LoanPause, LoanPayment } = require('../database/models')
const { List, Throw } = require('../../helper/response')
const ValidationLoan = require('../validations/loan');
const { generateLoanNumber } = require('../../helper/globalHalper');
const dayjs = require('dayjs');
const { Op } = require('sequelize');

class Serviceloan {
  static async get(organizationUuid, pagination, employeeUuid, isSalaryAdvance, loanNameUuid) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const options = {
        where: {
          organizationUuid,
          ...(employeeUuid && { employeeUuid }),
          ...(isSalaryAdvance && { isSalaryAdvance }),
          ...(loanNameUuid && { loanNameUuid })
        },
        include: [
          { model: LoanName },
          { 
            model: Employee,
            attributes: ['firstName', 'middleName', 'lastName']
          },
        ],
        order: [['createdAt', 'DESC']],
        transaction
      };
      const totalData = await Loan.count({
        where: options.where,
        transaction
      });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      const data = await Loan.findAll({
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
      await transaction.rollback()
      throw error
    }
  }

  static async getCardLoan(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const data = await Loan.findAll({
        where: { organizationUuid },
        include: [
          { model: LoanName },
          {
            model: Employee,
            attributes: ['firstName', 'middleName', 'lastName']
          },
        ],
        order: [['createdAt', 'DESC']],
        transaction
      });

      await transaction.commit();

      // Group by loan type for summary cards
      const groupedSummary = data.reduce((acc, loan) => {
        // Skip invalid loans tanpa LoanName
        if (!loan.LoanName?.name) {
          return acc;
        }

        let category;
        let displayName;
        
        // Use loan name sebagai category untuk semua case
        category = loan.LoanName.name.toLowerCase();
        displayName = `${loan.LoanName.name.charAt(0).toUpperCase()}${loan.LoanName.name.slice(1)} Loan`;

        if (!acc[category]) {
          acc[category] = {
            name: displayName,
            loanTypeName: loan.LoanName.name, // Store original loan name
            employees: new Set(),
            loans: [],
            regularLoans: [], // Track regular loans
            advanceLoans: []  // Track advance salary loans
          };
        }
        
        // Add unique employee
        const employeeName = `${loan.Employee.firstName} ${loan.Employee.lastName}`;
        acc[category].employees.add(employeeName);
        acc[category].loans.push(loan);
        
        // Separate by loan type
        if (loan.isSalaryAdvance === true) {
          acc[category].advanceLoans.push(loan);
        } else {
          acc[category].regularLoans.push(loan);
        }
        
        return acc;
      }, {});

      // Calculate aggregated totals
      const regularEmployees = new Set();
      const advanceEmployees = new Set();
      let totalRegularLoans = 0;
      let totalAdvanceLoans = 0;
      let allRegularLoans = [];
      let allAdvanceLoans = [];

      Object.values(groupedSummary).forEach(group => {
        // Track employees by loan type
        group.regularLoans.forEach(loan => {
          const empName = `${loan.Employee.firstName} ${loan.Employee.lastName}`;
          regularEmployees.add(empName);
        });
        
        group.advanceLoans.forEach(loan => {
          const empName = `${loan.Employee.firstName} ${loan.Employee.lastName}`;
          advanceEmployees.add(empName);
        });
        
        // Sum loans by type
        totalRegularLoans += group.regularLoans.length;
        totalAdvanceLoans += group.advanceLoans.length;
        allRegularLoans = allRegularLoans.concat(group.regularLoans);
        allAdvanceLoans = allAdvanceLoans.concat(group.advanceLoans);
      });

      // Convert to summary cards
      const summaryCards = Object.keys(groupedSummary).map(key => ({
        id: key,
        name: groupedSummary[key].name,
        loanTypeName: groupedSummary[key].loanTypeName,
        employeeCount: groupedSummary[key].employees.size,
        totalLoans: groupedSummary[key].loans.length,
        regularCount: groupedSummary[key].regularLoans.length,
        advanceCount: groupedSummary[key].advanceLoans.length,
        // Add flags untuk frontend
        hasRegular: groupedSummary[key].regularLoans.length > 0,
        hasAdvance: groupedSummary[key].advanceLoans.length > 0
      }));

      // CREATE 2 AGGREGATE CARDS
      const aggregateCards = [];

      // 1. "All Loans" aggregate card (untuk Loans section)
      if (totalRegularLoans > 0) {
        aggregateCards.push({
          id: 'all-loans',
          name: 'All Loans',
          loanTypeName: 'All Loans',
          employeeCount: regularEmployees.size,
          totalLoans: totalRegularLoans,
          regularCount: totalRegularLoans,
          advanceCount: 0,
          hasRegular: true,
          hasAdvance: false,
          isAggregate: true,
          aggregateType: 'loans' // For filtering
        });
      }

      // 2. "All Advance Salary" aggregate card (untuk Advance Salary section)  
      if (totalAdvanceLoans > 0) {
        aggregateCards.push({
          id: 'all-advance',
          name: 'All Advance Salary',
          loanTypeName: 'All Advance Salary',
          employeeCount: advanceEmployees.size,
          totalLoans: totalAdvanceLoans,
          regularCount: 0,
          advanceCount: totalAdvanceLoans,
          hasRegular: false,
          hasAdvance: true,
          isAggregate: true,
          aggregateType: 'advance' // For filtering
        });
      }

      // Combine: Aggregate cards first, then individual cards
      const finalSummaryCards = [...aggregateCards, ...summaryCards];

      // Add aggregate categories ke groupedData
      const finalGroupedData = {
        ...groupedSummary
      };

      // Add aggregate groups
      if (totalRegularLoans > 0) {
        finalGroupedData['all-loans'] = {
          name: 'All Loans',
          loanTypeName: 'All Loans',
          employees: regularEmployees,
          loans: allRegularLoans,
          regularLoans: allRegularLoans,
          advanceLoans: [],
          isAggregate: true,
          aggregateType: 'loans'
        };
      }

      if (totalAdvanceLoans > 0) {
        finalGroupedData['all-advance'] = {
          name: 'All Advance Salary',
          loanTypeName: 'All Advance Salary',
          employees: advanceEmployees,
          loans: allAdvanceLoans,
          regularLoans: [],
          advanceLoans: allAdvanceLoans,
          isAggregate: true,
          aggregateType: 'advance'
        };
      }
      
      return {
        loans: data,
        summaryCards: finalSummaryCards,
        groupedData: finalGroupedData
      };

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getOne(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const data = await Loan.findOne({
        where: {
          uuid,
          organizationUuid
        },
        include: [
          { model: LoanName },
          { 
            model: Employee,
            attributes: ['firstName', 'middleName', 'lastName', 'employeeId', 'uuid']
          },
        ],
        transaction
      });

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getDetailLoan(organizationUuid, uuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const loanData = await Loan.findOne({
        where: { uuid, organizationUuid },
        transaction
      });

      if (!loanData) {
        await transaction.rollback();
        throw new Error('Loan not found');
      }

      const existingPayments = await LoanPayment.findAll({
        where: {
          loanUuid: uuid,
          organizationUuid
        },
        order: [['payDate', 'ASC']],
        transaction
      });

      const result = [];
      let runningBalance = parseFloat(loanData.loanAmount);
      let totalAmountRepaid = 0;
      
      const loanAmount = parseFloat(loanData.loanAmount);
      const instalmentAmount = parseFloat(loanData.instalmentAmount);
      const totalInstalments = parseInt(loanData.paidOffInstalment);

      // **Generate payment schedule sampai balance = 0**
      for (let i = 0; i < totalInstalments && runningBalance > 0; i++) { // **ADD: && runningBalance > 0**
        const existingPayment = existingPayments[i];
        
        if (existingPayment) {
          // **PAID installment**
          const paidAmount = parseFloat(existingPayment.amount || 0);
          totalAmountRepaid += paidAmount;
          runningBalance -= paidAmount;
          
          const response = {
            installmentNumber: i + 1,
            date: existingPayment.payDate,
            amountRepaid: paidAmount,
            totalAmountRepaid: totalAmountRepaid,
            remainingAmount: Math.max(0, runningBalance),
            instalment: existingPayment.instalment,
            payrunUuid: existingPayment.payrunUuid,
            status: 'paid'
          };
          
          result.push(response);
        } else {
          // **UNPAID installment**
          const unpaidInstalmentNumber = i + 1;
          
          const futureDate = dayjs(loanData.deductionStartDate)
            .add(i, 'month')
            .format('YYYY-MM-DD');

          // **Adjust instalment amount untuk cicilan terakhir**
          const adjustedInstalmentAmount = runningBalance < instalmentAmount ? 
            runningBalance : instalmentAmount;
          
          // **Calculate remaining setelah cicilan ini dibayar**
          const remainingAfterThisPayment = Math.max(0, runningBalance - adjustedInstalmentAmount);
          
          const response = {
            installmentNumber: unpaidInstalmentNumber,
            date: futureDate,
            amountRepaid: 0,
            expectedAmount: adjustedInstalmentAmount,
            totalAmountRepaid: totalAmountRepaid, // **KEEP: totalAmountRepaid tetap sama untuk unpaid**
            remainingAmount: remainingAfterThisPayment,
            instalment: unpaidInstalmentNumber,
            payrunUuid: null,
            status: 'unpaid'
          };
          
          result.push(response);
          
          // **Update running balance**
          runningBalance = remainingAfterThisPayment;
          
          // **BREAK: jika balance sudah 0, stop generating**
          if (runningBalance === 0) {
            break;
          }
        }
      }

      await transaction.commit();
      
      return {
        loanDetails: loanData,
        paymentSchedule: result,
        summary: {
          loanAmount: loanAmount,
          totalAmountRepaid: totalAmountRepaid,
          remainingAmount: Math.max(0, loanAmount - totalAmountRepaid),
          totalInstalments: result.length, // **ACTUAL: jumlah installment yang dibutuhkan**
          originalInstalments: totalInstalments, // **ORIGINAL: dari database**
          paidInstalments: existingPayments.length,
          unpaidInstalments: result.length - existingPayments.length,
          nextPaymentDate: result.find(r => r.status === 'unpaid')?.date || null
        }
      };

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getLoanPause(organizationUuid, userLogin, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const data = await LoanPause.findOne({
        where: {
          organizationUuid,
          loanUuid: uuid,
        },
        transaction,
      });
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getLoanEmployee(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const data = await Loan.findAll({
        where: {
          organizationUuid
        },
        include: [
          { model: LoanName },
          { 
            model: Employee,
            where:{
              uuid, uuid
            },
            attributes: ['firstName', 'middleName', 'lastName', 'employeeId']
          },
        ],
        transaction
      });
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getLoanName(organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      if(type == "option"){
        const loanNameData = await LoanName.findAll({
          order: [['createdAt', 'DESC']],
          where: {
            organizationUuid
          },
          transaction
        });
        await transaction.commit();
        return loanNameData.map(c => ({
          value: c.uuid,
          label: c.name,
          perquisiteRate: c.perquisiteRate
        }));
      }else{
        const data = await LoanName.findAll({
          where: {
            organizationUuid
          },
        },
        { transaction })
        await transaction.commit()
        return data;
      }
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  static async modifyLoan(input, organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLoan(input)
        .withDisbursementDate()
        .withEmployeeUuid()
        .withLoanAmount()
        .withLoanNameUuid()
        .withReason()
        .build()
        
      if(uuid){
        // **UPDATE MODE: Check if loan exists**
        const existingLoan = await Loan.findOne({
          where: { 
            uuid: uuid, 
            organizationUuid 
          },
          include: [
            { model: LoanName },
            { 
              model: Employee, 
              attributes: ['uuid', 'firstName', 'middleName', 'lastName'] 
            }
          ],
          transaction
        });

        if (!existingLoan) {
          throw new Error('Loan not found');
        }

        // **Check if loan has any payments made**
        const hasPayments = parseFloat(existingLoan.amountRepaid) > 0;
        
        // **Prepare update data**
        const updateData = {
          loanNameUuid: input.loanNameUuid,
          employeeUuid: input.employeeUuid,
          loanAmount: input.loanAmount,
          isSalaryAdvance: input.isSalaryAdvance || false,
          disbursementDate: input.disbursementDate,
          deductionStartDate: input.deductionStartDate,
          instalmentAmount: input.instalmentAmount,
          reason: input.reason,
          exemptFromPerquisite: input.exemptFromPerquisite || false,
          perquisiteRate: input.perquisiteRate || null,
        };

        // **Recalculate paidOffInstalment if loan amount or instalment amount changed**
        if (input.loanAmount && input.instalmentAmount) {
          const newPaidOffInstalment = Math.ceil(
            parseFloat(input.loanAmount) / parseFloat(input.instalmentAmount)
          );
          
          // **If loan has payments, adjust based on remaining amount**
          if (hasPayments) {
            const remainingAmount = parseFloat(input.loanAmount) - parseFloat(existingLoan.amountRepaid);
            updateData.paidOffInstalment = remainingAmount > 0 ? 
              Math.ceil(remainingAmount / parseFloat(input.instalmentAmount)) : 0;
          } else {
            updateData.paidOffInstalment = newPaidOffInstalment;
          }
        }

        // **Update the loan record**
        await Loan.update(updateData, {
          where: { 
            uuid: uuid, 
            organizationUuid 
          },
          transaction
        });

        // **Check if loan payments need to be recalculated**
        if (hasPayments && (
          parseFloat(input.loanAmount) !== parseFloat(existingLoan.loanAmount) ||
          parseFloat(input.instalmentAmount) !== parseFloat(existingLoan.instalmentAmount)
        )) {
          // **Update related loan payments if necessary**
          await this.updateLoanPaymentSchedule(uuid, updateData, transaction);
        }

        await transaction.commit();
        return "Loan updated successfully";

      } else {
        // **CREATE MODE: Create new loan**
        const newLoanData = {
          ...input,
          organizationUuid,
          loanNumber: generateLoanNumber(),
          amountRepaid: 0,
          // **Calculate paidOffInstalment**
          paidOffInstalment: input.loanAmount && input.instalmentAmount && parseFloat(input.instalmentAmount) > 0 ? 
            Math.ceil(parseFloat(input.loanAmount) / parseFloat(input.instalmentAmount)) : 1
        };

        await Loan.create(newLoanData, { transaction });
        await transaction.commit();
        return "Loan created successfully";
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteLoan(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const loanData = await Loan.findOne({
        where: { 
          uuid, 
          organizationUuid 
        },
        transaction
      });

      if (!loanData) {
        await transaction.rollback();
        throw new Error('Loan not found');
      }

      // **2. Check business rules - prevent deletion if loan has payments**
      const existingPayments = await LoanPayment.findAll({
        where: {
          loanUuid: uuid,
          organizationUuid
        },
        transaction
      });

      if (existingPayments.length > 0) {
        await transaction.rollback();
        throw new Error('Cannot delete loan that has payment records. Please contact administrator.');
      }

      // **3. Check if loan amount has been repaid**
      const totalRepaid = parseFloat(loanData.amountRepaid || 0);
      if (totalRepaid > 0) {
        await transaction.rollback();
        throw new Error(`Cannot delete loan with repayment history. Amount repaid: ${totalRepaid}`);
      }

      // **4. Delete related records first (if any)**
      await sequelize.models.LoanPause?.destroy({
        where: {
          loanUuid: uuid,
          organizationUuid
        },
        transaction
      });

      // **5. Delete the main loan record**
      const deletedCount = await Loan.destroy({
        where: {
          uuid,
          organizationUuid
        },
        transaction
      });

      if (deletedCount === 0) {
        await transaction.rollback();
        throw new Error('Failed to delete loan');
      }

      await transaction.commit();
      
      return "Loan deleted successfully"
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createLoanName(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLoan(input)
        .withName()
        // .withPerquisiteRate()
        .build()

      const lowerCaseName = input.name.trim().toLowerCase();
      const existingLoanName = await LoanName.findOne({
        where: {
          name: lowerCaseName,
          organizationUuid
        },
        transaction
      })
      if(existingLoanName){
        throw new Throw()
          .customCode(400)
          .customMessage(`Loan name with name ${input.name} already exist`)
          .build()
      }
      await LoanName.create({
        ...input,
        name: lowerCaseName,
        organizationUuid
      }, { transaction })

      await transaction.commit()
      return "success create loan name"
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  static async createPauseLoan(input, organizationUuid, loanUuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingPause = await LoanPause.findOne({
        where: {
          loanUuid,
          organizationUuid,
          status: ['pending', 'active'],
        },
        transaction
      });

      if (existingPause) {
        await existingPause.update({
          pauseInstalment: input.pauseInstalment,
          pauseDate: input.pauseInstalment === "immediately" ? null : input.pauseDate,
          resumeDate: input.resumeDate,
          reason: input.reason,
          status: 'active',
          updated_at: new Date()
        }, { transaction });
      } else {
        await LoanPause.create({
          organizationUuid,
          loanUuid,
          pauseInstalment: input.pauseInstalment,
          pauseDate: input.pauseInstalment === "immediately" ? null : input.pauseDate,
          resumeDate: input.resumeDate,
          reason: input.reason,
          status: 'active'
        }, { transaction });
      }

      await transaction.commit();
      return "success create Pause Loan";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = Serviceloan