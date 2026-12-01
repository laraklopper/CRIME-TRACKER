import React, {useState} from 'react'
import '../css/componentCSS/LoginForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginForm({
  userData, 
  setUserData,
  submitLogin,
  loading
}) {
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  return (
    <form id='loginForm' method='POST'>
        <div id='formHeadingBlock'>
            <h3 id='formHeading'>SIGN IN</h3>
        </div>
        <div id='loginInput'>
            <Stack gap={3} id='loginStack1'>
      <div className="p-2" id='usernameBlock1'>
        <label className='loginLabel'>USERNAME:</label>
      </div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
        <Stack gap={3} id='loginStack2'>
      <div className="p-2" id='passwordBlock1'>
        <label 
          className='loginLabel'
          required
          name='password'
          value={userData.password}
          type={showPassword ? 'text' : 'password'}
          onChange={handleInputChange}
          >PASSWORD:</label>
      </div>
      <div className="p-2" id='passwordBlock2'>
        <Button
        variant='warning'
        id='showPswdBtn'
        onClick={() => setShowPassword(!showPassword)}
        type='button'
        // ARIA ATTRIBUTES:
        aria-pressed={showPassword}
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        aria-expanded={showPassword}
        aria-controls='passwordInput'
        >{showPassword ? (
          <>
            HIDE PASSWORD
            <EyeOff/>
          </>
        ) : (
          <>
            SHOW PASSWORD
            <Eye/>
          </>
        )}</Button>
      </div>  
      {/* <div className="p-2"></div> */}
      {/* <div className="p-2"></div> */}
    </Stack>
        </div>
        <div id='loginBtnBlock'>
            <Button>
                LOGIN
            </Button>
        </div>
    </form>
  )
}
