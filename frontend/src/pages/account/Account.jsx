
import { useEffect, useState } from "react";
import { getAccount, updateAccount } from "../../services/accountService";
import "./Account.css";

const languages = [
    { name: "Arabic", native: "العربية", flag: "🇲🇦" },
    { name: "English", native: "English", flag: "🇬🇧" },
    { name: "French", native: "Français", flag: "🇫🇷" },
    { name: "Spanish", native: "Español", flag: "🇪🇸" },
    { name: "German", native: "Deutsch", flag: "🇩🇪" },
    { name: "Portuguese", native: "Português", flag: "🇵🇹" },
    { name: "Italian", native: "Italiano", flag: "🇮🇹" },
    { name: "Chinese", native: "中文", flag: "🇨🇳" },
    { name: "Japanese", native: "日本語", flag: "🇯🇵" },
    { name: "Korean", native: "한국어", flag: "🇰🇷" },
    { name: "Russian", native: "Русский", flag: "🇷🇺" },
    { name: "Turkish", native: "Türkçe", flag: "🇹🇷" },
    { name: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
    { name: "Dutch", native: "Nederlands", flag: "🇳🇱" },
    { name: "Swedish", native: "Svenska", flag: "🇸🇪" },
    { name: "Polish", native: "Polski", flag: "🇵🇱" },
    { name: "Greek", native: "Ελληνικά", flag: "🇬🇷" },
    { name: "Hebrew", native: "עברית", flag: "🇮🇱" },
    { name: "Indonesian", native: "Bahasa Indonesia", flag: "🇮🇩" },
    { name: "Vietnamese", native: "Tiếng Việt", flag: "🇻🇳" },
    { name: "Thai", native: "ไทย", flag: "🇹🇭" },
    { name: "Bengali", native: "বাংলা", flag: "🇧🇩" },
    { name: "Urdu", native: "اردو", flag: "🇵🇰" },
    { name: "Swahili", native: "Kiswahili", flag: "🇰🇪" },
    { name: "Persian", native: "فارسی", flag: "🇮🇷" },
    { name: "Romanian", native: "Română", flag: "🇷🇴" },
    { name: "Ukrainian", native: "Українська", flag: "🇺🇦" },
    { name: "Danish", native: "Dansk", flag: "🇩🇰" },
    { name: "Norwegian", native: "Norsk", flag: "🇳🇴" },
    { name: "Finnish", native: "Suomi", flag: "🇫🇮" },
    { name: "Czech", native: "Čeština", flag: "🇨🇿" },
    { name: "Hungarian", native: "Magyar", flag: "🇭🇺" },
    { name: "Malay", native: "Bahasa Melayu", flag: "🇲🇾" },
    { name: "Filipino", native: "Filipino", flag: "🇵🇭" },
    { name: "Tamil", native: "தமிழ்", flag: "🇮🇳" },
    { name: "Amharic", native: "አማርኛ", flag: "🇪🇹" },
    { name: "Albanian", native: "Shqip", flag: "🇦🇱" },
    { name: "Armenian", native: "Հայերեն", flag: "🇦🇲" },
    { name: "Azerbaijani", native: "Azərbaycan dili", flag: "🇦🇿" },
    { name: "Basque", native: "Euskara", flag: "🌍" },
    { name: "Bulgarian", native: "Български", flag: "🇧🇬" },
    { name: "Catalan", native: "Català", flag: "🌍" },
    { name: "Croatian", native: "Hrvatski", flag: "🇭🇷" },
    { name: "Estonian", native: "Eesti", flag: "🇪🇪" },
    { name: "Georgian", native: "ქართული", flag: "🇬🇪" },
    { name: "Icelandic", native: "Íslenska", flag: "🇮🇸" },
    { name: "Irish", native: "Gaeilge", flag: "🇮🇪" },
    { name: "Kazakh", native: "Қазақ тілі", flag: "🇰🇿" },
    { name: "Khmer", native: "ខ្មែរ", flag: "🇰🇭" },
    { name: "Kurdish", native: "Kurdî", flag: "🌍" },
    { name: "Latvian", native: "Latviešu", flag: "🇱🇻" },
    { name: "Lithuanian", native: "Lietuvių", flag: "🇱🇹" },
    { name: "Macedonian", native: "Македонски", flag: "🇲🇰" },
    { name: "Mongolian", native: "Монгол", flag: "🇲🇳" },
    { name: "Nepali", native: "नेपाली", flag: "🇳🇵" },
    { name: "Pashto", native: "پښتو", flag: "🇦🇫" },
    { name: "Serbian", native: "Српски", flag: "🇷🇸" },
    { name: "Slovak", native: "Slovenčina", flag: "🇸🇰" },
    { name: "Slovenian", native: "Slovenščina", flag: "🇸🇮" },
    { name: "Somali", native: "Soomaali", flag: "🇸🇴" },
    { name: "Tagalog", native: "Tagalog", flag: "🇵🇭" },
    { name: "Uzbek", native: "Oʻzbekcha", flag: "🇺🇿" },
    { name: "Welsh", native: "Cymraeg", flag: "🏴" },
    { name: "Yoruba", native: "Yorùbá", flag: "🌍" },
    { name: "Zulu", native: "isiZulu", flag: "🇿🇦" }
];

function Account() {
    const [account, setAccount] = useState({
        fullName: "",
        email: "",
        nativeLanguage: "",
        picture: "",
    });

    const [languageSearch, setLanguageSearch] = useState("");
    const [showLanguagePicker, setShowLanguagePicker] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadAccount();
    }, []);

    async function loadAccount() {
        try {
            setLoading(true);
            setError("");

            const data = await getAccount();

            setAccount({
                fullName: data.fullName || "",
                email: data.email || "",
                nativeLanguage: data.nativeLanguage || "",
                picture: data.picture || "",
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setAccount((previous) => ({
            ...previous,
            [name]: value,
        }));

        setSuccess("");
    }

    function selectLanguage(language) {
        setAccount((previous) => ({
            ...previous,
            nativeLanguage: language.name,
        }));

        setLanguageSearch("");
        setShowLanguagePicker(false);
        setSuccess("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        try {
            setSaving(true);

            const updatedAccount = await updateAccount({
                fullName: account.fullName,
                nativeLanguage: account.nativeLanguage,
            });

            setAccount((previous) => ({
                ...previous,
                ...updatedAccount,
            }));

            setSuccess("Your account has been updated successfully!");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    const filteredLanguages = languages.filter((language) =>
        `${language.name} ${language.native}`
            .toLowerCase()
            .includes(languageSearch.toLowerCase().trim())
    );

    const selectedLanguage = languages.find(
        (language) => language.name === account.nativeLanguage
    );

    if (loading) {
        return (
            <div className="account-loading">
                Loading your account...
            </div>
        );
    }

    return (
        <div className="account-page">

            <div className="account-header">
                <div>
                    <span className="account-label">SETTINGS</span>
                    <h1>My Account</h1>
                    <p>Manage your personal information.</p>
                </div>
            </div>

            <form className="account-card" onSubmit={handleSubmit}>

                <div className="account-profile">
                    <div className="account-avatar">
                        {account.picture ? (
                            <img src={account.picture} alt="Profile" />
                        ) : (
                            <span>
                                {account.fullName?.charAt(0)?.toUpperCase() || "U"}
                            </span>
                        )}
                    </div>

                    <div>
                        <h2>{account.fullName || "Your Name"}</h2>
                        <p>{account.email}</p>
                        <small>Profile picture editing will be added next.</small>
                    </div>
                </div>

                <div className="account-divider" />

                <div className="account-form-group">
                    <label htmlFor="fullName">Full Name</label>

                    <input
                        id="fullName"
                        type="text"
                        name="fullName"
                        value={account.fullName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                        maxLength={150}
                    />
                </div>

                <div className="account-form-group">
                    <label htmlFor="email">Email Address</label>

                    <input
                        id="email"
                        type="email"
                        value={account.email}
                        disabled
                    />

                    <small>Email address cannot be changed.</small>
                </div>

                <div className="account-form-group">
                    <label htmlFor="nativeLanguage">Native Language</label>

                    <button
                        id="nativeLanguage"
                        type="button"
                        className="current-language"
                        onClick={() =>
                            setShowLanguagePicker((previous) => !previous)
                        }
                        aria-expanded={showLanguagePicker}
                    >
                        {selectedLanguage ? (
                            <>
                                <span className="language-flag">
                                    {selectedLanguage.flag}
                                </span>

                                <span className="language-names">
                                    <strong>{selectedLanguage.name}</strong>
                                    <small>{selectedLanguage.native}</small>
                                </span>
                            </>
                        ) : (
                            <span>Select your native language</span>
                        )}

                        <span className="language-arrow">
                            {showLanguagePicker ? "▲" : "▼"}
                        </span>
                    </button>

                    {showLanguagePicker && (
                        <div className="language-selector">

                            <div className="language-search">
                                <span className="search-icon">⌕</span>

                                <input
                                    type="text"
                                    placeholder="Search your language..."
                                    value={languageSearch}
                                    onChange={(event) =>
                                        setLanguageSearch(event.target.value)
                                    }
                                />

                                {languageSearch && (
                                    <button
                                        type="button"
                                        onClick={() => setLanguageSearch("")}
                                        aria-label="Clear search"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>

                            <div className="language-list">
                                {filteredLanguages.length > 0 ? (
                                    filteredLanguages.map((language) => (
                                        <button
                                            key={language.name}
                                            type="button"
                                            className={`language-option ${
                                                account.nativeLanguage === language.name
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            onClick={() => selectLanguage(language)}
                                        >
                                            <span className="language-flag">
                                                {language.flag}
                                            </span>

                                            <span className="language-names">
                                                <strong>{language.name}</strong>
                                                <small>{language.native}</small>
                                            </span>

                                            <span className="language-check">
                                                {account.nativeLanguage === language.name
                                                    ? "✓"
                                                    : ""}
                                            </span>
                                        </button>
                                    ))
                                ) : (
                                    <p className="no-language">
                                        No language found. Try another search.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {error && (
                    <div className="account-message error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="account-message success">
                        {success}
                    </div>
                )}

                <div className="account-actions">
                    <button
                        type="submit"
                        disabled={saving || !account.nativeLanguage}
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>

            </form>
        </div>
    );
}

export default Account;
