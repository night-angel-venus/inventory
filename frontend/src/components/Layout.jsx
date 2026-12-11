import {Outlet, Link, useNavigate, useLocation} from 'react-router-dom'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from './ui/sidebar';

import {Button} from './ui/button'


function Layout() {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/')
    };

    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })

    const navItems = [
        {title: "Dashboard", url: "/dashboard"},
        {title: "Stock Management", url: "/stock"},
        {title: "Orders", url: "/orders"},
        {title: "Items", url: "/items"},
        
    ]

  return (
    <SidebarProvider className="select-none">
        <Sidebar>
            <SidebarHeader>
                <p>Inventory</p>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <Link to={item.url}>
                                        <SidebarMenuButton isActive={location.pathname === item.url}>
                                            {item.title}
                                        </SidebarMenuButton>
                                    </Link>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <Button onClick={handleLogout}>
                    Log out
                </Button>
            </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex flex-col h-screen overflow-hidden">
                <header className="bg-[#9a0002] text-[#efe6dd] flex h-10 shrink-0 items-center gap-2 border-b px-4">
                    <SidebarTrigger />

                    <div className='flex flex-row justify-between w-full pe-11'>
                        <h2 className='font-bold'>BEA | BizSolv Everyday Archive</h2>
                        <h2 className="font-bold">{currentDate}</h2>
                    </div>
                </header>
                <main className="bg-[#efe6dd] flex flex-1 flex-col overflow-hidden h-[calc(100vh-64px)] gap-4 py-2 px-15">
                    <Outlet />
                </main>
            </SidebarInset>v
    </SidebarProvider>
  )
}

export default Layout