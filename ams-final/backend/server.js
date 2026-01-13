const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt'); // For password hashing
const jwt = require('jsonwebtoken'); // For generating tokens
const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.json());
app.use(cors());

// MySQL Database Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'abkbabar',
  database: 'ams', // Database name
  port:3306,
});

const SECRET_KEY = 'abkbabar'; 

db.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

 // Admin Signup
app.post('/admin-signup', async (req, res) => {
  const { adminName, adminEmail, adminPassword } = req.body;

  // Check for missing fields
  if (!adminName || !adminEmail || !adminPassword) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  try {
    // Hash the password
    const hashedPassword =  await bcrypt.hash(adminPassword, 10);

    // Insert into database
   await db.execute('INSERT INTO admin (name, email, password) VALUES (?, ?, ?)', [
      adminName,
      adminEmail,
      hashedPassword,
    ]);

    res.status(201).json({ message: 'Admin registered successfully.' });
  } catch (error) {
    // Handle duplicate entry error
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email already exists.' });
    }
    // Log and respond to other errors
    console.error('Error registering admin:', error);
    res.status(500).json({ message: 'Error registering admin.' });
  }
});


// Admin Login
app.post('/admin-login', (req, res) => {
  // const adminName = req.params.name;
  const { loginEmail, loginPassword } = req.body;
 
  if (!loginEmail || !loginPassword) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  // Check if admin exists
  const query = 'SELECT * FROM admin WHERE email = ?';
  db.query(query, [loginEmail], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Error processing request.' });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const admin = results[0];

    // Compare passwords
    bcrypt.compare(loginPassword, admin.password, (err, isMatch) => {
      if (err) {
        console.error('Error comparing passwords:', err);
        return res.status(500).json({ message: 'Error processing request.' });
      }

      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials.' });
      }

      // Generate JWT token
      const token = jwt.sign({ id: admin.id, email: admin.email }, SECRET_KEY, { expiresIn: '1h' });
      res.status(200).json({ message: 'Login successful.', token, adminName: admin.name });
    });
  });
});


// teacher login
app.post("/teacher-login", (req, res) => {
  const { teacher_name, teacher_password } = req.body;

  if (!teacher_name || !teacher_password) {
    return res.status(400).json({ message: "Please provide both teacher name and password." });
  }

  const query = "SELECT * FROM teachers WHERE teacher_name = ?";
  db.query(query, [teacher_name], (err, results) => {
    if (err) {
      console.error("Error fetching teacher from database:", err);
      return res.status(500).json({ message: "Internal server error." });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid teacher name or password." });
    }

    const teacher = results[0];

    if (teacher_password === teacher.teacher_password) { // If plain text passwords are stored
      return res.status(200).json({
        message: "Login successful!",
        teacherId: teacher.id,
        teacherName: teacher.teacher_name,
      });
    } else {
      return res.status(401).json({ message: "Invalid teacher name or password." });
    }
    // });
  });
});
 
// student login

app.post("/student-login", (req, res) => {
  const { student_name, student_password } = req.body;

  if (!student_name || !student_password) {
    return res.status(400).json({ message: "Please provide both teacher name and password." });
  }

  const query = "SELECT * FROM students WHERE student_name = ?";
  db.query(query, [student_name], (err, results) => {
    if (err) {
      console.error("Error fetching student from database:", err);
      return res.status(500).json({ message: "Internal server error." });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid student name or password." });
    }

    const student = results[0];

    if (student_password === student.student_password) { // If plain text passwords are stored
      return res.status(200).json({
        message: "Login successful!",
        studentId: student.id,
        studentName: student.student_name,
      });
    } else {
      return res.status(401).json({ message: "Invalid student name or password." });
    }
    // });
  });
});

