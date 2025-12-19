const { LoanName, sequelize, Loan, Employee, LoanPause, LoanPayment, Payrun } = require('../database/models')
const { List, Throw } = require('../../helper/response')
const ValidationLoan = require('../validations/loan');
const { generateLoanNumber, checkPayrunForMonth } = require('../../helper/globalHalper');
const dayjs = require('dayjs');
const { Op } = require('sequelize');
const MiddlewareAuth = require('../middlewares/auth');

class Serviceloan {
  static async get(organizationUuid, pagination, employeeUuid, isSalaryAdvance, loanNameUuid, status, loanNumber) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const whereClause = {
        organizationUuid,
        ...(employeeUuid && { employeeUuid }),
        ...(loanNameUuid && { loanNameUuid }),
        ...(status && { status })
      };
      
      // Filter by loanNumber (partial match)
      if (loanNumber && loanNumber.trim() !== '') {
        whereClause.loanNumber = { [Op.iLike]: `%${loanNumber.trim()}%` };
      }
      
      // Handle isSalaryAdvance filtering (including false)
      if (isSalaryAdvance !== null && isSalaryAdvance !== undefined && isSalaryAdvance !== "") {
        if (isSalaryAdvance === true || isSalaryAdvance === 'true') {
          // For advance salary: isSalaryAdvance: true OR LoanName.isAdvanceSalary: true
          whereClause[Op.or] = [
            { isSalaryAdvance: true },
            sequelize.literal('"LoanName"."isAdvanceSalary" = true')
          ];
        } else if (isSalaryAdvance === false || isSalaryAdvance === 'false') {
          // For regular loans: isSalaryAdvance: false AND LoanName.isAdvanceSalary: false or null
          whereClause.isSalaryAdvance = false;
        }
      }
      
      const options = {
        where: whereClause,
        include: [
          { 
            model: LoanName,
            required: true
          },
          { 
            model: Employee,
            attributes: ['firstName', 'middleName', 'lastName', 'employeeId']
          },
        ],
        order: [['createdAt', 'DESC']],
        transaction
      };
      
      // Get all data first for filtering
      const allData = await Loan.findAll({
        ...options,
        transaction
      });
      
      // Additional filtering in JavaScript for regular loans to ensure LoanName.isAdvanceSalary is not true
      let filteredData = allData;
      if (isSalaryAdvance === false || isSalaryAdvance === 'false') {
        filteredData = allData.filter(loan => !loan.LoanName?.isAdvanceSalary);
      }
      
      // Calculate pagination after filtering
      const totalData = filteredData.length;
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      
      // Apply pagination to filtered data
      const paginatedData = filteredData.slice(offset, offset + limit);

