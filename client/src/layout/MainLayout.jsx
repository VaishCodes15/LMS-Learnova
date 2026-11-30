import Navbar from '@/components/navbar'
import React from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'

const MainLayout = ()=> {
  return (
    <div className='flex flex-col min-h-screen'>
      <Navbar/>
       {/* open every new page from the top, like real websites */}
      <ScrollRestoration/>
      <div className='flex-1 mt-16'>
        <Outlet/>
      </div>
    </div>
  )
}

export default MainLayout