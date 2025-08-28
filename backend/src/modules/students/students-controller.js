const asyncHandler = require("express-async-handler");
const { getAllStudents, addNewStudent, getStudentDetail, setStudentStatus, updateStudent, deleteStudent } = require("./students-service");

const handleGetAllStudents = asyncHandler(async (req, res) => {
    const { name, className, section, roll } = req.query;
    const payload = { name, className, section, roll };
    
    const students = await getAllStudents(payload);
    
    res.status(200).json({
        success: true,
        message: "Students retrieved successfully",
        students: students
    });
});

const handleAddStudent = asyncHandler(async (req, res) => {
    const payload = req.body;
    
    const result = await addNewStudent(payload);
    
    res.status(201).json({
        success: true,
        message: result.message
    });
});

const handleUpdateStudent = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const payload = { ...req.body, id: parseInt(id) };
    
    const result = await updateStudent(payload);
    
    res.status(200).json({
        success: true,
        message: result.message
    });
});

const handleGetStudentDetail = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const student = await getStudentDetail(parseInt(id));
    
    res.status(200).json({
        success: true,
        message: "Student details retrieved successfully",
        data: student
    });
});

const handleStudentStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const reviewerId = req.user.id; // From JWT token
    
    const payload = {
        userId: parseInt(id),
        reviewerId,
        status: Boolean(status)
    };
    
    const result = await setStudentStatus(payload);
    
    res.status(200).json({
        success: true,
        message: result.message
    });
});

const handleDeleteStudent = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    await deleteStudent(parseInt(id));
    
    res.status(200).json({
        success: true,
        message: "Student deleted successfully"
    });
});

module.exports = {
    handleGetAllStudents,
    handleGetStudentDetail,
    handleAddStudent,
    handleStudentStatus,
    handleUpdateStudent,
    handleDeleteStudent,
};