// Fetch courses assigned to a specific teacher
app.get('/teacher/courses/:teacher_id', (req, res) => {
  const teacherId = req.params.teacher_id;
  const query = `
    SELECT c.course_id, c.course_name 
    FROM course c
    JOIN teacher_courses tc ON c.course_id = tc.course_id
    WHERE tc.teacher_id = ?
  `;
  db.query(query, [teacherId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Fetch students enrolled in a course
app.get('/course/students/:course_id', (req, res) => {
  const courseId = req.params.course_id;
    const teacherId = req.query.teacher_id; // Passed as a query parameter

    // SQL query
    const query = `
        SELECT 
            s.id AS student_id, 
            s.student_name
        FROM 
            students s
        JOIN 
            student_courses sc ON s.id = sc.student_id
        WHERE 
            sc.course_id = ? AND sc.teacher_id = ?;
    `;
    db.query(query, [courseId, teacherId], (err, results) => {
      if (err) {
          console.error('Database error:', err.message);
          return res.status(500).json({ error: 'Failed to fetch students' });
      }

      if (results.length === 0) {
          return res.status(404).json({ message: 'No students found for the selected course' });
      }

      res.json(results);
  });
});

// fetch student courses
app.get('/courses/:student_id', (req, res) => {
  const studentId = req.params.student_id;

  const query = `
    SELECT c.course_id, c.course_name
    FROM course c
    JOIN student_courses sc ON c.course_id = sc.course_id
    WHERE sc.student_id = ?
  `;

  db.query(query, [studentId], (err, results) => {
    if (err) {
      console.error('Error fetching courses:', err.message);
      return res.status(500).json({ error: 'Failed to fetch courses' });
    }
    res.json({ courses: results });
  });
});
// Save Attendance
app.post('/attendance/save', (req, res) => {
  const { courseId, date, attendance } = req.body;

  if (!courseId || !date || !attendance || attendance.length === 0) {
      return res.status(400).json({ message: 'Invalid input' });
  }

  const values = attendance.map((entry) => [
      entry.studentId,
      courseId,
      date,
      entry.isPresent,
  ]);

  const query = `
      INSERT INTO attendance (student_id, course_id, attendance_date, is_present)
      VALUES ?
      ON DUPLICATE KEY UPDATE is_present = VALUES(is_present)
  `;

  db.query(query, [values], (err) => {
      if (err) {
          console.error('Error saving attendance:', err);
          return res.status(500).json({ message: 'Error saving attendance' });
      }
      res.json({ message: 'Attendance saved successfully!' });
  });
});


app.get('/attendance/progress/:studentId/:courseId', (req, res) => {
  const { studentId, courseId } = req.params;
  console.log('studentId:', studentId);
  console.log('selectedCourse:', courseId);
  const query = `
      SELECT DATE_FORMAT(attendance_date, '%Y-%m-%d') AS formatted_date, is_present
      FROM attendance
      WHERE student_id = ? AND course_id = ?
      ORDER BY attendance_date ASC
  `;

  db.query(query, [studentId, courseId], (err, results) => {
      if (err) {
          console.error('Error fetching attendance progress:', err);
          return res.status(500).json({ message: 'Error fetching attendance progress' });
      }

      // Calculate progress (e.g., percentage of days present)
      const totalDays = results.length;
      const presentDays = results.filter((record) => record.is_present).length;
      const attendanceProgress = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

      res.json({
          // progress: attendanceProgress,
          
          // records: results,
          records: results.map((record) => ({
          attendance_date: record.formatted_date,
          is_present: record.is_present === 1, // Convert to boolean for frontend clarity
        })),
      });
  });
});
// leave request
app.post('/leave-requests', (req, res) => {
  const { studentId, courseId, startDate, reason } = req.body;
  const formattedStartDate = new Date(startDate).toISOString().split('T')[0]; // Extract YYYY-MM-DD
  const query = `
    INSERT INTO leave_requests (student_id, course_id, start_date, reason)
    VALUES (?, ?, ?, ?)
  `;

  db.query(query, [studentId, courseId, formattedStartDate, reason], (error, result) => {
    if (error) {
      console.error('Error submitting leave request:', error);
      return res.status(500).json({ success: false, message: 'Failed to submit leave request' });
    }

    res.json({ success: true, message: 'Leave request submitted successfully' });
  });
});

// fetch leave rquest by teacher
app.get('/teacher/leave-requests/:teacherId', (req, res) => {
  const { teacherId } = req.params;

  const query = `
   
    SELECT lr.id, lr.reason, DATE_FORMAT(lr.start_date, '%Y-%m-%d') AS requestDate, LOWER(lr.status) AS status,
    s.student_name AS studentName, c.course_name AS courseName
    FROM leave_requests lr
    JOIN students s ON lr.student_id = s.id
    JOIN course c ON lr.course_id = c.course_id
    JOIN student_courses sc ON sc.course_id = c.course_id AND sc.student_id = lr.student_id
    WHERE sc.teacher_id = ?;
  `;
  // SELECT id, reason,DATE_FORMAT(start_date, '%Y-%m-%d') AS requestDate, status FROM leave_requests ;
  db.execute(query, [teacherId], (err, leaveRequests) => {
    if (err) {
      console.error('Error fetching leave requests:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(leaveRequests);
  });
});

// students my requests 

app.get('/student/leave-requests/:studentId', (req, res) => {
  const { studentId } = req.params;

  const query = `
    SELECT lr.id, lr.reason, DATE_FORMAT(lr.start_date, '%Y-%m-%d') AS requestDate,
    lr.status, c.course_name AS courseName
    FROM leave_requests lr
    JOIN course c ON lr.course_id = c.course_id
    WHERE lr.student_id = ?
  `;

  db.execute(query, [studentId], (error, results) => {
    if (error) {
      console.error('Error fetching student leave requests:', error);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(results);
    }
  });
});

// reject leave request
app.put('/leave-requests/:id/reject', (req, res) => {
  const { id } = req.params;

  const query = `UPDATE leave_requests SET status = 'rejected' WHERE id = ?`;

  db.query(query, [id], (error, results) => {
    if (error) {
      console.error('Error rejecting leave request:', error);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }

    // Check if any row was updated
    if (results.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    res.json({ success: true, message: 'Leave request rejected successfully' });
  });
});

// approve request
app.put('/leave-requests/:id/approve', (req, res) => {
  const { id } = req.params;

  const query = `UPDATE leave_requests SET status = 'approved' WHERE id = ?`;

  db.query(query, [id], (error, results) => {
    if (error) {
      console.error('Error approving leave request:', error);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }

    // Check if any row was updated
    if (results.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    res.json({ success: true, message: 'Leave request approved successfully' });
  });
});

// teacher leave request

app.post('/teacher/leave-request', (req, res) => {
  const { teacherId, startDate, reason } = req.body;

  if (!teacherId || !startDate || !reason) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  const query = 'INSERT INTO teacher_leave_requests (teacher_id, start_date, reason) VALUES (?, ?, ?)';
  const values = [teacherId, startDate, reason];

  db.query(query, values, (err, result) => {
    if (err) {
      console.error('Error submitting leave request:', err);
      return res.status(500).json({ message: 'Error submitting leave request.' });
    }

    res.status(201).json({ message: 'Leave request submitted successfully.', requestId: result.insertId });
  });
});


app.get('/teacher/teacher-leave/:teacherId', (req, res) => {
  const { teacherId } = req.params;
  console.log('Teacher ID:', teacherId); // Log the teacherId for debugging

  const query = `
    SELECT id, DATE_FORMAT(start_date, '%Y-%m-%d') AS requestTeacherDate, reason AS TeacherReason, IFNULL(status, 'pending') AS teacherStatus
    FROM teacher_leave_requests 
    WHERE teacher_id = ?
  `;
  
  db.query(query, [teacherId], (err, leaveRequestsTea) => {
    if (err) {
      console.error('Error fetching leave requests:', err);
      return res.status(500).json({ message: 'Error fetching leave requests.' });
    }

    console.log('Leave requests:', leaveRequestsTea); // Log the fetched data
    res.status(200).json(leaveRequestsTea);
  });
});

// admin check  requests
//tlr.start_date AS requestDate, 
// Fetch All Leave Requests for Admin
app.get('/admin/teacher-leave-requests', (req, res) => {
  const { teacherId} = req.params;
  const query = `
  SELECT 
    tlr.id, 
    tlr.teacher_id AS teacherId, 
    t.teacher_name AS teacherName, 
    DATE_FORMAT( tlr.start_date, '%Y-%m-%d') AS requestDate,
    tlr.reason, 
    tlr.status 
  FROM 
    teacher_leave_requests tlr
  JOIN 
    teachers t ON tlr.teacher_id = t.id;
`;

  db.query(query,[teacherId], (err, results) => {
    if (err) {
      console.error('Error fetching leave requests:', err);
      return res.status(500).json({ message: 'Error fetching leave requests.' });
    }
    res.status(200).json(results);
  });
});

// Approve Leave Request
app.put('/admin/leave-requests/:id/approve', (req, res) => {
  const { id } = req.params;
  const query = `UPDATE teacher_leave_requests SET status = 'approved' WHERE id = ?`;

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error approving leave request:', err);
      return res.status(500).json({ message: 'Error approving leave request.' });
    }
    res.status(200).json({ success: true });
  });
});

// Reject Leave Request
app.put('/admin/leave-requests/:id/reject', (req, res) => {
  const { id } = req.params;
  const query = `UPDATE teacher_leave_requests SET status = 'rejected' WHERE id = ?`;

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error rejecting leave request:', err);
      return res.status(500).json({ message: 'Error rejecting leave request.' });
    }
    res.status(200).json({ success: true });
  });
});

// POST Route to Add course
app.post('/add-course', (req, res) => {
  const { courseName, courseId } = req.body;

  if (!courseName || !courseId) {
    return res.status(400).send('Student Name and Password are required');
  }

  const sql = 'INSERT INTO course (course_name, course_id) VALUES (?, ?)';
  db.query(sql, [courseName, courseId], (err, result) => {
    if (err) {
      console.error('Error inserting data:', err);
      return res.status(500).send('Failed to add student');
    }
    res.status(200).send('Student added successfully');
  });
});

app.get('/courses', (req, res) => {
  const sql = 'SELECT course_name, course_id FROM course';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching courses:', err);
      return res.status(500).send('Failed to fetch courses');
    }
    res.status(200).json(results); // Send the courses as a JSON response
  });
});

