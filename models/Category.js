const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    description: {
      type: String
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

CategorySchema.virtual('id').get(function () {
  return this._id.toHexString();
});

CategorySchema.virtual('categoryID').get(function () {
  return this._id.toHexString();
});

module.exports = mongoose.model('Category', CategorySchema);
