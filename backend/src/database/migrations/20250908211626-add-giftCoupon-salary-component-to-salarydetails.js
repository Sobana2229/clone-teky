'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryDetails', 'giftCouponPercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'giftCouponMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'giftCouponAnnual', {
      type: Sequelize.DECIMAL,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryDetails', 'giftCouponPercentage');
    await queryInterface.removeColumn('SalaryDetails', 'giftCouponMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'giftCouponAnnual');
  }
};