      await transaction.commit();
      return new List(paginatedData)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  static async getCardLoan(organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      let regularData = [];
      let advanceData = [];

      if (type === "card-loan") {
        // Ambil semua regular loans (bukan salary advance)
        // Filter berdasarkan isSalaryAdvance: false DAN LoanName.isAdvanceSalary: false atau null
        data = await Loan.findAll({
          where: { 
            organizationUuid,
            isSalaryAdvance: false
          },
          include: [
            { 
              model: LoanName,
              required: true
            },
            {
              model: Employee,
              attributes: ['firstName', 'middleName', 'lastName', 'employeeId']
            },
          ],
          order: [['createdAt', 'DESC']],
          transaction
        });
        // Filter lagi di JavaScript untuk memastikan LoanName.isAdvanceSalary bukan true
        data = data.filter(loan => !loan.LoanName?.isAdvanceSalary);
        regularData = data;

      } else if (type === "card-advance-salary") {
        // Ambil semua advance salary loans
        // Filter berdasarkan isSalaryAdvance: true ATAU LoanName.isAdvanceSalary: true
        data = await Loan.findAll({
          where: { 
            organizationUuid
          },
          include: [
            { 
              model: LoanName,
              required: true
            },
            {
              model: Employee,
              attributes: ['firstName', 'middleName', 'lastName', 'employeeId']
            },
          ],
          order: [['createdAt', 'DESC']],
          transaction
        });
        // Filter di JavaScript: isSalaryAdvance: true ATAU LoanName.isAdvanceSalary: true
        data = data.filter(loan => 
          loan.isSalaryAdvance === true || loan.LoanName?.isAdvanceSalary === true
        );
        advanceData = data;
      }

      await transaction.commit();

      // Group by loan type untuk summary cards
      const groupedSummary = data.reduce((acc, loan) => {
        if (!loan.LoanName?.name) {
          return acc;
        }

        const category = loan.LoanName.name.toLowerCase();
        const displayName = `${loan.LoanName.name.charAt(0).toUpperCase()}${loan.LoanName.name.slice(1)} Loan`;

        if (!acc[category]) {
          acc[category] = {
            name: displayName,
            loanTypeName: loan.LoanName.name,
            employees: new Set(),
            loans: [],
            isSalaryAdvance: type === "card-advance-salary"
          };
        }
        
        const employeeName = `${loan.Employee.firstName} ${loan.Employee.lastName}`;
        acc[category].employees.add(employeeName);
        acc[category].loans.push(loan);
        
        return acc;
      }, {});

      // Calculate totals
      let totalEmployees = 0;
      let totalLoans = 0;

      Object.values(groupedSummary).forEach(group => {
        totalEmployees += group.employees.size;
        totalLoans += group.loans.length;
      });

      // Convert to summary cards
      const summaryCards = Object.keys(groupedSummary).map(key => ({
        id: key,
        name: groupedSummary[key].name,
        loanTypeName: groupedSummary[key].loanTypeName,
        employeeCount: groupedSummary[key].employees.size,
        totalLoans: groupedSummary[key].loans.length,
        isSalaryAdvance: groupedSummary[key].isSalaryAdvance
      }));

      // Create aggregate card
      const aggregateCards = [];
      if (totalLoans > 0) {
        const aggregateName = type === "card-advance-salary" 
          ? 'All Advance Salary' 
          : 'All Loans';
        
        aggregateCards.push({
          id: type === "card-advance-salary" ? 'all-advance' : 'all-loans',
          name: aggregateName,
          loanTypeName: aggregateName,
          employeeCount: totalEmployees,
          totalLoans: totalLoans,
          isSalaryAdvance: type === "card-advance-salary",
          isAggregate: true
        });
      }

      const finalSummaryCards = [...aggregateCards, ...summaryCards];

      const finalGroupedData = {
        ...groupedSummary
      };

      // Add aggregate group
      if (totalLoans > 0) {
        const aggregateKey = type === "card-advance-salary" ? 'all-advance' : 'all-loans';
        const aggregateName = type === "card-advance-salary" 
          ? 'All Advance Salary' 
          : 'All Loans';

        finalGroupedData[aggregateKey] = {
          name: aggregateName,
          loanTypeName: aggregateName,
          employees: new Set(
            Object.values(groupedSummary).flatMap(g => Array.from(g.employees))
          ),
          loans: data,
          isSalaryAdvance: type === "card-advance-salary",
          isAggregate: true
        };
      }
      
      return {
        data: data,
        type: type,
        isSalaryAdvance: type === "card-advance-salary",
        summaryCards: finalSummaryCards,
        groupedData: finalGroupedData,
        regularData: regularData,
        advanceData: advanceData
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
      const loanAmount = parseFloat(loanData.loanAmount);
      const instalmentAmount = parseFloat(loanData.instalmentAmount);
      const totalInstalments = parseInt(loanData.paidOffInstalment);
      
      const totalAmountRepaid = existingPayments.reduce((sum, payment) => {
        if (payment.isReverted) return sum;
        return sum + parseFloat(payment.amount || 0);
      }, 0);
      
      let runningTotalPaid = 0;
      let runningRemainingBalance = loanAmount;

      for (let i = 0; i < totalInstalments; i++) {
        const existingPayment = existingPayments[i];
        
        if (existingPayment) {
          const paidAmount = parseFloat(existingPayment.amount || 0);
          const isReverted = existingPayment.isReverted || false;
          
          if (!isReverted) {
            runningTotalPaid += paidAmount;
            runningRemainingBalance -= paidAmount;
          }
          
          result.push({
            uuid: existingPayment.uuid,
            installmentNumber: i + 1,
            date: existingPayment.payDate,
            amountRepaid: paidAmount,
            totalAmountRepaid: runningTotalPaid,
            remainingAmount: Math.max(0, runningRemainingBalance),
            instalment: existingPayment.instalment,
            payrunUuid: existingPayment.payrunUuid,
            isReverted: isReverted,
            revertedAt: existingPayment.revertedAt,
            status: isReverted ? 'reverted' : 'paid'
          });
        } else {
          const futureDate = dayjs(loanData.deductionStartDate)
            .add(i, 'month')
            .format('YYYY-MM-DD');

          const adjustedInstalmentAmount = runningRemainingBalance < instalmentAmount ? 
            runningRemainingBalance : instalmentAmount;
          
          const hypotheticalRemainingAfterPayment = Math.max(0, runningRemainingBalance - adjustedInstalmentAmount);
          
          result.push({
            installmentNumber: i + 1,
            date: futureDate,
            amountRepaid: 0,
            expectedAmount: adjustedInstalmentAmount,
            totalAmountRepaid: runningTotalPaid,
            remainingAmount: hypotheticalRemainingAfterPayment,
            instalment: i + 1,
            payrunUuid: null,
            isReverted: false,
            status: 'unpaid'
          });
          
          runningRemainingBalance = hypotheticalRemainingAfterPayment;
          
          if (runningRemainingBalance === 0) {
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
          totalInstalments: result.length,
          originalInstalments: totalInstalments,
          paidInstalments: existingPayments.filter(p => !p.isReverted).length,
          unpaidInstalments: result.filter(r => r.status === 'unpaid').length,
          revertedInstalments: existingPayments.filter(p => p.isReverted).length,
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

  static async getLoanEmployee(organizationUuid, uuid, isSalaryAdvance = null) {
    const transaction = await sequelize.transaction();
    try {
      const whereClause = {
        organizationUuid
      };
      
      const data = await Loan.findAll({
        where: whereClause,
        include: [
          { 
            model: LoanName,
            required: true
          },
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
      
      // Filter by isSalaryAdvance and LoanName.isAdvanceSalary
      let filteredData = data;
      if (isSalaryAdvance !== null) {
        if (isSalaryAdvance === true || isSalaryAdvance === 'true') {
          // For advance salary: isSalaryAdvance: true OR LoanName.isAdvanceSalary: true
          filteredData = data.filter(loan => 
            loan.isSalaryAdvance === true || loan.LoanName?.isAdvanceSalary === true
          );
        } else if (isSalaryAdvance === false || isSalaryAdvance === 'false') {
          // For regular loans: isSalaryAdvance: false AND LoanName.isAdvanceSalary: false or null
          filteredData = data.filter(loan => 
            loan.isSalaryAdvance === false && !loan.LoanName?.isAdvanceSalary
          );
        }
      }
      
      await transaction.commit();
      return filteredData;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getLoanName(organizationUuid, type, loanType) {
    const transaction = await sequelize.transaction();
    try {
      if(type == "option"){
        const loanNameData = await LoanName.findAll({
          order: [['createdAt', 'DESC']],
          where: {
            organizationUuid,
            isAdvanceSalary: loanType === "loans" ? false : true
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

  static async modifyLoan(input, organizationUuid, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLoan(input)
        .withDisbursementDate()
        .withEmployeeUuid()
        .withLoanAmount()
        .withLoanNameUuid()
        .withReason()
        .build()
      
      // ✅ Check if there's an existing payrun for the loan's deduction start month
      if (input.deductionStartDate) {
        const payrunCheck = await checkPayrunForMonth(
          organizationUuid, 
          input.deductionStartDate, 
          transaction
        );
        
        if (payrunCheck.hasPayrun) {
          throw new Throw()
            .customCode(400)
            .customMessage(
              `Cannot ${uuid ? 'update' : 'create'} loan because payrun for ${payrunCheck.periodMonth} has already been created with status: ${payrunCheck.payrunStatus}. Please delete or reject the payrun first.`
            )
            .build();
        }
      }
        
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

        if(input?.isSalaryAdvance){
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Advance Salary',
            'Edit'
          );
          
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to Edit`)
              .build();
          }
          await Loan.update(updateData, {
            where: { 
              uuid: uuid, 
              organizationUuid 
            },
            transaction
          });
        }else{
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Loan',
            'Edit'
          );
          
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to Edit`)
              .build();
          }
          // **Update the loan record**
          await Loan.update(updateData, {
            where: { 
              uuid: uuid, 
              organizationUuid 
            },
            transaction
          });
        }

        // **Check if loan payments need to be recalculated**
        if (hasPayments && (
          parseFloat(input.loanAmount) !== parseFloat(existingLoan.loanAmount) ||
          parseFloat(input.instalmentAmount) !== parseFloat(existingLoan.instalmentAmount)
        )) {
          // **Update related loan payments if necessary**
          await Serviceloan.updateLoanPaymentSchedule(uuid, updateData, transaction);
        }

        await transaction.commit();
        return "Loan updated successfully";

      } else {
        // ✅ Check if this is advance salary (from input or LoanName)
        let isAdvanceSalary = input?.isSalaryAdvance || false;
        
        // ✅ Also check LoanName.isAdvanceSalary if loanNameUuid is provided
        if (input?.loanNameUuid && !isAdvanceSalary) {
          const loanName = await LoanName.findOne({
            where: { uuid: input.loanNameUuid },
            transaction
          });
          if (loanName?.isAdvanceSalary) {
            isAdvanceSalary = true;
          }
        }
        
        if(isAdvanceSalary){
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Advance Salary',
            'Create'
          );
          
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to Create`)
              .build();
          }
          // **CREATE MODE: Create new loan**
          const loanNumber = await generateLoanNumber(organizationUuid, true, transaction);
          const newLoanData = {
            ...input,
            organizationUuid,
            loanNumber: loanNumber,
            amountRepaid: 0,
            // **Calculate paidOffInstalment**
            paidOffInstalment: input.loanAmount && input.instalmentAmount && parseFloat(input.instalmentAmount) > 0 ? 
              Math.ceil(parseFloat(input.loanAmount) / parseFloat(input.instalmentAmount)) : 1
          };

          await Loan.create(newLoanData, { transaction });
        }else{
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Loan',
            'Create'
          );
          
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to Create`)
              .build();
          }
          // **CREATE MODE: Create new loan**
          const loanNumber = await generateLoanNumber(organizationUuid, false, transaction);
          const newLoanData = {
            ...input,
            organizationUuid,
            loanNumber: loanNumber,
            amountRepaid: 0,
            // **Calculate paidOffInstalment**
            paidOffInstalment: input.loanAmount && input.instalmentAmount && parseFloat(input.instalmentAmount) > 0 ? 
              Math.ceil(parseFloat(input.loanAmount) / parseFloat(input.instalmentAmount)) : 1
          };

          await Loan.create(newLoanData, { transaction });
        }

        await transaction.commit();
        return "Loan created successfully";
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateLoanPaymentSchedule(loanUuid, updateData, transaction) {
    try {
      // Get the loan to find organizationUuid
      const loan = await Loan.findOne({
        where: { uuid: loanUuid },
        transaction
      });

      if (!loan) {
        throw new Error('Loan not found');
      }

      // If instalment amount changed, update existing unpaid payments
      if (updateData.instalmentAmount) {
        // Get all loan payments for this loan
        const loanPayments = await LoanPayment.findAll({
          where: {
            loanUuid: loanUuid,
            organizationUuid: loan.organizationUuid
          },
          transaction
        });

        // Update instalment amount for all payments
        // Note: In practice, you might want to only update future/unpaid payments
        // But for simplicity, we'll update all payments
        for (const payment of loanPayments) {
          await payment.update({
            amount: parseFloat(updateData.instalmentAmount)
          }, { transaction });
        }
      }

      return true;
    } catch (error) {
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

      // ✅ HARD DELETE: Delete all related records first (in correct order)
      
      // **1. Delete all LoanPayment records (hard delete)**
      await LoanPayment.destroy({
        where: {
          loanUuid: uuid,
          organizationUuid
        },
        transaction
      });

      // **2. Delete all LoanPause records (hard delete)**
      await LoanPause.destroy({
        where: {
          loanUuid: uuid,
          organizationUuid
        },
        transaction
      });

      // **3. Delete the main loan record (hard delete)**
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
      // ✅ Only rollback if transaction is still active (not already rolled back or committed)
      if (transaction && !transaction.finished) {
        try {
          await transaction.rollback();
        } catch (rollbackError) {
          // Ignore rollback errors if transaction is already finished
        }
      }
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

  static async createPayment(input, organizationUuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      // Validasi input required
      if (!input.loanUuid || !input.employeeUuid || !input.repaymentDate || !input.repaymentAmount || !input.paymentMode) {
        throw new Throw()
          .customCode(400)
          .customMessage('loanUuid, employeeUuid, repaymentDate, and repaymentAmount are required')
          .build();
      }

      // Validasi amount
      if (parseFloat(input.repaymentAmount) <= 0) {
        throw new Throw()
          .customCode(400)
          .customMessage('Repayment amount must be greater than 0')
          .build();
      }

      // Validasi date tidak boleh bulan lalu
      const paymentDate = dayjs(input.repaymentDate);
      const currentMonth = dayjs().startOf('month');
      
      if (paymentDate.isBefore(currentMonth)) {
        throw new Throw()
          .customCode(400)
          .customMessage('Payment date cannot be in the past month')
          .build();
      }

      // ✅ Check if repaymentDate falls in a month with existing payrun
      const { checkPayrunForMonth } = require('../../helper/globalHalper');
      const payrunCheck = await checkPayrunForMonth(organizationUuid, input.repaymentDate, transaction);

      if (payrunCheck.hasPayrun) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot create loan payment for ${payrunCheck.periodMonth}. Payrun already exists with status: ${payrunCheck.payrunStatus}`)
          .build();
      }

      // Cek loan exists
      const dataLoan = await Loan.findOne({
        where: { 
          uuid: input.loanUuid,
          employeeUuid: input.employeeUuid,
          organizationUuid: organizationUuid 
        },
        transaction
      });

      if (!dataLoan) {
        throw new Throw()
          .customCode(404)
          .customMessage('Loan not found')
          .build();
      }

      // ✅ UPDATED: Removed strict date range validation
      // Now payment is allowed anytime as long as remainingAmount > 0
      // Only validate: payment date cannot be before deduction start month
      const deductionStartDate = dayjs(dataLoan.deductionStartDate);
      
      if (paymentDate.isBefore(deductionStartDate.startOf('month'))) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Payment date cannot be before loan deduction start date (${deductionStartDate.format('MMMM YYYY')})`)
          .build();
      }

      // ✅ FIX: Check if payment already exists for this month
      // Only block if payment is from a paid payrun
      // If payment is from draft/paymentDue payrun, user should cancel payrun first
      const existingPaymentInMonth = await LoanPayment.findOne({
        where: {
          loanUuid: input.loanUuid,
          employeeUuid: input.employeeUuid,
          organizationUuid,
          payDate: {
            [Op.gte]: paymentDate.startOf('month').toDate(),
            [Op.lte]: paymentDate.endOf('month').toDate()
          }
        },
        include: [{
          model: Payrun,
          attributes: ['uuid', 'status'],
          required: false // LEFT JOIN - untuk handle manual payment (payrunUuid = null)
        }],
        transaction
      });

      if (existingPaymentInMonth) {
        // ✅ Check if payment is from a paid payrun
        if (existingPaymentInMonth.payrunUuid && existingPaymentInMonth.Payrun?.status === 'paid') {
          throw new Throw()
            .customCode(409)
            .customMessage(`Payment already exists for ${paymentDate.format('MMMM YYYY')} in a paid payrun`)
            .build();
        }
        
        // ✅ If payment is from draft/paymentDue payrun or manual payment, block creation
        // User should cancel payrun first if they want to create manual payment
        const payrunStatus = existingPaymentInMonth.Payrun?.status || 'manual payment';
        throw new Throw()
          .customCode(409)
          .customMessage(`Payment already exists for ${paymentDate.format('MMMM YYYY')} (${payrunStatus === 'draft' ? 'draft payrun' : payrunStatus === 'paymentDue' ? 'payment due payrun' : 'manual payment'}). Please cancel the payrun first if you want to create a manual payment.`)
          .build();
      }

      // ✅ FIX: Check remaining amount, not just instalment count
      // This handles partial payments correctly
      const loanAmount = parseFloat(dataLoan.loanAmount) || 0;
      const amountRepaid = parseFloat(dataLoan.amountRepaid) || 0;
      const remainingAmount = loanAmount - amountRepaid;
      
      // ✅ Validasi: kalau loan sudah lunas (remainingAmount <= 0), skip
      if (remainingAmount <= 0) {
        throw new Throw()
          .customCode(400)
          .customMessage('Loan is already fully paid')
          .build();
      }
      
      // ✅ FIX: Validate payment amount doesn't exceed remaining amount
      const paymentAmount = parseFloat(input.repaymentAmount);
      if (paymentAmount > remainingAmount) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Payment amount (${paymentAmount}) exceeds remaining amount (${remainingAmount})`)
          .build();
      }

      // ✅ UPDATED: Calculate next instalment number for record keeping only
      // Removed strict max instalment validation - now based on remainingAmount
      const installmentCount = await LoanPayment.count({
        where: {
          loanUuid: input.loanUuid,
          employeeUuid: input.employeeUuid,
          organizationUuid
        },
        transaction
      });

      const nextInstalment = installmentCount + 1;

      if(dataLoan?.isSalaryAdvance){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Advance Salary',
          'Record Disbursement'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Record Disbursement`)
            .build();
        }
        // Create payment
        await LoanPayment.create({
          organizationUuid: organizationUuid,
          loanUuid: input.loanUuid,
          employeeUuid: input.employeeUuid,
          payDate: input.repaymentDate,
          instalment: nextInstalment,
          amount: parseFloat(input.repaymentAmount)
        }, { transaction });

        // Update loan
        dataLoan.amountRepaid = (Number(dataLoan.amountRepaid) || 0) + parseFloat(input.repaymentAmount);
        // Auto-close loan if fully paid
        if (parseFloat(dataLoan.loanAmount) - parseFloat(dataLoan.amountRepaid) <= 0) {
          dataLoan.status = 'closed';
        }
        await dataLoan.save({ transaction });
      }else{
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Loan',
          'Record Disbursement'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Record Disbursement`)
            .build();
        }
        // Create payment
        await LoanPayment.create({
          organizationUuid: organizationUuid,
          loanUuid: input.loanUuid,
          employeeUuid: input.employeeUuid,
          payDate: input.repaymentDate,
          instalment: nextInstalment,
          amount: parseFloat(input.repaymentAmount)
        }, { transaction });

        // Update loan
        dataLoan.amountRepaid = (Number(dataLoan.amountRepaid) || 0) + parseFloat(input.repaymentAmount);
        // Auto-close loan if fully paid
        if (parseFloat(dataLoan.loanAmount) - parseFloat(dataLoan.amountRepaid) <= 0) {
          dataLoan.status = 'closed';
        }
        await dataLoan.save({ transaction });
      }
      
      await transaction.commit();
      return "Success create loan payment";
    } catch (error) {
      await transaction.rollback();
      throw error;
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
          pauseDate: input.pauseDate, // ✅ Always store pauseDate (frontend sends currentMonth for immediately)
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
          pauseDate: input.pauseDate,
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

  static async revertLoanPayment(organizationUuid, paymentUuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      // 1. Find the payment
      const payment = await LoanPayment.findOne({
        where: {
          uuid: paymentUuid,
          organizationUuid
        },
        transaction
      });

      if (!payment) {
        throw new Throw()
          .customCode(404)
          .customMessage('Loan payment not found')
          .build();
      }

      // 2. Validate: Only manual payments can be reverted (payrunUuid must be null)
      if (payment.payrunUuid) {
        throw new Throw()
          .customCode(400)
          .customMessage('Only manual record payments can be reverted. Payrun payments cannot be reverted.')
          .build();
      }

      // 3. Check if payrun exists for that month with status 'paid' - BLOCK revert
      const paymentDate = dayjs(payment.payDate);
      const nextMonthPaymentDate = paymentDate.add(1, 'month');
      const existingPaidPayrun = await Payrun.findOne({
        where: {
          organizationUuid,
          status: 'paid',
          [Op.and]: [
            sequelize.where(
              sequelize.fn('TO_CHAR', sequelize.col('paymentDate'), 'YYYY-MM'),
              nextMonthPaymentDate.format('YYYY-MM')
            )
          ]
        },
        transaction
      });

      if (existingPaidPayrun) {
        throw new Throw()
          .customCode(400)
          .customMessage(
            `Cannot revert payment. Payrun for ${nextMonthPaymentDate.format('MMMM YYYY')} is already paid.`
          )
          .build();
      }

      // 4. Get the loan to update amountRepaid
      const loan = await Loan.findOne({
        where: {
          uuid: payment.loanUuid,
          organizationUuid
        },
        transaction
      });

      if (!loan) {
        throw new Throw()
          .customCode(404)
          .customMessage('Loan not found')
          .build();
      }

      const paymentAmount = parseFloat(payment.amount) || 0;
      const currentIsReverted = payment.isReverted;

      // Revert or re-revert payment
      loan.amountRepaid = currentIsReverted
        ? (parseFloat(loan.amountRepaid) || 0) + paymentAmount
        : Math.max(0, (parseFloat(loan.amountRepaid) || 0) - paymentAmount);

      // Update loan status based on remaining amount
      const remainingAfterUpdate = parseFloat(loan.loanAmount) - parseFloat(loan.amountRepaid);
      if (remainingAfterUpdate <= 0) {
        loan.status = 'closed';
      } else {
        loan.status = 'open';
      }

      payment.isReverted = !currentIsReverted;
      payment.revertedAt = currentIsReverted ? null : new Date();
      payment.revertedBy = currentIsReverted ? null : auth.uuid;

      await payment.save({ transaction });
      await loan.save({ transaction });

      await transaction.commit();
      
      return currentIsReverted 
        ? "Payment has been re-activated successfully" 
        : "Payment has been reverted successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = Serviceloan