import React, {useState} from 'react'
import '../css/componentCSS/LoginForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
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
        <label className='loginLabel'>PASSWORD:</label>
      </div>
      <div className="p-2" id='passwordBlock2'>
        <Button
        variant='warning'
        id='showPswdBtn'
        >SHOW PASSWORD</Button>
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
