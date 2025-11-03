const message = require("../constants/message")
const ADMIN_ROLE_NAME = require("../constants/role")
const { User, Role, Permission, UserOrganizations, Employee, Organizations, EmployeeOrganizationInvitation, SenderEmailPreference, AdditionalUserInvitation, AdditionalUser } = require('../database/models')
const { verify } = require("../../helper/jwt")
const { Throw } = require("../../helper/response")

class MiddlewareAuth {
  static async authentication(req, _, next) {
    try {
      const { authorization } = req.headers;
      const { uuid } = await verify(MiddlewareAuth.getToken(authorization));
      if (!uuid) throw new Error();

      let account = await User.findByPk(uuid, {
        include: [
          { model: Role, as: "role" },
          { model: UserOrganizations, as: "organization" }
        ]
      });

      if (!account) {
        account = await Employee.findByPk(uuid, {
          include: [
            { model: Role, as: "role" },
            { model: Organizations, as: "organizationDetail" }
          ]
        });
      }

      if (!account) {
        account = await AdditionalUser.findByPk(uuid, {
          include: [
            { model: Role, as: "role" },
            { model: Organizations, as: "organizationDetail" }
          ]
        });
      }

      if (!account) throw new Error();

      // if (!account || account?.otp || account?.status === "inactive" || account?.role?.status === "inactive") {
      //   throw new Error()
      // }

      req.auth = {
        uuid: account.uuid,
        roleUuid: account.roleUuid,
        organizationsUuid: (account instanceof User)
          ? account?.organization?.organizationUuid
          : account?.organizationDetail?.uuid,
        type: account instanceof User
          ? "user"
          : account instanceof Employee
            ? "employee"
            : "additionalUser"
      };

      next();
    } catch (error) {
      next(
        new Throw()
          .customCode(401)
          .customMessage(message.invalid_token)
          .build()
      );
    }
  }

  static async authenticationInviteEmployee(req, _, next) {
    try {
      const { authorization } = req.headers
      const { uuid } = await verify(MiddlewareAuth.getToken(authorization))
      if (!uuid) throw new Error()
      const checkToken = await EmployeeOrganizationInvitation.findByPk(uuid, {
        include: [
          {
            model: Employee,
          }
        ]
      });
      if (!checkToken) throw new Error()
      const account = checkToken?.Employee
      req.auth = {
        uuid: account.uuid,
        roleUuid: account.roleUuid,
        organizationsUuid: account?.organization?.organizationUuid,
      }

      next()
    } catch (error) {
      next(
        new Throw()
          .customCode(401)
          .customMessage(message.invalid_token)
          .build()
      )
    }
  }

  static async authenticationInviteUser(req, _, next) {
    try {
      const { authorization } = req.headers
      const { uuid } = await verify(MiddlewareAuth.getToken(authorization))
      if (!uuid) throw new Error()
      const checkToken = await AdditionalUserInvitation.findByPk(uuid);
      if (!checkToken) throw new Error()
      const account = checkToken
      req.auth = {
        uuid: account.uuid,
        additionalUserUuid: account?.additionalUserUuid,
        organizationsUuid: account?.organization?.organizationUuid,
        employeeUuid: account?.employeeUuid,
      }

      next()
    } catch (error) {
      next(
        new Throw()
          .customCode(401)
          .customMessage(message.invalid_token)
          .build()
      )
    }
  }

  static async authenticationInviteSenderEmailPreference(req, _, next) {
    try {
      const { authorization } = req.headers
      const { uuid } = await verify(MiddlewareAuth.getToken(authorization))
      if (!uuid) throw new Error()
      const checkToken = await SenderEmailPreference.findByPk(uuid);
      if (!checkToken) throw new Error()
      req.auth = {
        uuid: checkToken.uuid,
        organizationsUuid: checkToken?.organizationUuid,
      }

      next()
    } catch (error) {
      next(
        new Throw()
          .customCode(401)
          .customMessage(message.invalid_token)
          .build()
      )
    }
  }

  static getToken(authorization) {
    try {
      if(!authorization)
        throw new Error()
      const token = authorization.split(" ")
      if((token.length !== 2) || (token?.[0] !== "Bearer") || (token?.[1] === "undefined"))
        throw new Error()

      return token[1]
    } catch (error) {
      throw new Throw()
        .customCode(401)
        .customMessage(message.invalid_token)
        .build()
    }
  }

  static async checkPermission(roleUuid, inputPath, inputPermission) {
    try {
      const role = await Role.findByPk(roleUuid, {
        include: [{
          model: Permission,
          as: "permissions"
        }],
        where: {
          status: "active"
        }
      })

      if(!role) return false
      if(role.name === "SUPER_ADMIN" || role.name === "ORGANIZATION_ADMIN") return true
      
      return role.permissions.some(
        (permission) => 
          (permission.name === "Full Access" || permission.name === inputPermission) && 
          permission.path === inputPath
      )
    } catch (error) {
      return false
    }
  }

  static casl(inputPath, inputPermission) {
    return async (req, _, next) => {
      try {
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          inputPath,
          inputPermission
        )

        if(!hasPermission) throw new Error()
        next()
      } catch (error) {
        next(
          new Throw()
            .customCode(403)
            .customMessage(`${message.forbidden} on ${inputPath}`)
            .build()
        )
      }
    }
  }
  
  static async adminOnly(req, _, next) {
    try {
      const role = await Role.findByPk(req.auth.roleUuid)
      if(!role) throw new Error()
      if(role.name === ADMIN_ROLE_NAME) return next()
      throw new Error()
    } catch (error) {
      next(
        new Throw()
          .customCode(403)
          .customMessage(message.forbidden)
          .build()
      )
    }
  }
}

module.exports = MiddlewareAuth