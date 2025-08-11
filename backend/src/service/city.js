const message = require('../constants/message')
const { City } = require('../database/models')
const { List, Throw } = require('../../helper/response')

class ServiceCity {
  static async get(stateId) {
    try {
      const city = await City.findAll({
        where: {
          state_id: stateId
        }
      })
      return city
    } catch (error) {
      throw error
    }
  }
}

module.exports = ServiceCity