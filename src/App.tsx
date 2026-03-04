import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import Login from './views/Login';
import Menu from './views/Menu';
import UserManage from './views/UserManage';
import OrderDetailEdit from './views/OrderDetailEdit';

import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';  

function App() {
 
  return (
    <>
      <div className='app-background'>
      <Router>  
        <Routes>  
            <Route path="/login" element={<Login />} />  
            <Route path="/" element={<Login />} />  
            <Route path="/vocabularylist" element={<UserManage />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/orders/:orderId/edit" element={<OrderDetailEdit />} />
            <Route path="/orders/:orderId" element={<OrderDetailEdit />} /> {/* 查看详情 */}

        </Routes>  
      </Router> 
      </div>
    </>
  )
}

export default App
