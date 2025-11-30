import Supplier from "../models/supplierModel.js";

// GET all suppliers
export const getSuppliers = async (req, res) => {
  const suppliers = await Supplier.find().sort({ createdAt: -1 });
  res.json(suppliers);
};

// CREATE supplier
export const createSupplier = async (req, res) => {
  const supplier = await Supplier.create(req.body);
  res.json(supplier);
};

// UPDATE supplier
export const updateSupplier = async (req, res) => {
  const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(supplier);
};

// DELETE supplier
export const deleteSupplier = async (req, res) => {
  await Supplier.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};
