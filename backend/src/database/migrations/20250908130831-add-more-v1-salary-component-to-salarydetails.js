'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryDetails', 'transportAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'transportAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'transportAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'helperAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'helperAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'helperAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'travellingAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'travellingAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'travellingAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'uniformAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'uniformAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'uniformAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'dailyAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'dailyAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'dailyAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'cityCompensatoryAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'cityCompensatoryAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'cityCompensatoryAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'overtimeAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'overtimeAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'overtimeAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'telephoneAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'telephoneAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'telephoneAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'fixedMedicalAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'fixedMedicalAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'fixedMedicalAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryDetails', 'transportAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'transportAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'transportAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'helperAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'helperAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'helperAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'travellingAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'travellingAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'travellingAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'uniformAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'uniformAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'uniformAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'dailyAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'dailyAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'dailyAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'cityCompensatoryAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'cityCompensatoryAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'cityCompensatoryAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'overtimeAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'overtimeAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'overtimeAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'telephoneAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'telephoneAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'telephoneAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'fixedMedicalAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'fixedMedicalAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'fixedMedicalAllowanceAnnual');
  }
};
