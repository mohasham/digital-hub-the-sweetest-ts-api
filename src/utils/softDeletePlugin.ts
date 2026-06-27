import { Schema } from 'mongoose';

export function softDeletePlugin(schema: Schema) {
  schema.statics.softDelete = function (filter: any) {
    return this.findOneAndUpdate(
      { ...filter, deleted_at: null },
      { deleted_at: new Date() },
      { new: true }
    );
  };

  schema.statics.restore = function (filter: any) {
    return this.findOneAndUpdate(
      { ...filter, deleted_at: { $ne: null } },
      { deleted_at: null },
      { new: true }
    );
  };
}