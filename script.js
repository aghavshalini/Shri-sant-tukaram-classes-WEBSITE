function showMessage() {
    alert("Welcome to Shri Sant Tukaram Classes!");
}
const admissionForm = document.getElementById("admissionForm");

admissionForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const formData = new FormData(admissionForm);

    const enquiryData = {
        student_name: formData.get("student_name"),
        student_class: formData.get("student_class"),
        student_mobile: formData.get("student_mobile"),
        parent_mobile: formData.get("parent_mobile"),
        subject: formData.get("subject")
    };
if (
    !/^[0-9]{10}$/.test(enquiryData.student_mobile) ||
    !/^[0-9]{10}$/.test(enquiryData.parent_mobile)
) {
    alert("Please enter valid 10-digit mobile numbers!");
    return;
}
const response = await fetch("https://shri-sant-tukaram-backend.onrender.com/admission", {        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(enquiryData)
    });

    if (response.ok) {
        alert("Your enquiry has been submitted successfully!");
        admissionForm.reset();
    } else {
        alert("Something went wrong. Please try again.");
    }
});

