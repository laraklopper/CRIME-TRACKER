import React, {useMemo, useState} from 'react'
import '../css/componentCSS/LoginForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Bug, Eye, EyeOff } from 'lucide-react';

export default function LoginForm({
  userData, 
  setUserData,
  submitLogin,
  loading
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPswdMsg, setShowPswdMsg] = useState(false);
  const [usernameMsg, setUsernameMsg] = useState(false);
  const [touched, setTouched] = useState({
    username: false,
    password: false
  });

   // Checks if username is empty
  const usernameEmpty = useMemo(// Memorises the validation result until userData.username changes
    () => !String(userData.username || '').trim(),// Returns true if username is empty, missing, or only contains spaces
    [userData.username] // Recalculate only when the username value changes
  )
  // Checks if password is empty
  const passwordEmpty = useMemo(// Memorises the validation result until userData.password changes
    () => !String(userData.password || '').trim(),// Returns true if password is empty, missing, or only contains spaces
    [userData.password]// Recalculate only when the password value changes
  )


  const showUsernameError = touched.username && usernameEmpty;
  const showPasswordError = touched.password && passwordEmpty;


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ username: true, password: true });// Show inline errors for any empty field
    if (usernameEmpty || passwordEmpty) return;// Don't send the request with missing fields
    submitLogin();
  }

  // ========= IDs USED BY aria-labelledby / aria-describedby =========
  // Keeps ARIA references stable and readable
  const formTitleId = 'loginFormTitle';
  const usernameHelpId = 'loginUsernameHelp';
  const passwordHelpId = 'loginPasswordHelp';
  // error IDs (for aria-describedby)
  const usernameErrorId = 'loginUsernameError';
  const passwordErrorId = 'loginPasswordError';

  return (
    <form id='loginForm' method='POST' onSubmit={handleSubmit} aria-labelledby={formTitleId} aria-busy={loading}>
    <p className='visually-hidden' id={formTitleId}>LOGIN FORM</p>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>SIGN IN</h3>
        </div>
        <div id='loginInput'>
            <Stack gap={3} id='loginStack1'>
      <div className="p-2" id='usernameBlock1'>
        <label className='loginLabel' htmlFor='loginUsername'>USERNAME:</label>
        <input
        className='input'
          placeholder='USERNAME'
          id='loginUsername'
          required
          autoComplete='username'
          name='username'
          value={userData.username}
          onChange={handleInputChange}
          onFocus={() => setUsernameMsg(true)}
          onBlur={() => {
                setUsernameMsg(false)
                setTouched((prev) => ({ ...prev, username: true }))
              }}
              inputMode='text'
          // ARIA ATTRIBUTES:
          aria-required='true'
          aria-invalid={showUsernameError ? 'true': 'false'}
          aria-describedby={[
            usernameMsg ? usernameHelpId : null,
            showUsernameError ? usernameErrorId : null,
          ]
          .filter(Boolean)
          .join(' ') || undefined}
        />
      </div>
      {showUsernameError && (
        <div className="p-2" id={usernameErrorId} aria-live='assertive'>
        <span className='errorSpan'>
        <Bug color='#B82C3A' aria-hidden='true' focusable='false'/>
          <p id='errorText'>Username is required.</p>
        </span>
      </div>
      )}
      {usernameMsg && (
        <div className="p-2" id={usernameHelpId} aria-live='polite'>
          <p id='helpText'>Please enter your username.</p>    
      </div>
      )}
    </Stack>
        <Stack gap={3} id='loginStack2'>
      <div className="p-2" id='passwordBlock1'>
        <label
          className='loginLabel'
          htmlFor='loginPswd'
          >PASSWORD:</label>
          <input
          className='input'
          id='loginPswd'
           required
           placeholder='PASSWORD'
           autoComplete='current-password'
          name='password'
          value={userData.password}
          type={showPassword ? 'text' : 'password'}
          onChange={handleInputChange}
           onFocus={() => setShowPswdMsg(true)}
                onBlur={() => {
                  setShowPswdMsg(false)
                  setTouched((prev) => ({ ...prev, password: true }))
                }}
                //ARIA ATTRIBUTES:
                aria-required="true"
                aria-invalid={showPasswordError ? 'true' : 'false'}
                aria-describedby={[
                  showPswdMsg ? passwordHelpId : null,
                  showPasswordError ? passwordErrorId : null,
                ]
                  .filter(Boolean)
                  .join(' ') || undefined}
          />
      </div>
      <div className="p-2" id='passwordBlock2'>
        <Button
        variant='warning'
        id='showPswdBtn'
        onClick={() => setShowPassword((prev) => !prev)}
        type='button'
        // ARIA ATTRIBUTES:
        aria-pressed={showPassword}
        aria-controls='loginPswd'
        >{showPassword ? (
          <>
            HIDE PASSWORD
            <EyeOff aria-hidden='true'/>
          </>
        ) : (
          <>
            SHOW PASSWORD
            <Eye aria-hidden='true'/>
          </>
        )}</Button>
      </div>  
      {/* password error message */}
          {showPasswordError && (
            <div id={passwordErrorId} aria-live='assertive'>
              <p className='loginErrorMessage'>
                <Bug size={20} fontWeight={900} aria-hidden='true' focusable='false' />Password is required</p>
            </div>
          )}
          {/* password help message */}
          {showPswdMsg && (
            <div className="p-2" id={passwordHelpId} aria-live='polite'>
              <p className='loginHelpMessage'>We will never share your password</p>
            </div>
          )}
    </Stack>
        </div>
        <div id='loginBtnBlock'>
            <Button
            id='loginBtn'
            variant='light'
            type='submit'
            disabled={loading}
            >
                {loading ? 'LOGGING IN...' : 'LOGIN'}
            </Button>
        </div>
    </form>
  )
}
