import { useIsMobile } from "@/hooks/use-mobile";
import React, { type ReactNode } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./ui/drawer";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./ui/button-variants";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "./ui/dialog";

interface Props {
  open: boolean;
  dir?: "left" | "right" | "center" | "top" | "bottom";
  onOpenChange: (isOpen: boolean) => void;
  className?: string;
  title: ReactNode;
  description?: ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}

const modalSurfaceClassName =
  "bg-sidebar/95 supports-[backdrop-filter]:bg-sidebar/90 rounded-2xl border-none p-1 shadow-none gap-0 backdrop-blur-sm";
const modalBoundaryClassName =
  "flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/70 dark:border-neutral-800 bg-card shadow-sm";
const closeButtonClassName = buttonVariants({
  variant: "outline",
  size: "icon-sm",
  className: "shadow-none! absolute top-4 right-4",
});

const Modal = ({
  open,
  dir = "center",
  onOpenChange,
  className,
  title,
  description,
  children,
  footer,
}: Props) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    if (dir === "bottom" || dir === "top") {
      return (
        <Drawer open={open} onOpenChange={onOpenChange} direction={dir}>
          <DrawerContent className={cn(modalSurfaceClassName, className)}>
            <div className={modalBoundaryClassName}>
              {(title || description) && (
                <DrawerHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 text-left">
                      <DrawerTitle>{title}</DrawerTitle>
                      {description && (
                        <DrawerDescription>{description}</DrawerDescription>
                      )}
                    </div>
                    <DrawerClose className={closeButtonClassName}>
                      <XIcon className="size-4" />
                      <span className="sr-only">Close</span>
                    </DrawerClose>
                  </div>
                </DrawerHeader>
              )}
              {children}
              {footer && <DrawerFooter>{footer}</DrawerFooter>}
            </div>
          </DrawerContent>
        </Drawer>
      );
    } else if (dir === "left" || dir === "right") {
      return (
        <Sheet open={open} onOpenChange={onOpenChange}>
          <SheetContent
            side={dir}
            showCloseButton={false}
            className={cn(modalSurfaceClassName, className)}
          >
            <div className={modalBoundaryClassName}>
              {(title || description) && (
                <SheetHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 text-left">
                      <SheetTitle>{title}</SheetTitle>
                      {description && (
                        <SheetDescription>{description}</SheetDescription>
                      )}
                    </div>
                    <SheetClose className={closeButtonClassName}>
                      <XIcon className="size-4" />
                      <span className="sr-only">Close</span>
                    </SheetClose>
                  </div>
                </SheetHeader>
              )}
              {children}
              {footer && <SheetFooter>{footer}</SheetFooter>}
            </div>
          </SheetContent>
        </Sheet>
      );
    } else {
      return (
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogContent
            showCloseButton={false}
            className={cn(modalSurfaceClassName, className)}
          >
            <div className={cn("grid gap-4 p-4", modalBoundaryClassName)}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 text-left">
                  <DialogTitle className="text-lg font-semibold">
                    {title}
                  </DialogTitle>
                  {description && (
                    <DialogDescription className="text-sm text-muted-foreground">
                      {description}
                    </DialogDescription>
                  )}
                </div>
                <DialogClose className={closeButtonClassName}>
                  <XIcon className="size-4" />
                  <span className="sr-only">Close</span>
                </DialogClose>
              </div>
              {children}
              {footer && <DialogFooter>{footer}</DialogFooter>}
            </div>
          </DialogContent>
        </Dialog>
      );
    }
  } else {
    if (dir === "center") {
      return (
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogContent
            showCloseButton={false}
            className={cn(modalSurfaceClassName, className)}
          >
            <div
              className={cn("grid gap-4 p-4 relative", modalBoundaryClassName)}
            >
              <div className="space-y-1 text-center!">
                <DialogTitle className="text-lg font-semibold">
                  {title}
                </DialogTitle>
                {description && (
                  <DialogDescription className="text-sm text-muted-foreground">
                    {description}
                  </DialogDescription>
                )}
              </div>
              <DialogClose className={closeButtonClassName}>
                <XIcon className="size-4" />
                <span className="sr-only">Close</span>
              </DialogClose>
              {children}
              {footer && <DialogFooter>{footer}</DialogFooter>}
            </div>
          </DialogContent>
        </Dialog>
      );
    } else {
      return (
        <Sheet open={open} onOpenChange={onOpenChange}>
          <SheetContent
            side={dir}
            showCloseButton={false}
            className={cn(modalSurfaceClassName, className)}
          >
            <div className={modalBoundaryClassName}>
              {(title || description) && (
                <SheetHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 text-left">
                      <SheetTitle>{title}</SheetTitle>
                      {description && (
                        <SheetDescription>{description}</SheetDescription>
                      )}
                    </div>
                    <SheetClose className={closeButtonClassName}>
                      <XIcon className="size-4" />
                      <span className="sr-only">Close</span>
                    </SheetClose>
                  </div>
                </SheetHeader>
              )}
              {children}
              {footer && <SheetFooter>{footer}</SheetFooter>}
            </div>
          </SheetContent>
        </Sheet>
      );
    }
  }
};

export default Modal;
