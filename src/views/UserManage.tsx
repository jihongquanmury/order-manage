import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; 
import { useNavigate } from 'react-router-dom';
import '../css/UserManage.css';
import avatarImage from '../icon/blank-profile-picture-973460_1280.webp';
import type { User } from '../types/User';
import type { Order } from '../types/Order';
import api from '../services/api';

const UserRegister = () => {
    const [count, setCount] = useState(0);

    // 定义响应式变量来存储从后端获取的数据  
    const [email, setEmail] = useState<string>('');
    const [username, setUserName] = useState('');  
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
    const [status, setStatus] = useState('');
    const [message, setMessage] = useState('');

    const [user, setUser] = useState<User>({
        id: 0,
        userName: 'kevin',
        passWord: 'password',
        email: 'kevin@163.com',
        role: 'USER',
        status: 'ACTIVE',
        createTime: '',
    });
    
    let navigate  = useNavigate();

    const handleSubmit = async (event: any) => {
        event.preventDefault();
    
        // Prepare the data to be sent
        const data = {
          email: user?.email,
          username: user?.userName,
          password: user?.passWord,
          role: user?.role,
          status: user?.status,
        };
        sessionStorage.setItem('mySessionVariable', user?.email);

        try {
          // Make a POST request to the backend API
          const response = await api.post('/admin/users/create', data);
        if (response.data ) {
            //navigate ('/userregister', { state: response.data });
            setMessage('user register successfully');
          }
          else {
            setMessage('Invalid user information');
          }

        } catch (error) {
          console.error('There was an error!', error);
        }
    };
    // 
    // 处理User字段变化
    const handleUserChange = (field: keyof User, value: string | number | undefined) => {
        setUser(prev => ({
            ...prev,
            [field]: value
        }));
    };

    
    return (
        <div className='registerlogin-form'>
           
            <div className="header">
                <h1>user information register</h1>
            </div>
            <div className='centered-container'>
                <table >
                        <tbody >
                            <tr >
                                <td><label >Email:</label></td>
                                <td>
                                    <input
                                    type="text"
                                    onChange={(event) => handleUserChange('email', event.target.value)}
                                    value={user?.email}
                                    />
                                </td>
                            </tr>
                            <tr>        
                                <td ><label> UserName:</label></td>
                                <td>
                                    <input
                                    type="text"
                                    onChange={(event) => handleUserChange('userName', event.target.value)}
                                    value={user?.userName }
                                    />
                                </td>
                            </tr>
                            <tr>        
                                <td ><label> PassWord:</label></td>
                                <td>
                                    <input
                                    type="password"
                                    onChange={(event) => handleUserChange('passWord', event.target.value)}
                                    value={user?.passWord}
                                    />
                                </td>
                            </tr>
                            <tr>        
                                <td ><label> Role:</label></td>
                                <td>
                                    <input
                                    type="text"
                                    onChange={(event) => handleUserChange('role', event.target.value)}
                                    value={user?.role}
                                    />
                                </td>
                            </tr>
                            <tr>        
                                <td ><label> Status:</label></td>
                                <td>
                                        <input
                                        type="text"
                                        onChange={(event) => handleUserChange('status', event.target.value)}
                                        value={user?.status}
                                        />
                                </td>
                            </tr>
                        </tbody>
                        
                </table>
            </div>
            <div>
                <p className='login-form-p'>{message}</p>
            </div>
            <div style={{ textAlign: 'center', marginTop: '50px' }}>
                <button onClick={handleSubmit} style={{ margin: '5px' }}>user register</button>
            </div>
        </div>
    );
};

export default UserRegister;