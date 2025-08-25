'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EmployeePersonalDetails', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      organizationUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Organizations",
          key: "uuid"
        }
      },
      employeeUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Employees",
          key: "uuid"
        }
      },
      nickname: {
        type: Sequelize.STRING
      },
      probationEndDate: {
        type: Sequelize.DATE
      },

      // Statutory Components
      spk: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },

      employmentType: {
        type: Sequelize.STRING,
        defaultValue: 'Permanent'
      },
      citizenshipCategory: {
        type: Sequelize.STRING,
        defaultValue: 'Local'
      },
      workPermitPassDetails: {
        type: Sequelize.STRING
      },
      employeeStatus: {
        type: Sequelize.STRING,
        defaultValue: 'Active'
      },
      dateOfExit: {
        type: Sequelize.DATE
      },
      systemRole: {
        type: Sequelize.STRING,
        defaultValue: 'Employee Self Service'
      },
      idType: {
        type: Sequelize.STRING,
        defaultValue: 'IC'
      },
      idNumber: {
        type: Sequelize.STRING
      },
      workPermitExpiry: {
        type: Sequelize.DATE
      },
      tapNo: {
        type: Sequelize.STRING
      },
      scpNo: {
        type: Sequelize.STRING
      },
      spkNo: {
        type: Sequelize.STRING
      },
      bankAccountHolder: {
        type: Sequelize.STRING
      },
      bankName: {
        type: Sequelize.STRING
      },
      bankBranch: {
        type: Sequelize.STRING
      },
      accountNumber: {
        type: Sequelize.STRING
      },

      // Personal Info
      dateOfBirth: {
        type: Sequelize.DATE
      },
      age: {
        type: Sequelize.INTEGER
      },
      maritalStatus: {
        type: Sequelize.STRING,
        defaultValue: 'Single'
      },
      residentialStatus: {
        type: Sequelize.STRING,
        defaultValue: 'Resident'
      },
      aboutMe: {
        type: Sequelize.TEXT
      },
      bloodGroup: {
        type: Sequelize.STRING
      },
      personalMobile: {
        type: Sequelize.STRING
      },
      personalEmail: {
        type: Sequelize.STRING
      },

      // Emergency Contact
      emergencyContactName: {
        type: Sequelize.STRING
      },
      emergencyContactRelationship: {
        type: Sequelize.STRING
      },
      emergencyContactMobile: {
        type: Sequelize.STRING
      },
      emergencyContactAddress: {
        type: Sequelize.STRING
      },

      // Present Address
      presentAddressLine1: {
        type: Sequelize.STRING
      },
      presentAddressLine2: {
        type: Sequelize.STRING
      },
      presentPostcode: {
        type: Sequelize.STRING
      },
      presentDistrict: {
        type: Sequelize.STRING
      },
      presentCountry: {
        type: Sequelize.STRING
      },

      // Permanent Address
      permanentAddressLine1: {
        type: Sequelize.STRING
      },
      permanentAddressLine2: {
        type: Sequelize.STRING
      },
      permanentPostcode: {
        type: Sequelize.STRING
      },
      permanentDistrict: {
        type: Sequelize.STRING
      },
      permanentCountry: {
        type: Sequelize.STRING
      },

      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('EmployeePersonalDetails');
  }
};
