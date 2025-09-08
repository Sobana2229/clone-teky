'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryDetails', 'projectAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'projectAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'projectAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'foodAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'foodAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'foodAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'holidayAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'holidayAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'holidayAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'entertainmentAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'entertainmentAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'entertainmentAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'foodCouponPercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'foodCouponMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'foodCouponAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'researchAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'researchAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'researchAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'booksAndPeriodicalsAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'booksAndPeriodicalsAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'booksAndPeriodicalsAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'fuelAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'fuelAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'fuelAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'driverAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'driverAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'driverAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'leaveTravelAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'leaveTravelAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'leaveTravelAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'vehicleMaintenanceAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'vehicleMaintenanceAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'vehicleMaintenanceAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'telephoneAndInternetAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'telephoneAndInternetAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'telephoneAndInternetAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryDetails', 'telephoneAndInternetAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'telephoneAndInternetAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'telephoneAndInternetAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'vehicleMaintenanceAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'vehicleMaintenanceAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'vehicleMaintenanceAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'leaveTravelAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'leaveTravelAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'leaveTravelAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'driverAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'driverAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'driverAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'fuelAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'fuelAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'fuelAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'booksAndPeriodicalsAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'booksAndPeriodicalsAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'booksAndPeriodicalsAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'researchAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'researchAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'researchAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'foodCouponPercentage');
    await queryInterface.removeColumn('SalaryDetails', 'foodCouponMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'foodCouponAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'entertainmentAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'entertainmentAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'entertainmentAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'holidayAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'holidayAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'holidayAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'foodAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'foodAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'foodAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'projectAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'projectAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'projectAllowanceAnnual');
  }
};
