import {
  sidebarFooterItems,
  sidebarGeneralItems,
  sidebarMenuItems,
} from "@/modules/navigation/data";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "../ui/sidebar";
import { Link, useLocation, useNavigate } from "react-router";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { useLogout } from "@/services/auth/auth.query";
import { toast } from "sonner";
import { toastError } from "@/utils/toast-error";
import { useAuthStore } from "@/stores/auth.store";

const SideBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { clearAuth } = useAuthStore();
  const { open, isMobile } = useSidebar();
  const { mutate: logout, isPending: isLoggingOut } = useLogout({
    onSettled: () => {
      clearAuth();
      toast.success("Logged out");
      navigate("/auth/sign-in");
    },
    onError: (error) => {
      toastError(error);
    },
  });
  const indicatorContainerRef = useRef<HTMLDivElement | null>(null);
  const [indicatorRect, setIndicatorRect] = useState<{
    top: number;
    height: number;
  } | null>(null);

  const isActivePath = (href: string | null) => {
    if (!href) return false;
    if (href === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(href);
  };

  useLayoutEffect(() => {
    const container = indicatorContainerRef.current;
    if (!container) return;

    const updateIndicator = () => {
      const activeEl = container.querySelector<HTMLElement>(
        '[data-slot="sidebar-menu-button"][data-active="true"]',
      );

      if (!activeEl) {
        setIndicatorRect((prev) => (prev === null ? prev : null));
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();

      const nextTop = activeRect.top - containerRect.top;
      const nextHeight = activeRect.height;

      setIndicatorRect((prev) => {
        if (prev && prev.top === nextTop && prev.height === nextHeight)
          return prev;
        return { top: nextTop, height: nextHeight };
      });
    };

    updateIndicator();

    const ro = new ResizeObserver(() => updateIndicator());
    ro.observe(container);
    window.addEventListener("resize", updateIndicator);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [location.pathname, open, isMobile]);

  const handleLogOut = () => {
    logout();
  };

  return (
    <Sidebar variant="inset" collapsible="icon" className="">
      <div className="flex h-full flex-col shadow-md overflow-hidden">
        <SidebarHeader className="text-center px-4 py-3">
          {open ? (
            <div className="text-lg font-bold tracking-tight">FLOWDO</div>
          ) : (
            <div className="font-bold text-lg">F</div>
          )}
        </SidebarHeader>
        <SidebarContent>
          <div ref={indicatorContainerRef} className="relative">
            {indicatorRect && (
              <span
                className="absolute left-0 w-1.25 rounded-r bg-primary transition-all duration-300"
                style={{
                  top: indicatorRect.top,
                  height: indicatorRect.height,
                }}
              />
            )}

            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarGroupContent className="">
                <SidebarMenu>
                  {sidebarMenuItems.map((item) => {
                    const active = isActivePath(item.href);
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem className="" key={item.label}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          tooltip={item.label}
                          className={cn(
                            active && "bg-transparent! text-primary! ",
                          )}
                        >
                          <Link
                            to={item.href ?? ""}
                            className={`flex items-center gap-2 capitalize ${
                              !active && "text-muted-foreground/80"
                            }`}
                          >
                            {/* The weight carries the state, not a thicker
                                stroke on the same drawing. Bold and Linear are
                                different glyphs — a filled shape against an
                                outline — where `strokeWidth={active ? 3 : 1.8}`
                                was fattening Linear's stroke and fighting the
                                variant's own stroke/fill at the same time. */}
                            <Icon
                              className="shrink-0"
                              variant={active ? "Bold" : "Linear"}
                            />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>General</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {sidebarGeneralItems.map((item) => {
                    const active = isActivePath(item.href);
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem key={item.label}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          tooltip={item.label}
                          className={cn(
                            active && "bg-transparent! text-primary! ",
                          )}
                        >
                          <Link
                            to={item.href ?? ""}
                            className={`flex items-center gap-2 capitalize ${
                              active ? "" : "text-muted-foreground"
                            }`}
                          >
                            <Icon
                              className="shrink-0"
                              variant={active ? "Bold" : "Linear"}
                            />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </div>
        </SidebarContent>
        <SidebarFooter className="mt-auto">
          <SidebarMenu>
            {sidebarFooterItems.map((item) => {
              const active = isActivePath(item.href);
              const Icon = item.icon;
              return (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton
                    asChild
                    isActive={active}
                    tooltip={item.label}
                  >
                    <Button
                      variant="ghost"
                      onClick={handleLogOut}
                      disabled={isLoggingOut}
                      className="bg-primary hover:bg-primary hover:text-muted cursor-pointer text-white flex w-full items-center gap-2 py-5"
                    >
                      <Icon
                        className="shrink-0"
                        strokeWidth={active ? 2.4 : 1.8}
                        fill={active ? "currentColor" : "none"}
                      />
                      <span
                        className={cn("flex-1 justify-start capitalize", {
                          "text-muted-foreground": active,
                          hidden: !open,
                        })}
                      >
                        {isLoggingOut ? "Logging out..." : item.label}
                      </span>
                    </Button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarFooter>
      </div>
    </Sidebar>
  );
};

export default SideBar;
