import React, { type JSX, useEffect, useMemo, useState } from "react";
import { ClipboardClock } from "lucide-react";
import { useLocation } from "react-router";
import {
  NavigationMenu,
  NavigationMenuList,
} from "@radix-ui/react-navigation-menu";
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu.tsx";

// Componente del menú dropdown
const HeaderMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  type subMenuItems = {
    label: string;
    path: string;
    icon: React.ComponentType<JSX.IntrinsicElements["svg"]>;
  };

  // Opciones del menú
  const menuItems: { label: string; submenu: subMenuItems[] }[] = [
    {
      label: "Liquidaciones",
      submenu: [
        {
          label: "Reporte de liquidaciones",
          path: "/bovedaFiscal/emitidosSATvSAP",
          icon: ClipboardClock,
        },
       
      ],
    },
   
    
    
  ];

  const emittedMenuItems: {
    title: string;
    href: string;
    description: string;
  }[] = [
    {
      title: "SAPA vs SAT",
      href: "/bovedaFiscal/emitidosSAPvSAT",
      description:
        "Consulta las facturas emitidas por SAP y SAT, comparando los datos de los dos sistemas.",
    },
    {
      title: "SAT vs SAP",
      href: "/bovedaFiscal/emitidosSATvSAP",
      description:
        "Consulta las facturas emitidas por SAT y SAP, comparando los datos de los dos sistemas.",
    },
  ];

  const activeGroupLabel = useMemo(() => {
    const group = menuItems.find((g) =>
      g.submenu.some((s) => location.pathname.includes(s.path)),
    );
    return group?.label ?? null;
  }, [location.pathname]);

  // Acordeón: SOLO 1 grupo abierto
  const [openGroup, setOpenGroup] = useState<string | null>(activeGroupLabel);

  useEffect(() => {
    if (!activeGroupLabel) return;
    setOpenGroup(activeGroupLabel);
  }, [activeGroupLabel]);

  const closeAll = () => setIsOpen(false);

  return (
    <nav className="relative">
      {/* Trigger del menú */}
      {/*<button
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "hover:bg-muted/50 flex items-center gap-2 rounded-md px-3 py-2 transition-colors",
          isOpen && "bg-muted/40",
        )}
        aria-expanded={isOpen}
        aria-controls="facturas-menu-panel"
        type="button"
      >
        <span className="text-foreground text-sm font-semibold">Facturas</span>
        {isOpen ? (
          <ChevronUp className="text-muted-foreground h-4 w-4 transition-transform" />
        ) : (
          <ChevronDown className="text-muted-foreground h-4 w-4 transition-transform" />
        )}
      </button>*/}

      {/* Panel desplegable */}
      {/*     <div
            id="facturas-menu-panel"
            className={cn(
              "absolute top-full left-0 z-50 mt-2 w-[min(92vw,360px)] origin-top-left transition-all duration-200",
              isOpen
                ? "visible translate-y-0 opacity-100"
                : "invisible -translate-y-2 opacity-0",
            )}
          >*/}
      {/*<div className="bg-popover border-border/60 rounded-xl border shadow-lg">
          <div className="p-2">
            {menuItems.map((group) => {
              const isGroupOpen = openGroup === group.label;

              return (
                <Collapsible
                  key={group.label}
                  open={isGroupOpen}
                  onOpenChange={(nextOpen) => {
                    setOpenGroup(nextOpen ? group.label : null);
                  }}
                  className="border-border/40 mb-2 overflow-hidden rounded-lg border last:mb-0"
                >
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "hover:bg-muted/50 flex w-full items-center justify-between px-3 py-2 text-left transition-colors",
                        isGroupOpen && "bg-muted/30",
                      )}
                    >
                      <span className="text-foreground text-sm font-semibold">
                        {group.label}
                      </span>
                      <ChevronDown
                        className={cn(
                          "text-muted-foreground h-4 w-4 transition-transform",
                          isGroupOpen && "rotate-180",
                        )}
                      />
                    </button>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <div className="p-1">
                      {group.submenu.map((subItem) => {
                        const Icon = subItem.icon;
                        const isActive = location.pathname.includes(
                          subItem.path,
                        );

                        return (
                          <Link
                            key={subItem.path}
                            to={subItem.path}
                            onClick={closeAll}
                            className={cn(
                              "group flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                            )}
                          >
                            <Icon className="h-4 w-4" />
                            <span>{subItem.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>

          <div className="border-border/60 flex items-center justify-end border-t p-2">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground rounded-md px-2 py-1 text-xs transition-colors"
              onClick={closeAll}
            >
              Cerrar
            </button>
          </div>
        </div>*/}
      {/*</div>*/}
      <NavigationMenu>
        <NavigationMenuList className="flex-wrap">
          <NavigationMenuItem>
            <NavigationMenuTrigger>Components</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid gap-2 sm:w-[400px] md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                {emittedMenuItems.map((item) => (
                  <div className={"top-10 bg-red-500 p-4"}></div>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </nav>
  );
};

export default HeaderMenu;
