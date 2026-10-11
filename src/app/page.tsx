
'use client';

import { SettingsProvider, useSettings } from '@/contexts/settings-context';
import { DisplayArea } from '@/components/action-trainer/display-area';
import { ControlsSidebar } from '@/components/action-trainer/controls-sidebar';
import { SidebarProvider, Sidebar, useSidebar } from '@/components/ui/sidebar';

function AppContent() {
  const { isMobile } = useSidebar();
  const { coachMode } = useSettings();

  // On mobile, the sidebar is an off-canvas sheet, so we only render the display area.
  if (isMobile) {
    return <DisplayArea />;
  }

  // On desktop, we render the main display area and the collapsible sidebar.
  return (
    <div className="flex w-full h-screen">
      <div className="flex-1 min-w-0">
        <DisplayArea />
      </div>
      {!coachMode && (
        <Sidebar side="right">
          <ControlsSidebar />
        </Sidebar>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <SettingsProvider>
      <SidebarProvider>
         <AppContent />
      </SidebarProvider>
    </SettingsProvider>
  );
}
