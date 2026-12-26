import API_BASE_URL from "../api";
const API_URL = `${API_BASE_URL}/api/account`;
function getToken() {
    const storedUser = localStorage.getItem("englishmate_user");

    if (!storedUser) {
        throw new Error("Please log in again.");
    }

    const user = JSON.parse(storedUser);

    if (!user.token) {
        throw new Error("Authentication token not found.");
    }

    return user.token;
}

async function handleResponse(response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

export async function getAccount() {
    const response = await fetch(API_URL, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${getToken()}`,
        },
    });

    return handleResponse(response);
}

export async function updateAccount(accountData) {
    const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(accountData),
    });

    const updatedAccount = await handleResponse(response);

    // Mettre à jour les informations enregistrées localement
    const storedUser = JSON.parse(
        localStorage.getItem("englishmate_user") || "{}"
    );

    localStorage.setItem(
        "englishmate_user",
        JSON.stringify({
            ...storedUser,
            fullName: updatedAccount.fullName,
            nativeLanguage: updatedAccount.nativeLanguage,
            picture: updatedAccount.picture,
        })
    );

    return updatedAccount;
}