class Request {
  request;
  constructor(input = {}) {
    this.request = input
  }

  generateLimitPageOffset({
    limit,
    page
  }) {
    this.request.limit = limit && !isNaN(limit) ? Number(limit) : undefined
    this.request.page = page && !isNaN(page) ? Number(page) : 1
    this.request.offset = this.request.limit ?
      this.request.limit * (this.request.page - 1) : 0
    return this
  }

  build() {
    return {
      ...this.request
    }
  }
}

module.exports = {
  Request
}