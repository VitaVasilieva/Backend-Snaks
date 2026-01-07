import Counter from "../models/counterModel.js";

export const getNextOrderNumber = async () => {
  const counter = await Counter.findOneAndUpdate(
    {
      name: "order",
    },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const formatNumber = counter.seq.toString().padStart(6, "0");
  return `ORD-${formatNumber}`;
};