// Fetch Available Courses (Unassigned)
app.get('/available-courses', (req, res) => {
  const query = `
    SELECT course_id AS courseId, course_name AS courseName
    FROM course
    WHERE course_id NOT IN (
      SELECT course_id FROM teacher_courses
    );
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching available courses:', err);
      return res.status(500).json({ message: 'Failed to fetch available courses' });
    }
    res.status(200).json(results);
  });
});

// Assign Teacher to Courses
app.post('/assign-teacher-courses', (req, res) => {
  const { teacherName, teacherPassword, selectedCourses } = req.body;

  if (!teacherName || !teacherPassword || !selectedCourses || selectedCourses.length === 0) {
    return res.status(400).json({ message: 'Teacher name, password, and at least one course are required' });
  }

  // Add the teacher to the `teachers` table
  const addTeacherSql = 'INSERT INTO teachers (teacher_name, teacher_password) VALUES (?, ?)';
  db.query(addTeacherSql, [teacherName, teacherPassword], (err, result) => {
    if (err) {
      console.error('Error inserting teacher:', err);
      return res.status(500).json({ message: 'Failed to add teacher' });
    }

    const teacherId = result.insertId;

    // Check if selected courses are already assigned
    const validationSql = `
      SELECT course_id FROM teacher_courses WHERE course_id IN (?);
    `;
    db.query(validationSql, [selectedCourses], (err, assignedCourses) => {
      if (err) {
        console.error('Error validating courses:', err);
        return res.status(500).json({ message: 'Failed to validate courses' });
      }

      if (assignedCourses.length > 0) {
        const assignedIds = assignedCourses.map((course) => course.course_id);
        return res.status(400).json({
          message: `Some selected courses are already assigned: ${assignedIds.join(', ')}`,
        });
      }

      // Map teacher to selected courses
      const mappingSql = 'INSERT INTO teacher_courses (teacher_id, course_id) VALUES ?';
      const mappings = selectedCourses.map((courseId) => [teacherId, courseId]);

      db.query(mappingSql, [mappings], (err) => {
        if (err) {
          console.error('Error mapping teacher to courses:', err);
          return res.status(500).json({ message: 'Failed to map teacher to courses' });
        }

        res.status(200).json({ message: 'Teacher assigned to courses successfully' });
      });
    });
  });
});

// assign student courses
app.post('/assign-student-courses', (req, res) => {
  const { studentName, studentPassword, selectedStudentCourses } = req.body;

  if (!studentName || !studentPassword || !selectedStudentCourses || selectedStudentCourses.length === 0) {
    return res.status(400).send('Student name, password, and at least one course are required');
  }

  const addStudentSql = 'INSERT INTO students (student_name, student_password) VALUES (?, ?)';
  db.query(addStudentSql, [studentName, studentPassword], (err, result) => {
    if (err) {
      console.error('Error inserting student:', err);
      return res.status(500).send('Failed to add student');
    }

    const studentId = result.insertId;

    const findTeachersSql = `
      SELECT course_id, teacher_id 
      FROM teacher_courses 
      WHERE course_id IN (?)
    `;
    db.query(findTeachersSql, [selectedStudentCourses], (err, teacherMappings) => {
      if (err) {
        console.error('Error finding teachers:', err);
        return res.status(500).send('Failed to map students to courses');
      }

      const courseStudentMappings = selectedStudentCourses.map((courseId) => {
        const teacherMapping = teacherMappings.find((tm) => tm.course_id === courseId);
        return [studentId, courseId, teacherMapping ? teacherMapping.teacher_id : null];
      });

      const mappingSql = `
        INSERT INTO student_courses (student_id, course_id, teacher_id) VALUES ?
      `;
      db.query(mappingSql, [courseStudentMappings], (err) => {
        if (err) {
          console.error('Error mapping student to courses:', err);
          return res.status(500).send('Failed to assign student to courses');
        }

        res.status(200).send('Student assigned to courses successfully');
      });
    });
  });
});


app.get('/all-enrollments', (req, res) => {
  const sql = `
    SELECT 
      c.course_id, c.course_name, 
      t.id AS teacher_id, t.teacher_name, 
      s.id AS student_id, s.student_name 
    FROM course c
    LEFT JOIN teacher_courses tc ON c.course_id = tc.course_id
    LEFT JOIN teachers t ON tc.teacher_id = t.id
    LEFT JOIN student_courses sc ON c.course_id = sc.course_id
    LEFT JOIN students s ON sc.student_id = s.id;
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching enrollments:', err);
      return res.status(500).send('Failed to fetch enrollments');
    }

    res.status(200).json(results);
  });
});

