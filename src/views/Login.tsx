import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; 
import { useNavigate } from 'react-router-dom';
import '../css/Login.css';
import avatarImage from '../icon/blank-profile-picture-973460_1280.webp';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../redux/authSlice';
import type { AppDispatch } from '../redux/store';
import { useLoginForm } from '../hooks/useLoginForm';

const Login = () => {
    const [count, setCount] = useState(0);
    const [message, setMessage] = useState('');
    // Prepare the data to be sent
    const data = {
        msg: 'kafka',
        };

    useEffect(() => {
        const fetchData =  () => {

         
        };

        fetchData();
      }, []); // empty dependency array means this effect will only run once when the component mounts
    // define reactive variable to store data fetched from backend
    const [username, setUsername] = useState('');
    // useLoginForm provides form data, error messages, and handler functions
    const { formData, errors, handleChange, validateForm } = useLoginForm();

    // set initial values for form fields (optional)
    useEffect(() => {
        handleChange('email', 'aaa@163.com');
        handleChange('password', 'password');
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
    let navigate  = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    const handleSubmit = async (event: any) => {
        event.preventDefault();

        // validate form fields
        if (!validateForm()) {
            setMessage('please fix the form errors before submitting');
            return;
        }

        // Prepare the data to be sent
        const data = {
            email: formData.email || '',
            password: formData.password || '',
        };
        sessionStorage.setItem('mySessionVariable', formData.email || '');
        //cookies.set('myCookieVariable', email, { path: '/' });  
    
        try {
            // Make a POST request to the backend API
            const response = await axios.post('http://localhost:8082/api/auth/login', data);
            // console.log('response data ', response);
            if (response?.data.code === 200 ) {
                dispatch(loginSuccess({ email: formData.email || '', userId: response.data.userId, role: response.data.role })); // 这里可以放更多用户信息
                localStorage.setItem('token', response.data.token)
                navigate ('/menu', { state: response.data });
          }
          else {
            setMessage(response?.data.code + ':' + response?.data.msg || 'Invalid username or password');
          }

        } catch (error) {
          console.error('There was an error!', error);
        }
    };
    const userRegister = async (event: any) => {
        event.preventDefault();
        navigate ('/UserRegister', );

    };

     // 监听键盘按下事件
  const handleKeyDown = (e:any) => {
    // 判断是否按下的是回车键（keyCode 13 是 Enter 键，也可以用 e.key === 'Enter'）
    console.log('key down event: ', e);
    if (e.key === 'Enter') {
      e.preventDefault(); // 阻止默认行为（比如表单自动提交）
      handleSubmit(e); // 触发按钮的核心逻辑
    }
  };

    return (
        <div className='login-page'>
        {/* <form className='login-form' onSubmit={handleSubmit}> */}
        <div className='login-form'>
           
            <div className="image-container">
                <img src={avatarImage} alt="Avatar" 
                    className='src-image'/>
            </div>
            <div>
                <div >
                    <table className='table-1'>
                        <tbody >
                            <tr>
                                <td className='tbody-td'>Login Page</td>
                                <td className='tbody-td2'>Welcome {username}!</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <Link to="/about" className='title-link'>Go to About Page</Link>
            </div> 
            <div className='centered-container'>
                <table >
                        <tbody >
                            <tr >
                                <td><label >Email:</label></td>
                                <td>
                                    <input
                                    type="text"
                                    onChange={(event) => handleChange('email', event.target.value)}
                                    value={formData.email || ''}
                                    onKeyDown={handleKeyDown} // binding keyboard event
                                    />
                                    {errors.email && <div className="form-error">{errors.email}</div>}
                                </td>
                            </tr>
                            <tr>        
                                <td ><label> PassWord:</label></td>
                                <td>
                                    <input
                                    type="password"
                                    onChange={(event) => handleChange('password', event.target.value)}
                                    value={formData.password || ''}
                                    />
                                    {errors.password && <div className="form-error">{errors.password}</div>}
                                </td>
                            </tr>
                        </tbody>
                        
                </table>
            </div>
            <div>
                <p className='login-form-p'>{message}</p>
            </div>
            <div style={{ textAlign: 'center', marginTop: '50px' }}>
                <button onClick={handleSubmit} style={{ margin: '5px' }}
                 
                 >login</button>
                <button onClick={userRegister} style={{ margin: '5px' }}>user register</button>
            </div>
        </div>
        {/* </form> */}
        </div>
    );
};

export default Login;