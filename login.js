document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
const response = await fetch("https://shri-sant-tukaram-backend.onrender.com/login", {            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (response.ok) {
            sessionStorage.setItem("adminToken", data.access_token);
            window.location.href = "admin.html";
        } else {
            alert(data.detail || "Login failed");
        }

    } catch (error) {
        alert("Server connection failed. Please start the backend.");
    }
});
