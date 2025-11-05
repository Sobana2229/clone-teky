if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { sequelize, StatutoryComponentSpk, EmployeePersonalDetail, Employee } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const ValidationStatutoryComponent = require('../validations/statutoryComponent');
const MiddlewareAuth = require('../middlewares/auth');

class ServiceStatutoryComponent {
  static async get(organizationsUuid, type, uuid = null, auth) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type == "spk"){
        if (uuid) {
          const checkEmployee = await Employee.findOne({
            where: {
              uuid: uuid,
              organizationUuid: organizationsUuid,
            },
            transaction,
          });

          if (!checkEmployee || checkEmployee?.citizenCategory == "Foreigner") {
            data = null;
          } else {
            data = await StatutoryComponentSpk.findOne({
              where: { organizationUuid: organizationsUuid },
              transaction,
            });

            if (!data) {
              throw new Throw()
                .customCode(404)
                .customMessage("SPK not found for this organization")
                .build();
            }

            data = {
              ...data.toJSON(),
              citizenCategory: checkEmployee.citizenCategory
            };
          }
        } else {
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Salary and Statutory Components',
            'Full Access'
          )

          if(!hasPermission) throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to view`)
              .build();
          data = await StatutoryComponentSpk.findOne({
            where: { organizationUuid: organizationsUuid },
            transaction,
          });

          if (!data) {
            throw new Throw()
              .customCode(404)
              .customMessage("SPK not found for this organization")
              .build();
          }
        }
      }

      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modifySpk(input, organizationsUuid, uuid = null, auth) {
    const transaction = await sequelize.transaction();
    try {
      // Validasi input
      new ValidationStatutoryComponent(input)
        .withTapAccountNo()
        .withScpAccountNo()
        .withDeductionCycle()
        .build();

      let message = "";

      if (uuid) {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Salary and Statutory Components',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        // ---- UPDATE ----
        const existing = await StatutoryComponentSpk.findOne({
          where: { uuid, organizationUuid: organizationsUuid },
          transaction,
        });

        if (!existing) {
          throw new Throw()
            .customCode(404)
            .customMessage(`SPK not found for this organization`)
            .build();
        }

        await StatutoryComponentSpk.update(input, {
          where: { uuid, organizationUuid: organizationsUuid },
          transaction,
        });

        message = "success update company tax";
      } else {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Salary and Statutory Components',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to create`)
            .build();
        // ---- CREATE ----
        const duplicate = await StatutoryComponentSpk.findOne({
          where: { organizationUuid: organizationsUuid },
          transaction,
        });

        if (duplicate) {
          throw new Throw()
            .customCode(409) // 409 Conflict
            .customMessage("SPK already exists for this organization")
            .build();
        }

        await StatutoryComponentSpk.create(
          { ...input, organizationUuid: organizationsUuid },
          { transaction }
        );

        message = "success create company tax";
      }

      await transaction.commit();
      return message;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}


module.exports = ServiceStatutoryComponent