// DELETE a course and all its related data
app.delete('/admin/delete-course/:courseId', (req, res) => {
  const courseId = req.params.courseId;

  const deleteCourseSql = `
    DELETE FROM course WHERE course_id = ?;
  `;
  const deleteTeacherCoursesSql = `
    DELETE FROM teacher_courses WHERE course_id = ?;
  `;
  const deleteStudentCoursesSql = `
    DELETE FROM student_courses WHERE course_id = ?;
  `;
  const deleteAttendanceSql = `
    DELETE FROM attendance WHERE course_id = ?;
  `;

  db.query(deleteAttendanceSql, [courseId], (err) => {
    if (err) {
      console.error('Error deleting attendance:', err);
      return res.status(500).send('Failed to delete course attendance');
    }

    db.query(deleteStudentCoursesSql, [courseId], (err) => {
      if (err) {
        console.error('Error deleting student courses:', err);
        return res.status(500).send('Failed to delete student enrollments');
      }

      db.query(deleteTeacherCoursesSql, [courseId], (err) => {
        if (err) {
          console.error('Error deleting teacher courses:', err);
          return res.status(500).send('Failed to delete teacher assignments');
        }

        db.query(deleteCourseSql, [courseId], (err) => {
          if (err) {
            console.error('Error deleting course:', err);
            return res.status(500).send('Failed to delete course');
          }

          res.status(200).send('Course and related data deleted successfully');
        });
      });
    });
  });
});

