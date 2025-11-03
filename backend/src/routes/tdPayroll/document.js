const route = require("express").Router();
const uploadHelper = require("../../../helper/uploadFile");
const ControllerDocument = require("../../controllers/document");
const MiddlewareAuth = require("../../middlewares/auth");
const uploadDocument = uploadHelper("", "uploads", null, false, false, true);

route.post('/:type', ControllerDocument.modify);
route.get('/:type', ControllerDocument.get);
route.get(
  "/:type/all-files",
  ControllerDocument.getAllDocuments
);
route.put('/:type/:uuid', ControllerDocument.modify);
route.delete('/:type/:uuid', ControllerDocument.delete);
route.post(
  "/:type/:uuid/upload",
  MiddlewareAuth.casl("Document", "Upload"),
  uploadDocument.single("file"),
  ControllerDocument.modifyDocument
);
route.get(
  "/:type/:uuid/files",
  ControllerDocument.getDocumentList
);

route.delete(
  "/:type/:uuid/files/:fileName",
  ControllerDocument.deleteDocument
);

module.exports = route;
