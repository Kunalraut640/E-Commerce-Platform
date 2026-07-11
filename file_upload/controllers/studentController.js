import Student from "../models/studentModel.js";

export const createStudent = async (req, res) => {
  const { name, age, email } = req.body;

  const student = await Student.create({
    name,
    age,
    email,
  });

  res.status(201).json({
    success: true,
    student,
  });
};
