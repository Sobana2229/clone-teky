'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // ✅ Add absent column (manual override value)
      await queryInterface.addColumn(
        'PayrunEmployeeSummaries', 
        'absent', 
        {
          type: Sequelize.DECIMAL
        },
        { transaction }
      );

      // ✅ Add originalAbsent column (immutable original value)
      await queryInterface.addColumn(
        'PayrunEmployeeSummaries', 
        'originalAbsent', 
        {
          type: Sequelize.DECIMAL
        },
        { transaction }
      );

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.removeColumn('PayrunEmployeeSummaries', 'absent', { transaction });
      await queryInterface.removeColumn('PayrunEmployeeSummaries', 'originalAbsent', { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};
