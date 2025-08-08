class Response {
  response;
  constructor(data) {
    this.response = {
      code: 200,
      message: 'Success',
      data
    }
  }

  customCode(code = 200) {
    this.response.code = code
    return this
  }

  customMessage(message = "Success") {
    this.response.message = message
    return this
  }

  build(res) {
    res.status(this.response.code).json(this.response)
  }
}

class Throw {
  err;
  constructor() {
    this.err = {
      code: 500,
      name: "Custom",
      message: "Internal Server Error"
    }
  }

  customCode(code = 500) {
    this.err.code = code
    return this
  }

  customMessage(message = "Internal Server Error") {
    this.err.message = message
    return this
  }

  build() {
    return {
      ...this.err
    }
  }
}

class List {
  response;
  constructor(data) {
    this.response = {
      page: 1,
      totalData: 0,
      totalPage: 1,
      list: data
    }
  }

  customPage(page = 1) {
    this.response.page = page
    return this
  }

  customTotalData(totalData = 0) {
    this.response.totalData = totalData
    return this
  }

  customTotalPage(totalPage = 1) {
    this.response.totalPage = totalPage
    return this
  }

  withOverview(input) {
    this.response.overview = input
    return this
  }

  build() {
    return {
      ...this.response
    }
  }
}

module.exports = {
  Response,
  Throw,
  List
}