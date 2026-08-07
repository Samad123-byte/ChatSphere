import { UsersRound } from "lucide-react";

const SidebarSkeleton = () => (
  <aside className="cs-sidebar-skeleton">
    <div className="cs-sidebar-top">
      <div className="cs-sidebar-title">
        <span className="cs-sidebar-title-icon">
          <UsersRound size={19} />
        </span>
        <div>
          <div className="cs-skeleton h-4 w-20 rounded-md" />
          <div className="cs-skeleton mt-2 h-3 w-14 rounded-md" />
        </div>
      </div>

      <div className="cs-skeleton mt-4 h-10 w-full rounded-xl" />
    </div>

    <div className="p-2">
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className="flex items-center gap-3 p-3">
          <div className="cs-skeleton h-12 w-12 flex-none rounded-2xl" />
          <div className="min-w-0 flex-1">
            <div className="cs-skeleton h-3.5 w-28 rounded-md" />
            <div className="cs-skeleton mt-2 h-2.5 w-16 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  </aside>
);

export default SidebarSkeleton;
