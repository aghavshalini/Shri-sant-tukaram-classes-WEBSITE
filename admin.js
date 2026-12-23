async function loadEnquiries() {
    const token = sessionStorage.getItem("adminToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    document.getElementById("enquiryTable").innerHTML = "";

    try {
const response = await fetch("https://shri-sant-tukaram-backend.onrender.com/admissions", {            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            sessionStorage.removeItem("adminToken");
            window.location.href = "login.html";
            return;
        }

        const enquiries = await response.json();
      document.getElementById("totalEnquiries").innerText =
    enquiries.length;
    document.getElementById("newEnquiries").innerText =
    enquiries.filter(student => {
        const today = new Date().toDateString();
        return new Date(student.created_at).toDateString() === today;
    }).length;
    document.getElementById("pendingEnquiries").innerText =
    enquiries.filter(student => student.status === "Pending").length;
document.getElementById("contactedEnquiries").innerText =
    enquiries.filter(student => student.status === "Contacted").length;


        const table = document.getElementById("enquiryTable");
const searchText = document.getElementById("searchInput").value.toLowerCase();
const selectedDate = document.getElementById("dateFilter").value;

const filteredEnquiries = enquiries.filter(student => {
    const matchesName = student.student_name
        .toLowerCase()
        .includes(searchText);

    const matchesDate = selectedDate
        ? student.created_at.startsWith(selectedDate)
        : true;

    return matchesName && matchesDate;
});
filteredEnquiries.forEach(function(student) {            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.student_name}</td>
                <td>${student.student_class}</td>
                <td>${student.student_mobile}</td>
                <td>${student.parent_mobile}</td>
                <td>${student.subject}</td>
<td>${new Date(student.created_at).toLocaleString()}</td>
<td>
<select class="status-select" onchange="updateStatus(${student.id}, this.value)">        <option value="Pending" ${student.status === "Pending" ? "selected" : ""}>Pending</option>
        <option value="Contacted" ${student.status === "Contacted" ? "selected" : ""}>Contacted</option>
    </select>
</td><td>
    <button onclick="editEnquiry(${student.id})">Edit</button>
</td>
<td>
    <button onclick="deleteEnquiry(${student.id})">Delete</button>
</td>
            `;

            table.appendChild(row);
        });

    } catch (error) {
        alert("Unable to connect to server.");
    }
}

loadEnquiries();

function logout() {
    sessionStorage.removeItem("adminToken");
    window.location.href = "login.html";
}
document.getElementById("searchInput").addEventListener("input", function() {
    loadEnquiries();
});

async function deleteEnquiry(id) {

const confirmDelete = confirm(`Are you sure you want to delete enquiry ID: ${id}?`);
    if (!confirmDelete) {
        return;
    }

    const token = sessionStorage.getItem("adminToken");

    try {
        const response = await fetch(
`https://shri-sant-tukaram-backend.onrender.com/admissions/${id}`,            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {
            alert("Enquiry deleted successfully!");
            loadEnquiries();
        } else {
            alert("Unable to delete enquiry.");
        }

    } catch (error) {
        alert("Server connection failed.");
    }
}

async function editEnquiry(id) {
    const token = sessionStorage.getItem("adminToken");

    try {
const response = await fetch("https://shri-sant-tukaram-backend.onrender.com/admissions", {            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const enquiries = await response.json();

        const student = enquiries.find(function(item) {
            return item.id === id;
        });

        if (!student) {
            alert("Student not found");
            return;
        }

        const name = prompt("Enter Student Name:", student.student_name);
        if (name === null) return;

        const studentClass = prompt("Enter Class:", student.student_class);
        if (studentClass === null) return;

        const studentMobile = prompt("Enter Student Mobile:", student.student_mobile);
        if (studentMobile === null) return;

        const parentMobile = prompt("Enter Parent Mobile:", student.parent_mobile);
        if (parentMobile === null) return;
        const subject = prompt("Enter Subject:", student.subject);
        if (subject === null) return;

        if (
            name.trim() === "" ||
            studentClass.trim() === "" ||
            studentMobile.trim() === "" ||
            parentMobile.trim() === "" ||
            subject.trim() === ""
        ) {
            alert("Please fill all fields!");
            return;
        }
        if (subject === null) return;

        const updateResponse = await fetch(
`https://shri-sant-tukaram-backend.onrender.com/admissions/${id}`,            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    student_name: name,
                    student_class: studentClass,
                    student_mobile: studentMobile,
                    parent_mobile: parentMobile,
                    subject: subject
                })
            }
        );

        if (updateResponse.ok) {
            alert("Enquiry updated successfully!");
            loadEnquiries();
        } else {
            alert("Unable to update enquiry.");
        }

    } catch (error) {
        alert("Server connection failed.");
    }
}

async function updateStatus(id, status) {
    const token = sessionStorage.getItem("adminToken");

    try {
        const response = await fetch(
`https://shri-sant-tukaram-backend.onrender.com/admissions/${id}/status?status=${status}`,            {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {
            alert("Status updated successfully!");
        } else {
            alert("Unable to update status.");
            loadEnquiries();
        }

    } catch (error) {
        alert("Server connection failed.");
    }
}

async function exportEnquiries() {
    const token = sessionStorage.getItem("adminToken");

    try {
const response = await fetch("https://shri-sant-tukaram-backend.onrender.com/admissions", {            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            alert("Unable to export enquiries.");
            return;
        }

        const enquiries = await response.json();

        const headers = [
            "ID",
            "Student Name",
            "Class",
            "Student Mobile",
            "Parent Mobile",
            "Subject",
            "Status",
            "Enquiry Date"
        ];

        const rows = enquiries.map(student => [
            student.id,
            student.student_name,
            student.student_class,
            student.student_mobile,
            student.parent_mobile,
            student.subject,
            student.status,
            student.created_at
        ]);

        const csv = [headers, ...rows]
            .map(row => row.map(value =>
                `"${String(value ?? "").replace(/"/g, '""')}"`
            ).join(","))
            .join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "Student_Enquiries.csv";
        link.click();

        URL.revokeObjectURL(link.href);

    } catch (error) {
        alert("Server connection failed.");
    }
}
function clearDateFilter() {
    document.getElementById("dateFilter").value = "";
    loadEnquiries();
}