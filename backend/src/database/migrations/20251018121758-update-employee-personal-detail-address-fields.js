'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.transaction(async (transaction) => {
      // Remove columns
      await queryInterface.removeColumn('EmployeePersonalDetails', 'pinCode', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'cityId', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'stateId', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'permanentDistrict', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'permanentCountry', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'presentDistrict', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'presentCountry', { transaction });

      await queryInterface.addColumn('EmployeePersonalDetails', 'permanentCityUuid', {
        type: Sequelize.INTEGER,
        references: {
          model: "Cities",
          key: "id"
        }
      }, { transaction });
      await queryInterface.addColumn('EmployeePersonalDetails', 'permanentStateUuid', {
        type: Sequelize.INTEGER,
        references: {
          model: "States",
          key: "id"
        }
      }, { transaction });
      await queryInterface.addColumn('EmployeePersonalDetails', 'permanentCountryUuid', {
        type: Sequelize.INTEGER,
        references: {
          model: "Countries",
          key: "id"
        }
      }, { transaction });

      await queryInterface.addColumn('EmployeePersonalDetails', 'presentCityUuid', {
        type: Sequelize.INTEGER,
        references: {
          model: "Cities",
          key: "id"
        }
      }, { transaction });
      await queryInterface.addColumn('EmployeePersonalDetails', 'presentStateUuid', {
        type: Sequelize.INTEGER,
        references: {
          model: "States",
          key: "id"
        }
      }, { transaction });
      await queryInterface.addColumn('EmployeePersonalDetails', 'presentCountryUuid', {
        type: Sequelize.INTEGER,
        references: {
          model: "Countries",
          key: "id"
        }
      }, { transaction });

      await queryInterface.addColumn('Employees', 'workPhone1PhoneCode', {
        type: Sequelize.STRING,
      }, { transaction });
      await queryInterface.addColumn('Employees', 'workPhone1FlagIso', {
        type: Sequelize.STRING,
      }, { transaction });
      await queryInterface.addColumn('Employees', 'workPhone2PhoneCode', {
        type: Sequelize.STRING,
      }, { transaction });
      await queryInterface.addColumn('Employees', 'workPhone2FlagIso', {
        type: Sequelize.STRING,
      }, { transaction });

      await queryInterface.addColumn('EmployeePersonalDetails', 'personalMobilePhoneCode', {
        type: Sequelize.STRING,
      }, { transaction });
      await queryInterface.addColumn('EmployeePersonalDetails', 'personalMobileFlagIso', {
        type: Sequelize.STRING,
      }, { transaction });

      await queryInterface.addColumn('EmployeePersonalDetails', 'sameAsPresentAddress', {
        type: Sequelize.BOOLEAN,
      }, { transaction });
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.transaction(async (transaction) => {
      // Remove phone code columns from Employees table
      await queryInterface.removeColumn('Employees', 'workPhone1PhoneCode', { transaction });
      await queryInterface.removeColumn('Employees', 'workPhone1FlagIso', { transaction });
      await queryInterface.removeColumn('Employees', 'workPhone2PhoneCode', { transaction });
      await queryInterface.removeColumn('Employees', 'workPhone2FlagIso', { transaction });

      // Remove phone code columns from EmployeePersonalDetails
      await queryInterface.removeColumn('EmployeePersonalDetails', 'personalMobilePhoneCode', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'personalMobileFlagIso', { transaction });

      // Remove UUID/ID columns that were added in up
      await queryInterface.removeColumn('EmployeePersonalDetails', 'permanentCityUuid', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'permanentStateUuid', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'permanentCountryUuid', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'presentCityUuid', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'presentStateUuid', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'presentCountryUuid', { transaction });
      await queryInterface.removeColumn('EmployeePersonalDetails', 'sameAsPresentAddress', { transaction });

      // Add back old columns
      await queryInterface.addColumn('EmployeePersonalDetails', 'pinCode', {
        type: Sequelize.STRING,
      }, { transaction });
      
      await queryInterface.addColumn('EmployeePersonalDetails', 'cityId', {
        type: Sequelize.INTEGER,
      }, { transaction });
      
      await queryInterface.addColumn('EmployeePersonalDetails', 'stateId', {
        type: Sequelize.INTEGER,
      }, { transaction });
      
      await queryInterface.addColumn('EmployeePersonalDetails', 'permanentDistrict', {
        type: Sequelize.STRING,
      }, { transaction });
      
      await queryInterface.addColumn('EmployeePersonalDetails', 'permanentCountry', {
        type: Sequelize.STRING,
      }, { transaction });
      
      await queryInterface.addColumn('EmployeePersonalDetails', 'presentDistrict', {
        type: Sequelize.STRING,
      }, { transaction });
      
      await queryInterface.addColumn('EmployeePersonalDetails', 'presentCountry', {
        type: Sequelize.STRING,
      }, { transaction });
    });
  }
};
