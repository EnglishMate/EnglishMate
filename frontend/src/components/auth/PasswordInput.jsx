
import { useState } from 'react';

function PasswordInput({
                           id = 'password',
                           name = 'password',
                           placeholder = 'Enter your password',
                           required = true,
                           autoComplete = 'current-password'
                       }) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="password-input-wrapper">
            <input
                id={id}
                name={name}
                type={showPassword ? 'text' : 'password'}
                placeholder={placeholder}
                required={required}
                autoComplete={autoComplete}
            />

            <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
                {showPassword ? 'Hide' : 'Show'}
            </button>
        </div>
    );
}

export default PasswordInput;
