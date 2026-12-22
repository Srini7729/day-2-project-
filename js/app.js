/* Student Records Manager — client-side demo using localStorage */
const STORAGE_KEY = "week2_student_records";
const $ = (selector) => document.querySelector(selector);

function getStudents() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveStudents(students) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}
function nextId(students) {
  return students.length ? Math.max(...students.map(s => Number(s.id) || 0)) + 1 : 1;
}
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));
}
function showMessage(message, type = "success") {
  const box = $("#message");
  if (!box) return;
  box.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">${esc(message)}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>`;
}
function renderStudents() {
  const tbody = $("#studentRows");
  if (!tbody) return;
  const students = getStudents();
  const query = ($("#searchInput")?.value || "").trim().toLowerCase();
  const filtered = students.filter(s =>
    [s.name, s.email, s.course, s.department].some(v => String(v || "").toLowerCase().includes(query))
  );
  tbody.innerHTML = filtered.map(s => `<tr>
    <td>${esc(s.id)}</td><td>${esc(s.name)}</td><td>${esc(s.email)}</td>
    <td>${esc(s.course)}</td><td>${esc(s.department)}</td>
    <td class="text-nowrap">
      <a class="btn btn-sm btn-outline-primary" href="view-student.html?id=${encodeURIComponent(s.id)}" aria-label="View ${esc(s.name)}">View</a>
      <a class="btn btn-sm btn-outline-secondary" href="edit-student.html?id=${encodeURIComponent(s.id)}">Edit</a>
      <a class="btn btn-sm btn-outline-danger" href="delete-student.html?id=${encodeURIComponent(s.id)}">Delete</a>
    </td></tr>`).join("");
  $("#totalStudents") && ($("#totalStudents").textContent = students.length);
  $("#shownStudents") && ($("#shownStudents").textContent = filtered.length);
  if (!filtered.length) tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No records found. Add a student to get started.</td></tr>';
}
function getStudentById(id) { return getStudents().find(s => String(s.id) === String(id)); }
function readForm() {
  return {
    name: $("#name").value.trim(), email: $("#email").value.trim(),
    phone: $("#phone").value.trim(), course: $("#course").value.trim(),
    department: $("#department").value.trim(), year: $("#year").value,
    address: $("#address").value.trim()
  };
}
function fillForm(student) {
  Object.entries(student).forEach(([key, value]) => {
    const field = document.getElementById(key);
    if (field) field.value = value ?? "";
  });
}
document.addEventListener("DOMContentLoaded", () => {
  renderStudents();
  $("#searchInput")?.addEventListener("input", renderStudents);

  $("#studentForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const student = readForm();
    const students = getStudents();
    const editId = new URLSearchParams(location.search).get("id");
    if (editId) {
      const index = students.findIndex(s => String(s.id) === editId);
      if (index < 0) { showMessage("Student record not found.", "danger"); return; }
      students[index] = { ...students[index], ...student };
      saveStudents(students);
      location.href = "index.html?updated=1";
    } else {
      students.push({ id: nextId(students), ...student, createdAt: new Date().toISOString() });
      saveStudents(students);
      location.href = "index.html?added=1";
    }
  });

  const id = new URLSearchParams(location.search).get("id");
  if ($("#editFormTitle") && id) {
    const student = getStudentById(id);
    if (student) fillForm(student);
    else showMessage("Record not found. Return to the student list.", "warning");
  }
  if ($("#studentDetails") && id) {
    const student = getStudentById(id);
    $("#studentDetails").innerHTML = student ? Object.entries({
      "Student ID": student.id, "Full Name": student.name, "Email": student.email,
      "Phone": student.phone, "Course": student.course, "Department": student.department,
      "Year": student.year, "Address": student.address
    }).map(([label, value]) => `<div class="col-md-6"><div class="p-3 bg-light rounded-3 h-100"><div class="small text-secondary">${esc(label)}</div><div class="fw-semibold">${esc(value || "—")}</div></div></div>`).join("") : '<p class="text-danger">Student record not found.</p>';
  }
  if ($("#deleteStudentName") && id) {
    const student = getStudentById(id);
    $("#deleteStudentName").textContent = student ? student.name : "Record not found";
    $("#confirmDelete")?.addEventListener("click", () => {
      if (!student) { showMessage("No matching student record.", "danger"); return; }
      saveStudents(getStudents().filter(s => String(s.id) !== String(id)));
      location.href = "index.html?deleted=1";
    });
  }
  const notice = new URLSearchParams(location.search);
  if (notice.has("added")) showMessage("Student added successfully.");
  if (notice.has("updated")) showMessage("Student record updated successfully.");
  if (notice.has("deleted")) showMessage("Student record deleted successfully.");
});
