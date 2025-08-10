const { State } = require('../database/models')

class ServiceState {

  static async get(countryId) {
    try {
      const state = await State.findAll({
        where: {
          country_id:countryId
        }
      })
      return state
    } catch (error) {
      throw error
    }
  }
}

module.exports = ServiceState