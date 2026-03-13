import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { CreateModal } from '../modals/CreateModal';

export function Layout() {
  const [createOpen, setCreateOpen] = useState(false);
  return (
    <>
      <Header onOpenCreate={() => setCreateOpen(true)} />
      <Sidebar />
      <main id="main">
        <Outlet />
      </main>
      <CreateModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </>
  );
}
