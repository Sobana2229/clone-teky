'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { QueryTypes } = Sequelize;

    // Helper function to check table existence
    const tableExists = async (tableName) => {
      const result = await queryInterface.sequelize.query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ?",
        { replacements: [tableName], type: QueryTypes.SELECT }
      );
      return result.length > 0;
    };

    // Helper function to check column existence
    const columnExists = async (tableName, columnName) => {
      const result = await queryInterface.sequelize.query(
        "SELECT column_name FROM information_schema.columns WHERE table_name = ? AND column_name = ?",
        { replacements: [tableName, columnName], type: QueryTypes.SELECT }
      );
      return result.length > 0;
    };

    // Drop table AttendanceBreakTimeSlots if exists
    if (await tableExists('AttendanceBreakTimeSlots')) {
      await queryInterface.dropTable('AttendanceBreakTimeSlots');
    }

    // Remove column 'name' from AttendanceBreakApplicableShifts if exists
    if (await columnExists('AttendanceBreakApplicableShifts', 'name')) {
      await queryInterface.removeColumn('AttendanceBreakApplicableShifts', 'name');
    }

    // Add column 'shiftUuid' to AttendanceBreakApplicableShifts if not exists
    if (!(await columnExists('AttendanceBreakApplicableShifts', 'shiftUuid'))) {
      await queryInterface.addColumn('AttendanceBreakApplicableShifts', 'shiftUuid', {
        type: Sequelize.UUID,
        references: {
          model: "Shifts",
          key: "uuid"
        }
      });
    }

    // Remove columns from AttendanceBreaks
    const columnsToRemove = ['mode', 'allocateBreakTime', 'allowedDuration', 'automaticallyMarkBreaks'];
    for (const columnName of columnsToRemove) {
      if (await columnExists('AttendanceBreaks', columnName)) {
        await queryInterface.removeColumn('AttendanceBreaks', columnName);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const { QueryTypes } = Sequelize;

    // Helper function to check table existence
    const tableExists = async (tableName) => {
      const result = await queryInterface.sequelize.query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ?",
        { replacements: [tableName], type: QueryTypes.SELECT }
      );
      return result.length > 0;
    };

    // Helper function to check column existence
    const columnExists = async (tableName, columnName) => {
      const result = await queryInterface.sequelize.query(
        "SELECT column_name FROM information_schema.columns WHERE table_name = ? AND column_name = ?",
        { replacements: [tableName, columnName], type: QueryTypes.SELECT }
      );
      return result.length > 0;
    };

    // Create table AttendanceBreakTimeSlots if not exists
    if (!(await tableExists('AttendanceBreakTimeSlots'))) {
      await queryInterface.createTable('AttendanceBreakTimeSlots', {
        uuid: {
          allowNull: false,
          autoIncrement: false,
          primaryKey: true,
          type: Sequelize.UUID
        },
        organizationUuid: {
          type: Sequelize.UUID,
          allowNull: false,
          references: {
            model: "Organizations",
            key: "uuid"
          }
        },
        attendanceBreakUuid: {
          type: Sequelize.UUID,
          allowNull: false,
          references: {
            model: "AttendanceBreaks",
            key: "uuid"
          }
        },
        startTime: {
          type: Sequelize.TIME,
        },
        endTime: {
          type: Sequelize.TIME,
        },
        createdAt: {
          allowNull: false,
          type: Sequelize.DATE
        },
        updatedAt: {
          allowNull: false,
          type: Sequelize.DATE
        }
      });
    }

    // Remove column 'shiftUuid' from AttendanceBreakApplicableShifts if exists
    if (await columnExists('AttendanceBreakApplicableShifts', 'shiftUuid')) {
      await queryInterface.removeColumn('AttendanceBreakApplicableShifts', 'shiftUuid');
    }

    // Add column 'name' to AttendanceBreakApplicableShifts if not exists
    if (!(await columnExists('AttendanceBreakApplicableShifts', 'name'))) {
      await queryInterface.addColumn('AttendanceBreakApplicableShifts', 'name', {
        type: Sequelize.STRING
      });
    }

    // Add columns to AttendanceBreaks
    const columnsToAdd = [
      { name: 'mode', type: Sequelize.STRING },
      { name: 'allocateBreakTime', type: Sequelize.STRING },
      { name: 'allowedDuration', type: Sequelize.TIME },
      { name: 'automaticallyMarkBreaks', type: Sequelize.BOOLEAN, defaultValue: false }
    ];

    for (const column of columnsToAdd) {
      if (!(await columnExists('AttendanceBreaks', column.name))) {
        const columnDefinition = { type: column.type };
        if (column.defaultValue !== undefined) {
          columnDefinition.defaultValue = column.defaultValue;
        }
        await queryInterface.addColumn('AttendanceBreaks', column.name, columnDefinition);
      }
    }
  },
};