import { Schema } from 'mongoose';

export function auditPlugin(schema: Schema) {
  // Update a document and automatically stamp who modified it
  schema.statics.updateWithUser = function (filter: any, update: any, userId: any) {
    return this.findOneAndUpdate(
      { ...filter, deleted_at: null },
      { ...update, last_modified_by: userId },
      { new: true }
    );
  };

  // Soft delete: mark deleted_at instead of removing the document
  schema.statics.softDelete = function (filter: any, userId: any) {
    return this.findOneAndUpdate(
      { ...filter, deleted_at: null },
      { deleted_at: new Date(), last_modified_by: userId },
      { new: true }
    );
  };

  // Restore: clear deleted_at on a previously soft-deleted document
  schema.statics.restore = function (filter: any, userId: any) {
    return this.findOneAndUpdate(
      { ...filter, deleted_at: { $ne: null } },
      { deleted_at: null, last_modified_by: userId },
      { new: true }
    );
  };
}