// DELETE a teacher from a specific course
app.delete('/admin/delete-teacher/:teacherId/:courseId', (req, res) => {
  const { teacherId, courseId } = req.params;

  const deleteTeacherCourseSql = `
    DELETE FROM teacher_courses WHERE teacher_id = ? AND course_id = ?;
  `;

  db.query(deleteTeacherCourseSql, [teacherId, courseId], (err) => {
    if (err) {
      console.error('Error deleting teacher from course:', err);
      return res.status(500).send('Failed to remove teacher from course');
    }

    res.status(200).send('Teacher removed from course successfully');
  });
});

// DELETE a student from a specific course
app.delete('/admin/delete-student/:studentId/:courseId', (req, res) => {
  const { studentId, courseId } = req.params;

  const deleteStudentCourseSql = `
    DELETE FROM student_courses WHERE student_id = ? AND course_id = ?;
  `;
  const deleteAttendanceSql = `
    DELETE FROM attendance WHERE student_id = ? AND course_id = ?;
  `;

  db.query(deleteAttendanceSql, [studentId, courseId], (err) => {
    if (err) {
      console.error('Error deleting student attendance:', err);
      return res.status(500).send('Failed to remove student attendance');
    }

    db.query(deleteStudentCourseSql, [studentId, courseId], (err) => {
      if (err) {
        console.error('Error deleting student from course:', err);
        return res.status(500).send('Failed to remove student from course');
      }

      res.status(200).send('Student removed from course successfully');
    });
  });
});
// forgot  password admin
app.post('/admin/verify-email', (req, res) => {
  const { email } = req.body;

  db.execute('SELECT * FROM admin WHERE email = ?', [email], (error, results) => {
    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ success: false, message: 'Server error.', error: error.message });
    }

    if (results.length > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: 'Email not found.' });
    }
  });
});

app.put('/admin/reset-password', (req, res) => {
  const { email, password } = req.body;

  // Hash the password
  bcrypt.hash(password, 10, (hashError, hashedPassword) => {
    if (hashError) {
      console.error('Error hashing password:', hashError);
      return res.status(500).json({ success: false, message: 'Server error while hashing password.' });
    }

    db.execute(
      'UPDATE admin SET password = ? WHERE email = ?',
      [hashedPassword, email],
      (dbError, result) => {
        if (dbError) {
          console.error('Database error:', dbError);
          return res.status(500).json({ success: false, message: 'Server error while updating password.' });
        }

        if (result.affectedRows > 0) {
          res.json({ success: true, message: 'Password updated successfully.' });
        } else {
          res.status(404).json({ success: false, message: 'Email not found.' });
        }
      }
    );
  });
});



// Start the Server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
