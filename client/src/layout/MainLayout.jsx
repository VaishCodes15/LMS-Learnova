import Navbar from '@/components/navbar'
import Footer from '@/components/Footer'
import React from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'

const MainLayout = ()=> {
  const { pathname } = useLocation();
  // instructor dashboard has its own sidebar layout, so no footer there
  const hideFooter = pathname.startsWith('/admin');

  return (
    <div className='flex flex-col min-h-screen'>
      <Navbar/>
       {/* open every new page from the top, like real websites */}
      <ScrollRestoration/>
      <div className='flex-1 mt-16'>
        <Outlet/>
      </div>
      {!hideFooter && <Footer/>}
    </div>
  )
}

export default MainLayout