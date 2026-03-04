import UserManage from './UserManage';
import OrderList from './OrderList';
import Order from './Order';

import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

import '../css/Menu.css';

const tabs = ['Order', 'OrderList', 'UserManage'];
// redux manage
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import { useSearchParams, useLocation } from 'react-router-dom';


const Menu = () => {

  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const user = useSelector((state: RootState) => state.auth.user);

  const isAdmin = user?.role === 'ADMIN';
  //console.log('Logged in user email:', user?.email);
  
  const tabs = useMemo(() => {
  if (isAdmin) {
    return ['OrderList', 'UserManage'];  // Admin: don't display Order
  } else {
    return ['Order', 'OrderList'];       // user: don't display UserManage
    }
  }, [isAdmin]);

  const [currentPage, setCurrentPage] = useState<number>(() => {
    // 1. 优先从 URL 参数获取
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      const index = tabs.findIndex(tab => 
        tab.toLowerCase() === tabParam.toLowerCase()
      );
      return index >= 0 ? index : 0;
    }
    
    // 2. 从 location.state 获取
    if (location.state?.tabIndex !== undefined) {
      return location.state.tabIndex;
    }
    
    // 3. 默认值
    return 0;
  });
  // 当 tabs 变化时，确保 currentPage 有效
  useEffect(() => {
    if (currentPage >= tabs.length) {
      setCurrentPage(0);
      setSearchParams({ tab: tabs[0].toLowerCase() });
    }
  }, [tabs, currentPage, setSearchParams]);
// 从 URL 参数或 location.state 获取初始页面

  const handleTabClick = (index: any) => {
    setCurrentPage(index);
        // 更新 URL 参数
    setSearchParams({ tab: tabs[index].toLowerCase() });
  };

  // let currentComponent;
  // switch (currentPage) {
  //   case 0:
  //     currentComponent = <Order />;
  //     break;
  //   case 1:
  //     currentComponent = <OrderList />;
  //     break;
  //   case 2:
  //     currentComponent = <UserManage />;
  //     break;
  //   default:
  //     currentComponent = null; // or you can render a default/error page
  // }


  // 根据当前选中的标签页渲染对应的组件
  const renderComponent = () => {
    const currentTab = tabs[currentPage];
    
    switch (currentTab) {
      case 'Order':
        return <Order />;
      case 'OrderList':
        return <OrderList />;
      case 'UserManage':
        return <UserManage />;
      default:
        return null;
    }
  };
  return (
    <div>
      <div className='header_class'>
        <h1>Order Management</h1>
        <div id="counter-app"></div>
      </div>
      <div className='div_class'>
        <nav className='nav_class'>
          <ul>
            {tabs.map((tab, index) => (
              <li key={index} onClick={() => handleTabClick(index)} 
              style={{ cursor: 'pointer', padding: '5px', listStyleType: 'none', color: currentPage === index ? 'blue' : 'black' }}>
                {tab}
              </li>
            ))}
          </ul>
        </nav>
        <main className='main_class'>
          {renderComponent()}
        </main>
      </div>
    </div>
  );
};

export default Menu;