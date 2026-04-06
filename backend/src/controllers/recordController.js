import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';
import * as recordService from '../services/recordService.js';

export const createRecord = asyncHandler(async (req, res) => {
  const record = await recordService.createRecord(req.user, req.body);
  return sendSuccess(res, {
    message: 'Record created',
    data: { record: recordService.serializeRecord(record) },
    statusCode: HTTP_STATUS.CREATED,
  });
});

export const listRecords = asyncHandler(async (req, res) => {
  const result = await recordService.listRecords(req.user, req.query);
  return sendSuccess(res, {
    message: 'Records retrieved',
    data: result,
  });
});

export const updateRecord = asyncHandler(async (req, res) => {
  const record = await recordService.updateRecord(req.user, req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Record updated',
    data: { record: recordService.serializeRecord(record) },
  });
});

export const deleteRecord = asyncHandler(async (req, res) => {
  await recordService.softDeleteRecord(req.user, req.params.id);
  return sendSuccess(res, {
    message: 'Record deleted',
    data: null,
  });
});
